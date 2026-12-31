import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, desc, eq, gt } from 'drizzle-orm';
import type { Env } from '../../config/env';
import {
  customers,
  customerSessions,
  designs,
} from '../../../../../database/schema/index';
import { sha256Hex } from '../../utils/crypto';
import { fail, ok } from '../../utils/response';

export const customerDesignsRoute = new Hono<{ Bindings: Env }>();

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

// GET /api/designs — list logged-in customer's saved designs
customerDesignsRoute.get('/', async (c) => {
  const customer = await authenticateCustomer(c);
  if (!customer) {
    return fail(c, 'UNAUTHORIZED', 'Please sign in to view your saved work.', 401);
  }

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: designs.id,
      templateId: designs.templateId,
      title: designs.title,
      designJson: designs.designJson,
      previewUrl: designs.previewUrl,
      createdAt: designs.createdAt,
      updatedAt: designs.updatedAt,
    })
    .from(designs)
    .where(eq(designs.customerId, customer.id))
    .orderBy(desc(designs.updatedAt));

  return ok(c, { designs: rows });
});

// POST /api/designs — save or update a customized design
customerDesignsRoute.post('/', async (c) => {
  const customer = await authenticateCustomer(c);
  if (!customer) {
    return fail(c, 'UNAUTHORIZED', 'Please sign in to save your work.', 401);
  }

  const body = await c.req.json().catch(() => null);
  const designId = typeof body?.designId === 'number' ? body.designId : null;
  const templateId = Number(body?.templateId);
  const title =
    typeof body?.title === 'string' && body.title.trim()
      ? body.title.trim().slice(0, 120)
      : 'My Custom Design';
  const designJson =
    typeof body?.designJson === 'string'
      ? body.designJson
      : JSON.stringify(body?.designJson ?? {});
  const previewUrl =
    typeof body?.previewUrl === 'string' ? body.previewUrl : null;

  if (!Number.isFinite(templateId) || templateId <= 0) {
    return fail(c, 'VALIDATION_ERROR', 'Valid templateId is required.', 400);
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();

  if (designId) {
    const updated = await db
      .update(designs)
      .set({ title, designJson, previewUrl, updatedAt: now })
      .where(and(eq(designs.id, designId), eq(designs.customerId, customer.id)))
      .returning();

    if (updated[0]) {
      return ok(c, { design: updated[0] });
    }
  }

  const inserted = await db
    .insert(designs)
    .values({
      customerId: customer.id,
      templateId,
      title,
      designJson,
      previewUrl,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return ok(c, { design: inserted[0] }, 201);
});

// DELETE /api/designs/:id — delete a saved design
customerDesignsRoute.delete('/:id', async (c) => {
  const customer = await authenticateCustomer(c);
  if (!customer) {
    return fail(c, 'UNAUTHORIZED', 'Please sign in first.', 401);
  }

  const id = Number(c.req.param('id'));
  if (!Number.isFinite(id) || id <= 0) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid design id.', 400);
  }

  const db = drizzle(c.env.DB);
  await db
    .delete(designs)
    .where(and(eq(designs.id, id), eq(designs.customerId, customer.id)));

  return ok(c, { deleted: true });
});
