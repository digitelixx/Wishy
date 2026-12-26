import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, eq, gt, or, sql } from 'drizzle-orm';
import { LoginSchema } from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import {
  adminSessions,
  adminUsers,
  loginAttempts,
} from '../../../../../database/schema/index';
import {
  generateSessionToken,
  hashPassword,
  sha256Hex,
  verifyPassword,
} from '../../utils/crypto';
import { fail, ok } from '../../utils/response';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { recordAuditLog } from '../../services/audit';

export const authRoute = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

const MAX_FAILED_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MINUTES = 15;

authRoute.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      'Invalid login credentials format',
      400,
      parsed.error.flatten()
    );
  }

  const email = parsed.data.email.toLowerCase();
  const ipAddress = c.req.header('CF-Connecting-IP') ?? '127.0.0.1';
  const db = drizzle(c.env.DB);

  // Rate limiting check
  const windowStart = new Date(
    Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000
  ).toISOString();
  const recentFailures = await db
    .select({ count: sql<number>`count(*)` })
    .from(loginAttempts)
    .where(
      and(
        or(
          eq(loginAttempts.email, email),
          eq(loginAttempts.ipAddress, ipAddress)
        ),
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

  const users = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);

  const admin = users[0];
  const isValid = admin
    ? await verifyPassword(parsed.data.password, admin.passwordHash)
    : false;

  await db.insert(loginAttempts).values({
    email,
    ipAddress,
    success: isValid,
    attemptedAt: new Date().toISOString(),
  });

  if (!admin || !isValid) {
    return fail(c, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
  }

  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  await db.insert(adminSessions).values({
    adminId: admin.id,
    tokenHash,
    expiresAt,
    ipAddress,
    userAgent: c.req.header('User-Agent') ?? null,
    createdAt: now.toISOString(),
  });

  await recordAuditLog(c.env.DB, {
    adminId: admin.id,
    action: 'admin.login',
    entityType: 'admin_user',
    entityId: admin.id,
    ipAddress,
  });

  return ok(c, {
    token,
    expiresAt,
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      createdAt: admin.createdAt,
    },
  });
});

authRoute.post('/logout', requireAdminAuth, async (c) => {
  const sessionId = c.get('sessionId');
  const admin = c.get('admin');
  const db = drizzle(c.env.DB);

  await db.delete(adminSessions).where(eq(adminSessions.id, sessionId));

  await recordAuditLog(c.env.DB, {
    adminId: admin.id,
    action: 'admin.logout',
    entityType: 'admin_user',
    entityId: admin.id,
    ipAddress: c.req.header('CF-Connecting-IP') ?? '127.0.0.1',
  });

  return ok(c, { loggedOut: true });
});

authRoute.get('/me', requireAdminAuth, async (c) => {
  return ok(c, c.get('admin'));
});

// Local development helper to seed the initial admin account if none exists
authRoute.post('/seed-local-admin', async (c) => {
  if (c.env.ENVIRONMENT !== 'development') {
    return fail(c, 'FORBIDDEN', 'Only available in development', 403);
  }

  const db = drizzle(c.env.DB);
  const existing = await db
    .select({ count: sql<number>`count(*)` })
    .from(adminUsers);

  if ((existing[0]?.count ?? 0) > 0) {
    return ok(c, { seeded: false, message: 'Admin user already exists' });
  }

  const now = new Date().toISOString();
  const passwordHash = await hashPassword('Admin@123456');

  await db.insert(adminUsers).values({
    email: 'admin@wishy.local',
    name: 'Platform Admin',
    passwordHash,
    createdAt: now,
    updatedAt: now,
  });

  return ok(
    c,
    {
      seeded: true,
      email: 'admin@wishy.local',
    },
    201
  );
});
