import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import { MediaAssetInputSchema } from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import { mediaAssets } from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { fail, ok } from '../../utils/response';
import { recordAuditLog } from '../../services/audit';

export const assetsRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

assetsRoute.use('*', requireAdminAuth);

assetsRoute.get('/', async (c) => {
  const status = c.req.query('status');
  const type = c.req.query('type');
  const search = c.req.query('search')?.toLowerCase();

  const db = drizzle(c.env.DB);
  const rows = await db
    .select()
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.createdAt));

  const filtered = rows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (type && type !== 'all' && row.type !== type) return false;
    if (search && !row.name.toLowerCase().includes(search)) return false;
    return true;
  });

  return ok(c, filtered);
});

assetsRoute.post('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = MediaAssetInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid asset data', 400, parsed.error.flatten());
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const inserted = await db
    .insert(mediaAssets)
    .values({ ...parsed.data, createdAt: now, updatedAt: now })
    .returning();

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'asset.create',
    entityType: 'media_asset',
    entityId: inserted[0]?.id,
  });

  return ok(c, inserted[0], 201);
});

assetsRoute.put('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const parsed = MediaAssetInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid asset data', 400, parsed.error.flatten());
  }

  const db = drizzle(c.env.DB);
  const updated = await db
    .update(mediaAssets)
    .set({ ...parsed.data, updatedAt: new Date().toISOString() })
    .where(eq(mediaAssets.id, id))
    .returning();

  if (!updated[0]) return fail(c, 'NOT_FOUND', 'Asset not found', 404);
  return ok(c, updated[0]);
});

assetsRoute.patch('/:id/status', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const status = body?.status;
  if (!['draft', 'published', 'archived'].includes(status)) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid status value', 400);
  }

  const db = drizzle(c.env.DB);
  const updated = await db
    .update(mediaAssets)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(mediaAssets.id, id))
    .returning();

  if (!updated[0]) return fail(c, 'NOT_FOUND', 'Asset not found', 404);
  return ok(c, updated[0]);
});
