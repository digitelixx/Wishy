import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { asc, desc, eq } from 'drizzle-orm';
import {
  PaginationQuerySchema,
  SuperCategoryInputSchema,
} from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import { superCategories } from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { fail, ok, slugify } from '../../utils/response';
import { recordAuditLog } from '../../services/audit';

export const superCategoriesRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

superCategoriesRoute.use('*', requireAdminAuth);

superCategoriesRoute.get('/', async (c) => {
  const query = PaginationQuerySchema.safeParse(c.req.query());
  const rawLimit = Number(c.req.query('limit') ?? 200);
  const page = query.success ? query.data.page : 1;
  const limit = Number.isFinite(rawLimit) ? Math.min(500, Math.max(1, rawLimit)) : 200;
  const search = c.req.query('search')?.trim();
  const status = c.req.query('status')?.trim();
  const section = c.req.query('section')?.trim();

  const db = drizzle(c.env.DB);
  const rows = await db
    .select()
    .from(superCategories)
    .orderBy(asc(superCategories.sortOrder), desc(superCategories.createdAt));

  const filtered = rows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (section && section !== 'all' && row.section !== section) return false;
    if (
      search &&
      !row.name.toLowerCase().includes(search.toLowerCase()) &&
      !row.slug.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const total = filtered.length;
  const offset = (page - 1) * limit;
  const items = filtered.slice(offset, offset + limit);

  return ok(c, items, 200, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

superCategoriesRoute.post('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = SuperCategoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      'Invalid super category data',
      400,
      parsed.error.flatten()
    );
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const slug = parsed.data.slug ?? slugify(parsed.data.name);

  const existing = await db
    .select({ id: superCategories.id })
    .from(superCategories)
    .where(eq(superCategories.slug, slug))
    .limit(1);

  if (existing.length > 0) {
    return fail(
      c,
      'CONFLICT',
      'A super category with this slug already exists',
      409
    );
  }

  const inserted = await db
    .insert(superCategories)
    .values({
      name: parsed.data.name,
      slug,
      section: parsed.data.section ?? 'invitations',
      description: parsed.data.description ?? '',
      imageUrl: parsed.data.imageUrl ?? null,
      sortOrder: parsed.data.sortOrder,
      status: parsed.data.status,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'super_category.create',
    entityType: 'super_category',
    entityId: inserted[0]?.id,
    details: { name: parsed.data.name },
  });

  return ok(c, inserted[0], 201);
});

superCategoriesRoute.put('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const parsed = SuperCategoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      'Invalid super category data',
      400,
      parsed.error.flatten()
    );
  }

  const db = drizzle(c.env.DB);
  const slug = parsed.data.slug ?? slugify(parsed.data.name);
  const updated = await db
    .update(superCategories)
    .set({
      name: parsed.data.name,
      slug,
      section: parsed.data.section ?? 'invitations',
      description: parsed.data.description ?? '',
      imageUrl: parsed.data.imageUrl ?? null,
      sortOrder: parsed.data.sortOrder,
      status: parsed.data.status,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(superCategories.id, id))
    .returning();

  if (!updated[0]) {
    return fail(c, 'NOT_FOUND', 'Super category not found', 404);
  }

  return ok(c, updated[0]);
});

superCategoriesRoute.post('/reorder', async (c) => {
  const body = await c.req.json().catch(() => null);
  const items = Array.isArray(body?.items) ? body.items : null;
  if (!items) {
    return fail(c, 'VALIDATION_ERROR', 'Provide items array of { id, sortOrder }', 400);
  }
  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  for (const raw of items) {
    const id = Number(raw?.id);
    const sortOrder = Number(raw?.sortOrder);
    if (Number.isInteger(id) && id > 0 && Number.isFinite(sortOrder)) {
      await db
        .update(superCategories)
        .set({ sortOrder: Math.max(0, Math.round(sortOrder)), updatedAt: now })
        .where(eq(superCategories.id, id));
    }
  }
  return ok(c, { updated: items.length });
});

superCategoriesRoute.patch('/:id/status', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const status = body?.status;
  if (!['draft', 'published', 'archived'].includes(status)) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid status value', 400);
  }

  const db = drizzle(c.env.DB);
  const updated = await db
    .update(superCategories)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(superCategories.id, id))
    .returning();

  if (!updated[0]) {
    return fail(c, 'NOT_FOUND', 'Super category not found', 404);
  }

  return ok(c, updated[0]);
});
