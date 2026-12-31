import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, eq, gt } from 'drizzle-orm';
import type { Env } from '../../config/env';
import {
  customers,
  customerSessions,
  orders,
  payments,
  templates,
} from '../../../../../database/schema/index';
import { sha256Hex } from '../../utils/crypto';
import { fail, ok } from '../../utils/response';

export const customerCheckoutRoute = new Hono<{ Bindings: Env }>();

async function authenticateCustomer(c: {
  req: { header: (name: string) => string | undefined };
  env: Env;
}) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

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

  if (!rows[0] || rows[0].status === 'blocked') return null;
  return rows[0];
}

async function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const data = new TextEncoder().encode(`${orderId}|${paymentId}`);
  const sigBuffer = await crypto.subtle.sign('HMAC', key, data);
  const expected = Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return expected === signature;
}

// GET /api/checkout/check?templateId=123
customerCheckoutRoute.get('/check', async (c) => {
  const templateId = Number(c.req.query('templateId'));
  if (!Number.isFinite(templateId) || templateId <= 0) {
    return ok(c, { paid: true, isPremium: false });
  }

  const db = drizzle(c.env.DB);
  const tplRows = await db
    .select({
      id: templates.id,
      tier: templates.tier,
      priceCents: templates.priceCents,
    })
    .from(templates)
    .where(eq(templates.id, templateId))
    .limit(1);

  const tpl = tplRows[0];
  if (!tpl || tpl.tier !== 'premium' || (tpl.priceCents ?? 0) <= 0) {
    return ok(c, { paid: true, isPremium: false });
  }

  const customer = await authenticateCustomer(c);
  if (!customer) {
    return ok(c, {
      paid: false,
      isPremium: true,
      priceCents: tpl.priceCents,
      currency: 'INR',
    });
  }

  const paidOrders = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.customerId, customer.id),
        eq(orders.templateId, templateId),
        eq(orders.status, 'completed')
      )
    )
    .limit(1);

  return ok(c, {
    paid: Boolean(paidOrders[0]),
    isPremium: true,
    priceCents: tpl.priceCents,
    currency: 'INR',
  });
});

// POST /api/checkout/create-order
customerCheckoutRoute.post('/create-order', async (c) => {
  const customer = await authenticateCustomer(c);
  if (!customer) {
    return fail(c, 'UNAUTHORIZED', 'Please sign in to purchase.', 401);
  }

  if (!c.env.RAZORPAY_KEY_ID || !c.env.RAZORPAY_KEY_SECRET) {
    return fail(
      c,
      'PAYMENT_NOT_CONFIGURED',
      'Razorpay keys are not configured yet.',
      503
    );
  }

  const body = await c.req.json().catch(() => null);
  const templateId = Number(body?.templateId);
  const requestedCurrency =
    typeof body?.currency === 'string' && /^[A-Z]{3}$/.test(body.currency)
      ? body.currency
      : null;

  if (!Number.isFinite(templateId) || templateId <= 0) {
    return fail(c, 'VALIDATION_ERROR', 'Valid templateId is required.', 400);
  }

  const db = drizzle(c.env.DB);
  const tplRows = await db
    .select({
      id: templates.id,
      title: templates.title,
      tier: templates.tier,
      priceCents: templates.priceCents,
    })
    .from(templates)
    .where(eq(templates.id, templateId))
    .limit(1);

  const tpl = tplRows[0];
  if (!tpl || tpl.tier !== 'premium' || (tpl.priceCents ?? 0) <= 0) {
    return fail(c, 'FREE_TEMPLATE', 'This template is free to download.', 400);
  }

  const cfCountry = (c.req.raw as Request & { cf?: { country?: string } }).cf?.country;
  const currency = requestedCurrency || (cfCountry === 'IN' ? 'INR' : 'USD');
  const amountSubunits =
    currency === 'INR' ? Math.round(tpl.priceCents * 85) : tpl.priceCents;
  const receipt = `wishy_${customer.id}_${templateId}_${Date.now()}`;

  const auth = btoa(`${c.env.RAZORPAY_KEY_ID}:${c.env.RAZORPAY_KEY_SECRET}`);
  const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountSubunits,
      currency,
      receipt,
    }),
  });

  if (!rzpRes.ok) {
    const errText = await rzpRes.text().catch(() => '');
    return fail(c, 'RAZORPAY_ERROR', `Could not create Razorpay order: ${errText}`, 502);
  }

  const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };

  return ok(c, {
    templateId: tpl.id,
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: c.env.RAZORPAY_KEY_ID,
    templateTitle: tpl.title,
    customer: {
      name: customer.username || customer.name,
      email: customer.email,
    },
  });
});

// POST /api/checkout/verify
customerCheckoutRoute.post('/verify', async (c) => {
  const customer = await authenticateCustomer(c);
  if (!customer) {
    return fail(c, 'UNAUTHORIZED', 'Please sign in first.', 401);
  }

  if (!c.env.RAZORPAY_KEY_SECRET) {
    return fail(c, 'PAYMENT_NOT_CONFIGURED', 'Razorpay secret not configured.', 503);
  }

  const body = await c.req.json().catch(() => null);
  const razorpayOrderId = typeof body?.razorpay_order_id === 'string' ? body.razorpay_order_id : '';
  const razorpayPaymentId = typeof body?.razorpay_payment_id === 'string' ? body.razorpay_payment_id : '';
  const razorpaySignature = typeof body?.razorpay_signature === 'string' ? body.razorpay_signature : '';
  const templateId = Number(body?.templateId);
  const amountCents = Number(body?.amount) || 0;
  const currency = typeof body?.currency === 'string' ? body.currency : 'USD';

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !templateId) {
    return fail(c, 'VALIDATION_ERROR', 'Missing payment verification fields.', 400);
  }

  const isValid = await verifyRazorpaySignature(
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    c.env.RAZORPAY_KEY_SECRET
  );

  if (!isValid) {
    return fail(c, 'INVALID_SIGNATURE', 'Payment signature verification failed.', 400);
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const orderNumber = `wishy_${customer.id}_${templateId}_${Date.now()}`;

  const insertedOrder = await db
    .insert(orders)
    .values({
      orderNumber,
      customerId: customer.id,
      templateId,
      amountCents,
      currency,
      status: 'completed',
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: orders.id });

  const orderId = insertedOrder[0]?.id;
  if (orderId) {
    await db.insert(payments).values({
      orderId,
      customerId: customer.id,
      transactionId: razorpayPaymentId,
      amountCents,
      currency,
      method: 'razorpay',
      status: 'succeeded',
      createdAt: now,
    });
  }

  return ok(c, { verified: true });
});
