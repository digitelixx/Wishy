import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { asc, desc, eq, like, or, sql } from 'drizzle-orm';
import {
  CategoryInputSchema,
  PaginationQuerySchema,
} from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import { categories, superCategories, templates } from '../../../../../database/schema/index';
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
  const rawLimit = Number(c.req.query('limit') ?? 500);
  const page = query.success ? query.data.page : 1;
  const limit = Number.isFinite(rawLimit) ? Math.min(500, Math.max(1, rawLimit)) : 500;
  const search = c.req.query('search')?.trim();
  const status = c.req.query('status')?.trim();
  const section = c.req.query('section')?.trim();
  const superCategoryId = c.req.query('superCategoryId')?.trim();

  const db = drizzle(c.env.DB);
  const offset = (page - 1) * limit;

  const allRows = await db
    .select({
      id: categories.id,
      superCategoryId: categories.superCategoryId,
      superCategoryName: superCategories.name,
      superCategorySlug: superCategories.slug,
      section: superCategories.section,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      imageUrl: categories.imageUrl,
      sortOrder: categories.sortOrder,
      isSolemn: categories.isSolemn,
      status: categories.status,
      seoTitle: categories.seoTitle,
      seoDescription: categories.seoDescription,
      createdAt: categories.createdAt,
      updatedAt: categories.updatedAt,
    })
    .from(categories)
    .leftJoin(superCategories, eq(categories.superCategoryId, superCategories.id))
    .orderBy(asc(categories.sortOrder), desc(categories.createdAt));

  const templateRows = await db
    .select({ categoryId: templates.categoryId })
    .from(templates);
  const countMap = new Map<number, number>();
  for (const t of templateRows) {
    if (t.categoryId) {
      countMap.set(t.categoryId, (countMap.get(t.categoryId) ?? 0) + 1);
    }
  }

  const filtered = allRows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (section && section !== 'all' && row.section !== section) return false;
    if (superCategoryId && superCategoryId !== 'all' && String(row.superCategoryId ?? '') !== superCategoryId) {
      return false;
    }
    if (
      search &&
      !row.name.toLowerCase().includes(search.toLowerCase()) &&
      !row.slug.toLowerCase().includes(search.toLowerCase()) &&
      !(row.superCategoryName ?? '').toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const total = filtered.length;
  const items = filtered.slice(offset, offset + limit).map((row) => ({
    ...row,
    templatesCount: countMap.get(row.id) ?? 0,
  }));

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
      isSolemn: Boolean(parsed.data.isSolemn),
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
      isSolemn: Boolean(parsed.data.isSolemn),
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

categoriesRoute.post('/reorder', async (c) => {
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
        .update(categories)
        .set({ sortOrder: Math.max(0, Math.round(sortOrder)), updatedAt: now })
        .where(eq(categories.id, id));
    }
  }
  return ok(c, { updated: items.length });
});

categoriesRoute.patch('/:id/templates', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return fail(c, 'INVALID_ID', 'Invalid category ID', 400);
  }
  const body = await c.req.json().catch(() => null);
  const templateIds = Array.isArray(body?.templateIds)
    ? body.templateIds.map((x: unknown) => Number(x)).filter((n: number) => Number.isInteger(n) && n > 0)
    : null;
  if (!templateIds) {
    return fail(c, 'VALIDATION_ERROR', 'Provide templateIds array', 400);
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();

  // Unassign templates previously pointing to this category if no longer checked
  const current = await db
    .select({ id: templates.id })
    .from(templates)
    .where(eq(templates.categoryId, id));
  const keepSet = new Set(templateIds);
  for (const row of current) {
    if (!keepSet.has(row.id)) {
      await db
        .update(templates)
        .set({ categoryId: null, updatedAt: now })
        .where(eq(templates.id, row.id));
    }
  }
  // Assign all checked templates to this category
  for (const tplId of templateIds) {
    await db
      .update(templates)
      .set({ categoryId: id, updatedAt: now })
      .where(eq(templates.id, tplId));
  }

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'category.assign_templates',
    entityType: 'category',
    entityId: id,
    details: { count: templateIds.length },
  });

  return ok(c, { categoryId: id, assignedCount: templateIds.length });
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
