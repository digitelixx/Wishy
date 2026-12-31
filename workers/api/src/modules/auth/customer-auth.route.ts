import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, desc, eq, gt, or, sql } from 'drizzle-orm';
import type { Env } from '../../config/env';
import {
  customers,
  customerSessions,
  loginAttempts,
  passwordResetOtps,
} from '../../../../../database/schema/index';
import {
  generateSessionToken,
  hashPassword,
  sha256Hex,
  verifyPassword,
} from '../../utils/crypto';
import { fail, ok } from '../../utils/response';
import { sendOtpEmail } from '../../services/email';

export const customerAuthRoute = new Hono<{ Bindings: Env }>();

const MAX_FAILED_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MINUTES = 15;
const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

function generateSixDigitOtp(): string {
  const arr = crypto.getRandomValues(new Uint32Array(1));
  return String(100000 + ((arr[0] ?? 0) % 900000));
}

function getBearerToken(authHeader?: string): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

// POST /api/auth/register
customerAuthRoute.post('/register', async (c) => {
  const body = await c.req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail(c, 'VALIDATION_ERROR', 'Please enter a valid email address.', 400);
  }
  if (!username || !/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
    return fail(
      c,
      'VALIDATION_ERROR',
      'Username must be 3-30 characters (letters, numbers, _, ., -).',
      400
    );
  }
  if (!password || password.length < 6) {
    return fail(c, 'VALIDATION_ERROR', 'Password must be at least 6 characters.', 400);
  }

  const db = drizzle(c.env.DB);
  const existing = await db
    .select({ id: customers.id, email: customers.email, username: customers.username })
    .from(customers)
    .where(or(eq(customers.email, email), eq(customers.username, username)))
    .limit(1);

  if (existing[0]) {
    if (existing[0].email === email) {
      return fail(c, 'EMAIL_EXISTS', 'An account with this email already exists.', 409);
    }
    return fail(c, 'USERNAME_EXISTS', 'This username is already taken.', 409);
  }

  const now = new Date().toISOString();
  const passwordHash = await hashPassword(password);

  const inserted = await db
    .insert(customers)
    .values({
      email,
      username,
      name: username,
      passwordHash,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    })
    .returning({
      id: customers.id,
      email: customers.email,
      username: customers.username,
      name: customers.name,
    });

  const customer = inserted[0];
  if (!customer) {
    return fail(c, 'INTERNAL_ERROR', 'Failed to create account.', 500);
  }
  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  await db.insert(customerSessions).values({
    customerId: customer.id,
    tokenHash,
    expiresAt,
    ipAddress: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
    userAgent: c.req.header('User-Agent') ?? null,
    createdAt: now,
  });

  return ok(c, { token, expiresAt, customer }, 201);
});

