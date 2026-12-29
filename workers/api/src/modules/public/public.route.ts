import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, asc, desc, eq } from 'drizzle-orm';
import type { Env } from '../../config/env';
import {
  categories,
  fonts,
  superCategories,
  templates,
} from '../../../../../database/schema/index';
import { ok } from '../../utils/response';

export const publicRoute = new Hono<{ Bindings: Env }>();

publicRoute.get('/fonts', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: fonts.id,
      name: fonts.name,
      family: fonts.family,
      style: fonts.style,
      weight: fonts.weight,
      fileUrl: fonts.fileUrl,
    })
    .from(fonts)
    .where(eq(fonts.status, 'published'))
    .orderBy(asc(fonts.family));

  return ok(c, rows);
});

publicRoute.get('/super-categories', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: superCategories.id,
      name: superCategories.name,
      slug: superCategories.slug,
      section: superCategories.section,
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
      superCategorySlug: superCategories.slug,
      section: superCategories.section,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      imageUrl: categories.imageUrl,
      sortOrder: categories.sortOrder,
      isSolemn: categories.isSolemn,
      seoTitle: categories.seoTitle,
      seoDescription: categories.seoDescription,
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
      superCategoryName: superCategories.name,
      previewUrl: templates.previewUrl,
      designJson: templates.designJson,
      width: templates.width,
      height: templates.height,
      tier: templates.tier,
      priceCents: templates.priceCents,
    })
    .from(templates)
    .leftJoin(categories, eq(templates.categoryId, categories.id))
    .leftJoin(superCategories, eq(categories.superCategoryId, superCategories.id))
    .where(eq(templates.status, 'published'))
    .orderBy(desc(templates.createdAt));

  const enriched = rows.map(({ designJson, ...rest }) => {
    let primarySuperCategory: string | null = null;
    let primarySubCategory: string | null = null;
    let extraCategories: string[] = [];
    let detectedText = '';
    try {
      const parsed = JSON.parse(designJson) as {
        primarySuperCategory?: string;
        primarySubCategory?: string;
        extraCategories?: string[];
        detectedText?: string;
      };
      primarySuperCategory = parsed.primarySuperCategory ?? null;
      primarySubCategory = parsed.primarySubCategory ?? null;
      extraCategories = Array.isArray(parsed.extraCategories)
        ? parsed.extraCategories.filter((x): x is string => typeof x === 'string')
        : [];
      detectedText = typeof parsed.detectedText === 'string' ? parsed.detectedText : '';
    } catch {
      // ignore invalid designJson
    }
    return {
      ...rest,
      primarySuperCategory,
      primarySubCategory,
      extraCategories,
      detectedText,
    };
  });

  return ok(c, enriched);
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
