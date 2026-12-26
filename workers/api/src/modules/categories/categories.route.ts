import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { asc, desc, eq, like, or, sql } from 'drizzle-orm';
import {
  CategoryInputSchema,
  PaginationQuerySchema,
} from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import { categories, superCategories } from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { fail, ok, slugify } from '../../utils/response';
import { recordAuditLog } from '../../services/audit';

export const categoriesRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

categoriesRoute.use('*', requireAdminAuth);

categoriesRoute.get('/', async (c) => {
  const query = PaginationQuerySchema.safeParse(c.req.query());
  const { page, limit, search, status } = query.success
    ? query.data
    : { page: 1, limit: 20, search: undefined, status: undefined };

  const db = drizzle(c.env.DB);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (search) {
    conditions.push(
      or(
        like(categories.name, `%${search}%`),
        like(categories.slug, `%${search}%`)
      )
    );
  }
  if (status && status !== 'all') {
    conditions.push(
      eq(categories.status, status as 'draft' | 'published' | 'archived')
    );
  }

  const allRows = await db
    .select({
      id: categories.id,
      superCategoryId: categories.superCategoryId,
      superCategoryName: superCategories.name,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      imageUrl: categories.imageUrl,
      sortOrder: categories.sortOrder,
      status: categories.status,
      seoTitle: categories.seoTitle,
      seoDescription: categories.seoDescription,
      createdAt: categories.createdAt,
      updatedAt: categories.updatedAt,
    })
    .from(categories)
    .leftJoin(superCategories, eq(categories.superCategoryId, superCategories.id))
    .orderBy(asc(categories.sortOrder), desc(categories.createdAt));

  const filtered = allRows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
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
  const items = filtered.slice(offset, offset + limit);

  return ok(c, items, 200, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

categoriesRoute.post('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CategoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid category data', 400, parsed.error.flatten());
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const slug = parsed.data.slug ?? slugify(parsed.data.name);

  const existing = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);

  if (existing.length > 0) {
    return fail(c, 'CONFLICT', 'A category with this slug already exists', 409);
  }

  const inserted = await db
    .insert(categories)
    .values({
      superCategoryId: parsed.data.superCategoryId ?? null,
      name: parsed.data.name,
      slug,
      description: parsed.data.description ?? '',
      imageUrl: parsed.data.imageUrl ?? null,
      sortOrder: parsed.data.sortOrder,
      status: parsed.data.status,
      seoTitle: parsed.data.seoTitle ?? null,
      seoDescription: parsed.data.seoDescription ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  const created = inserted[0];
  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'category.create',
    entityType: 'category',
    entityId: created?.id,
    details: { name: parsed.data.name },
  });

  return ok(c, created, 201);
});

categoriesRoute.put('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return fail(c, 'INVALID_ID', 'Invalid category ID', 400);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = CategoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid category data', 400, parsed.error.flatten());
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const slug = parsed.data.slug ?? slugify(parsed.data.name);

  const updated = await db
    .update(categories)
    .set({
      superCategoryId: parsed.data.superCategoryId ?? null,
      name: parsed.data.name,
      slug,
      description: parsed.data.description ?? '',
      imageUrl: parsed.data.imageUrl ?? null,
      sortOrder: parsed.data.sortOrder,
      status: parsed.data.status,
      seoTitle: parsed.data.seoTitle ?? null,
      seoDescription: parsed.data.seoDescription ?? null,
      updatedAt: now,
    })
    .where(eq(categories.id, id))
    .returning();

  if (!updated[0]) {
    return fail(c, 'NOT_FOUND', 'Category not found', 404);
  }

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'category.update',
    entityType: 'category',
    entityId: id,
  });

  return ok(c, updated[0]);
});

categoriesRoute.patch('/:id/status', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const status = body?.status;
  if (!['draft', 'published', 'archived'].includes(status)) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid status value', 400);
  }

  const db = drizzle(c.env.DB);
  const updated = await db
    .update(categories)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(categories.id, id))
    .returning();

  if (!updated[0]) {
    return fail(c, 'NOT_FOUND', 'Category not found', 404);
  }

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: `category.status.${status}`,
    entityType: 'category',
    entityId: id,
  });

  return ok(c, updated[0]);
});