// POST /api/auth/login
customerAuthRoute.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null);
  const identifier =
    typeof body?.identifier === 'string'
      ? body.identifier.trim()
      : typeof body?.email === 'string'
        ? body.email.trim()
        : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!identifier || !password) {
    return fail(c, 'VALIDATION_ERROR', 'Email/username and password are required.', 400);
  }

  const ipAddress = c.req.header('CF-Connecting-IP') ?? '127.0.0.1';
  const db = drizzle(c.env.DB);
  const normalized = identifier.toLowerCase();

  const windowStart = new Date(
    Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000
  ).toISOString();
  const recentFailures = await db
    .select({ count: sql<number>`count(*)` })
    .from(loginAttempts)
    .where(
      and(
        or(eq(loginAttempts.email, normalized), eq(loginAttempts.ipAddress, ipAddress)),
        eq(loginAttempts.success, false),
        gt(loginAttempts.attemptedAt, windowStart)
      )
    );

  if ((recentFailures[0]?.count ?? 0) >= MAX_FAILED_ATTEMPTS) {
    return fail(
      c,
      'RATE_LIMITED',
      'Too many failed login attempts. Please try again in 15 minutes.',
      429
    );
  }

  const rows = await db
    .select()
    .from(customers)
    .where(or(eq(customers.email, normalized), eq(customers.username, identifier)))
    .limit(1);

  const customer = rows[0];
  const isValid =
    customer && customer.passwordHash
      ? await verifyPassword(password, customer.passwordHash)
      : false;

  await db.insert(loginAttempts).values({
    email: normalized,
    ipAddress,
    success: isValid,
    attemptedAt: new Date().toISOString(),
  });

  if (!customer) {
    return fail(
      c,
      'ACCOUNT_NOT_FOUND',
      'No account found with this email or username. Please create an account first.',
      404
    );
  }

  if (!isValid) {
    return fail(
      c,
      'INVALID_PASSWORD',
      'Incorrect password. Please try again or use Forgot password.',
      401
    );
  }

  if (customer.status === 'blocked') {
    return fail(c, 'ACCOUNT_BLOCKED', 'Your account has been suspended.', 403);
  }

  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  await db.insert(customerSessions).values({
    customerId: customer.id,
    tokenHash,
    expiresAt,
    ipAddress,
    userAgent: c.req.header('User-Agent') ?? null,
    createdAt: now,
  });

  return ok(c, {
    token,
    expiresAt,
    customer: {
      id: customer.id,
      email: customer.email,
      username: customer.username ?? customer.name,
      name: customer.name,
    },
  });
});

// POST /api/auth/logout
customerAuthRoute.post('/logout', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  if (token) {
    const db = drizzle(c.env.DB);
    const tokenHash = await sha256Hex(token);
    await db
      .delete(customerSessions)
      .where(eq(customerSessions.tokenHash, tokenHash));
  }
  return ok(c, { loggedOut: true });
});

// GET /api/auth/me
customerAuthRoute.get('/me', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  if (!token) {
    return fail(c, 'UNAUTHORIZED', 'Not authenticated', 401);
  }

  const db = drizzle(c.env.DB);
  const tokenHash = await sha256Hex(token);
  const now = new Date().toISOString();

  const rows = await db
    .select({
      id: customers.id,
      email: customers.email,
      username: customers.username,
      name: customers.name,
      status: customers.status,
    })
    .from(customerSessions)
    .innerJoin(customers, eq(customerSessions.customerId, customers.id))
    .where(
      and(
        eq(customerSessions.tokenHash, tokenHash),
        gt(customerSessions.expiresAt, now)
      )
    )
    .limit(1);

  if (!rows[0] || rows[0].status === 'blocked') {
    return fail(c, 'UNAUTHORIZED', 'Session expired or invalid', 401);
  }

  return ok(c, {
    customer: {
      id: rows[0].id,
      email: rows[0].email,
      username: rows[0].username ?? rows[0].name,
      name: rows[0].name,
    },
  });
});

// POST /api/auth/forgot-password
customerAuthRoute.post('/forgot-password', async (c) => {
  const body = await c.req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail(c, 'VALIDATION_ERROR', 'Please enter a valid email address.', 400);
  }

  const db = drizzle(c.env.DB);

  // Cooldown check: 1 OTP per 60 seconds per email
  const cooldownStart = new Date(Date.now() - 60 * 1000).toISOString();
  const recentOtp = await db
    .select({ id: passwordResetOtps.id })
    .from(passwordResetOtps)
    .where(
      and(
        eq(passwordResetOtps.email, email),
        gt(passwordResetOtps.createdAt, cooldownStart)
      )
    )
    .limit(1);

  if (recentOtp[0]) {
    return fail(
      c,
      'RATE_LIMITED',
      'Please wait 60 seconds before requesting another code.',
      429
    );
  }

  const rows = await db
    .select({ id: customers.id, email: customers.email, username: customers.username, name: customers.name })
    .from(customers)
    .where(eq(customers.email, email))
    .limit(1);

  if (rows[0]) {
    const otp = generateSixDigitOtp();
    const otpHash = await sha256Hex(otp);
    const now = new Date().toISOString();
    const expiresAt = new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    ).toISOString();

    await db.insert(passwordResetOtps).values({
      customerId: rows[0].id,
      email,
      otpHash,
      expiresAt,
      attempts: 0,
      used: false,
      createdAt: now,
    });

    try {
      await sendOtpEmail(c.env, {
        to: email,
        username: rows[0].username ?? rows[0].name,
        otp,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SMTP error';
      return fail(c, 'EMAIL_SEND_FAILED', `Could not send OTP email: ${msg}`, 502);
    }
  }

  return ok(c, {
    message: 'If an account exists for that email, a 6-digit verification code has been sent.',
  });
});

