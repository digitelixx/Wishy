import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, asc, desc, eq } from 'drizzle-orm';
import type { Env } from '../../config/env';
import {
  categories,
  superCategories,
  templates,
} from '../../../../../database/schema/index';
import { ok } from '../../utils/response';

export const publicRoute = new Hono<{ Bindings: Env }>();

publicRoute.get('/super-categories', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: superCategories.id,
      name: superCategories.name,
      slug: superCategories.slug,
      description: superCategories.description,
      imageUrl: superCategories.imageUrl,
      sortOrder: superCategories.sortOrder,
    })
    .from(superCategories)
    .where(eq(superCategories.status, 'published'))
    .orderBy(asc(superCategories.sortOrder));

  return ok(c, rows);
});

publicRoute.get('/templates/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json(
      { success: false, error: { code: 'INVALID_ID', message: 'Invalid template ID' } },
      400
    );
  }
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: templates.id,
      title: templates.title,
      slug: templates.slug,
      description: templates.description,
      categoryName: categories.name,
      previewUrl: templates.previewUrl,
      originalAssetUrl: templates.originalAssetUrl,
      designJson: templates.designJson,
      htmlContent: templates.htmlContent,
      cssContent: templates.cssContent,
      width: templates.width,
      height: templates.height,
      tier: templates.tier,
      priceCents: templates.priceCents,
    })
    .from(templates)
    .leftJoin(categories, eq(templates.categoryId, categories.id))
    .where(and(eq(templates.id, id), eq(templates.status, 'published')))
    .limit(1);

  if (!rows[0]) {
    return c.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Template not found' } },
      404
    );
  }
  return ok(c, rows[0]);
});

publicRoute.get('/categories', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: categories.id,
      superCategoryId: categories.superCategoryId,
      superCategoryName: superCategories.name,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      imageUrl: categories.imageUrl,
      sortOrder: categories.sortOrder,
    })
    .from(categories)
    .leftJoin(superCategories, eq(categories.superCategoryId, superCategories.id))
    .where(eq(categories.status, 'published'))
    .orderBy(asc(categories.sortOrder));

  return ok(c, rows);
});

publicRoute.get('/templates/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json(
      { success: false, error: { code: 'INVALID_ID', message: 'Invalid template ID' } },
      400
    );
  }
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: templates.id,
      title: templates.title,
      slug: templates.slug,
      description: templates.description,
      categoryName: categories.name,
      previewUrl: templates.previewUrl,
      originalAssetUrl: templates.originalAssetUrl,
      designJson: templates.designJson,
      htmlContent: templates.htmlContent,
      cssContent: templates.cssContent,
      width: templates.width,
      height: templates.height,
      tier: templates.tier,
      priceCents: templates.priceCents,
    })
    .from(templates)
    .leftJoin(categories, eq(templates.categoryId, categories.id))
    .where(and(eq(templates.id, id), eq(templates.status, 'published')))
    .limit(1);

  if (!rows[0]) {
    return c.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Template not found' } },
      404
    );
  }
  return ok(c, rows[0]);
});

publicRoute.get('/templates', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: templates.id,
      title: templates.title,
      slug: templates.slug,
      description: templates.description,
      categoryId: templates.categoryId,
      categoryName: categories.name,
      superCategoryId: categories.superCategoryId,
      previewUrl: templates.previewUrl,
      width: templates.width,
      height: templates.height,
      tier: templates.tier,
      priceCents: templates.priceCents,
    })
    .from(templates)
    .leftJoin(categories, eq(templates.categoryId, categories.id))
    .where(eq(templates.status, 'published'))
    .orderBy(desc(templates.createdAt));

  return ok(c, rows);
});

publicRoute.get('/templates/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json(
      { success: false, error: { code: 'INVALID_ID', message: 'Invalid template ID' } },
      400
    );
  }
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: templates.id,
      title: templates.title,
      slug: templates.slug,
      description: templates.description,
      categoryName: categories.name,
      previewUrl: templates.previewUrl,
      originalAssetUrl: templates.originalAssetUrl,
      designJson: templates.designJson,
      htmlContent: templates.htmlContent,
      cssContent: templates.cssContent,
      width: templates.width,
      height: templates.height,
      tier: templates.tier,
      priceCents: templates.priceCents,
    })
    .from(templates)
    .leftJoin(categories, eq(templates.categoryId, categories.id))
    .where(and(eq(templates.id, id), eq(templates.status, 'published')))
    .limit(1);

  if (!rows[0]) {
    return c.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Template not found' } },
      404
    );
  }
  return ok(c, rows[0]);
});
