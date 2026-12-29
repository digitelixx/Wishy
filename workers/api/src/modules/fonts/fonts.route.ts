import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import { FontInputSchema } from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import { fonts } from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { fail, ok } from '../../utils/response';
import { recordAuditLog } from '../../services/audit';

export const fontsRoute = new Hono<{ Bindings: Env; Variables: AuthVariables }>();
fontsRoute.use('*', requireAdminAuth);

fontsRoute.get('/', async (c) => {
  const status = c.req.query('status');
  const search = c.req.query('search')?.toLowerCase();
  const db = drizzle(c.env.DB);
  const rows = await db.select().from(fonts).orderBy(desc(fonts.createdAt));

  const filtered = rows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (
      search &&
      !row.name.toLowerCase().includes(search) &&
      !row.family.toLowerCase().includes(search)
    ) {
      return false;
    }
    return true;
  });

  return ok(c, filtered);
});

fontsRoute.post('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = FontInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid font data', 400, parsed.error.flatten());
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const inserted = await db
    .insert(fonts)
    .values({ ...parsed.data, createdAt: now, updatedAt: now })
    .returning();

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'font.create',
    entityType: 'font',
    entityId: inserted[0]?.id,
  });

  return ok(c, inserted[0], 201);
});

fontsRoute.post('/bulk', async (c) => {
  const body = await c.req.json().catch(() => null);
  const rawItems: unknown = body && typeof body === 'object' ? (body as { fonts?: unknown }).fonts : null;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return fail(c, 'VALIDATION_ERROR', 'Provide a non-empty fonts array', 400);
  }
  if (rawItems.length > 1000) {
    return fail(c, 'VALIDATION_ERROR', 'Maximum 1000 fonts per bulk upload batch', 400);
  }

  const validItems: Array<{
    name: string;
    family: string;
    style: string;
    weight: string;
    fileUrl: string;
    license: string;
    status: 'draft' | 'published' | 'archived';
  }> = [];
  const errors: Array<{ index: number; error: unknown }> = [];

  rawItems.forEach((item, index) => {
    const parsed = FontInputSchema.safeParse(item);
    if (!parsed.success) {
      errors.push({ index, error: parsed.error.flatten() });
    } else {
      validItems.push(parsed.data);
    }
  });

  if (validItems.length === 0) {
    return fail(c, 'VALIDATION_ERROR', 'No valid font entries in batch', 400, { errors });
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const inserted = [];

  // D1 has a bound-parameter limit per statement, so insert in small chunks.
  const chunkSize = 10;
  for (let i = 0; i < validItems.length; i += chunkSize) {
    const chunk = validItems.slice(i, i + chunkSize).map((item) => ({
      ...item,
      createdAt: now,
      updatedAt: now,
    }));
    const rows = await db.insert(fonts).values(chunk).returning();
    inserted.push(...rows);
  }

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'font.bulk_create',
    entityType: 'font',
    details: { count: inserted.length, rejected: errors.length },
  });

  return ok(c, { created: inserted, count: inserted.length, rejected: errors }, 201);
});

fontsRoute.delete('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return fail(c, 'INVALID_ID', 'Invalid font ID', 400);
  }

  const db = drizzle(c.env.DB);
  const deleted = await db.delete(fonts).where(eq(fonts.id, id)).returning();
  if (!deleted[0]) return fail(c, 'NOT_FOUND', 'Font not found', 404);

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'font.delete',
    entityType: 'font',
    entityId: id,
  });

  return ok(c, { id });
});

fontsRoute.patch('/:id/status', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const status = body?.status;
  if (!['draft', 'published', 'archived'].includes(status)) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid status value', 400);
  }

  const db = drizzle(c.env.DB);
  const updated = await db
    .update(fonts)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(fonts.id, id))
    .returning();

  if (!updated[0]) return fail(c, 'NOT_FOUND', 'Font not found', 404);
  return ok(c, updated[0]);
});