// POST /api/auth/verify-otp
customerAuthRoute.post('/verify-otp', async (c) => {
  const body = await c.req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const otp = typeof body?.otp === 'string' ? body.otp.trim() : '';

  if (!email || !/^\d{6}$/.test(otp)) {
    return fail(c, 'VALIDATION_ERROR', 'Email and 6-digit OTP are required.', 400);
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();

  const records = await db
    .select()
    .from(passwordResetOtps)
    .where(
      and(
        eq(passwordResetOtps.email, email),
        eq(passwordResetOtps.used, false),
        gt(passwordResetOtps.expiresAt, now)
      )
    )
    .orderBy(desc(passwordResetOtps.id))
    .limit(1);

  const record = records[0];
  if (!record) {
    return fail(c, 'INVALID_OTP', 'OTP is invalid or has expired.', 400);
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    return fail(
      c,
      'OTP_LOCKED',
      'Too many wrong attempts. Please request a new code.',
      429
    );
  }

  const otpHash = await sha256Hex(otp);
  if (otpHash !== record.otpHash) {
    await db
      .update(passwordResetOtps)
      .set({ attempts: record.attempts + 1 })
      .where(eq(passwordResetOtps.id, record.id));
    return fail(c, 'INVALID_OTP', 'Incorrect verification code.', 400);
  }

  // Generate a short-lived resetToken (stored as hash in otpHash for step 3)
  const resetToken = generateSessionToken();
  const resetTokenHash = await sha256Hex(resetToken);
  await db
    .update(passwordResetOtps)
    .set({ otpHash: `RESET:${resetTokenHash}` })
    .where(eq(passwordResetOtps.id, record.id));

  return ok(c, { resetToken });
});

// POST /api/auth/reset-password
customerAuthRoute.post('/reset-password', async (c) => {
  const body = await c.req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const resetToken = typeof body?.resetToken === 'string' ? body.resetToken.trim() : '';
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

  if (!email || !resetToken || newPassword.length < 6) {
    return fail(
      c,
      'VALIDATION_ERROR',
      'Valid email, reset token, and password (min 6 chars) are required.',
      400
    );
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const expectedHash = `RESET:${await sha256Hex(resetToken)}`;

  const records = await db
    .select()
    .from(passwordResetOtps)
    .where(
      and(
        eq(passwordResetOtps.email, email),
        eq(passwordResetOtps.otpHash, expectedHash),
        eq(passwordResetOtps.used, false),
        gt(passwordResetOtps.expiresAt, now)
      )
    )
    .limit(1);

  const record = records[0];
  if (!record) {
    return fail(c, 'INVALID_TOKEN', 'Reset session expired. Please request a new OTP.', 400);
  }

  const passwordHash = await hashPassword(newPassword);
  await db
    .update(customers)
    .set({ passwordHash, updatedAt: now })
    .where(eq(customers.id, record.customerId));

  await db
    .update(passwordResetOtps)
    .set({ used: true })
    .where(eq(passwordResetOtps.id, record.id));

  return ok(c, { message: 'Password updated successfully. You can now log in.' });
});
