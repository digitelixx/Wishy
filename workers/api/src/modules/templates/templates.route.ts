import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import { DesignDocumentSchema } from '@greeting-platform/design-schema';
import {
  PaginationQuerySchema,
  TemplateInputSchema,
} from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import {
  categories,
  superCategories,
  templates,
  templateVersions,
} from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { fail, ok, slugify } from '../../utils/response';
import { recordAuditLog } from '../../services/audit';

export const templatesRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

templatesRoute.use('*', requireAdminAuth);

function validateDesignJson(raw: string) {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    return { valid: false as const, error: 'Design JSON must be valid JSON' };
  }
  const result = DesignDocumentSchema.safeParse(parsedJson);
  if (!result.success) {
    return {
      valid: false as const,
      error: 'Design JSON does not match the platform design schema',
      details: result.error.flatten(),
    };
  }
  return { valid: true as const, data: result.data };
}

templatesRoute.get('/', async (c) => {
  const query = PaginationQuerySchema.safeParse(c.req.query());
  const { page, limit, search, status } = query.success
    ? query.data
    : { page: 1, limit: 20, search: undefined, status: undefined };
  const tier = c.req.query('tier');
  const sectionParam = c.req.query('section')?.trim();
  const superCategoryIdParam = c.req.query('superCategoryId')?.trim();
  const categoryIdParam = c.req.query('categoryId')?.trim();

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
      section: superCategories.section,
      previewUrl: templates.previewUrl,
      originalAssetUrl: templates.originalAssetUrl,
      designJson: templates.designJson,
      htmlContent: templates.htmlContent,
      cssContent: templates.cssContent,
      width: templates.width,
      height: templates.height,
      tier: templates.tier,
      priceCents: templates.priceCents,
      status: templates.status,
      viewsCount: templates.viewsCount,
      customizationsCount: templates.customizationsCount,
      downloadsCount: templates.downloadsCount,
      currentVersion: templates.currentVersion,
      createdAt: templates.createdAt,
      updatedAt: templates.updatedAt,
    })
    .from(templates)
    .leftJoin(categories, eq(templates.categoryId, categories.id))
    .leftJoin(superCategories, eq(categories.superCategoryId, superCategories.id))
    .orderBy(desc(templates.createdAt));

  const filtered = rows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (tier && tier !== 'all' && row.tier !== tier) return false;
    if (sectionParam && sectionParam !== 'all' && row.section !== sectionParam) {
      return false;
    }
    if (
      superCategoryIdParam &&
      superCategoryIdParam !== 'all' &&
      row.superCategoryId !== Number(superCategoryIdParam)
    ) {
      return false;
    }
    if (
      categoryIdParam &&
      categoryIdParam !== 'all' &&
      row.categoryId !== Number(categoryIdParam)
    ) {
      return false;
    }
    if (
      search &&
      !row.title.toLowerCase().includes(search.toLowerCase()) &&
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

templatesRoute.post('/validate-json', async (c) => {
  const body = await c.req.json().catch(() => null);
  const raw = typeof body?.designJson === 'string' ? body.designJson : JSON.stringify(body);
  const check = validateDesignJson(raw);
  if (!check.valid) {
    return fail(c, 'INVALID_DESIGN_JSON', check.error, 400, check.details);
  }
  return ok(c, { valid: true, document: check.data });
});

templatesRoute.get('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const db = drizzle(c.env.DB);
  const rows = await db
    .select()
    .from(templates)
    .where(eq(templates.id, id))
    .limit(1);
  if (!rows[0]) return fail(c, 'NOT_FOUND', 'Template not found', 404);
  const versions = await db
    .select()
    .from(templateVersions)
    .where(eq(templateVersions.templateId, id))
    .orderBy(desc(templateVersions.versionNumber));
  return ok(c, { template: rows[0], versions });
});

templatesRoute.get('/:id/versions', async (c) => {
  const id = Number(c.req.param('id'));
  const db = drizzle(c.env.DB);
  const versions = await db
    .select()
    .from(templateVersions)
    .where(eq(templateVersions.templateId, id))
    .orderBy(desc(templateVersions.versionNumber));
  return ok(c, versions);
});

templatesRoute.post('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = TemplateInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid template data', 400, parsed.error.flatten());
  }

  const effectiveDesignJson =
    parsed.data.designJson && parsed.data.designJson.trim().length > 0
      ? parsed.data.designJson
      : JSON.stringify({
          version: '1.0.0',
          dimensions: { width: parsed.data.width, height: parsed.data.height },
          objects: [
            {
              id: 'html-root',
              type: 'textbox',
              text: parsed.data.title,
              left: 0,
              top: 0,
              width: parsed.data.width,
              height: parsed.data.height,
            },
          ],
        });

  const designCheck = validateDesignJson(effectiveDesignJson);
  if (!designCheck.valid) {
    return fail(c, 'INVALID_DESIGN_JSON', designCheck.error, 400, designCheck.details);
  }
  if (
    designCheck.data.dimensions.width !== parsed.data.width ||
    designCheck.data.dimensions.height !== parsed.data.height
  ) {
    return fail(
      c,
      'DIMENSION_MISMATCH',
      `Design JSON dimensions (${designCheck.data.dimensions.width}x${designCheck.data.dimensions.height}) must match template dimensions (${parsed.data.width}x${parsed.data.height})`,
      400
    );
  }
  if (parsed.data.tier === 'premium' && parsed.data.priceCents <= 0) {
    return fail(
      c,
      'INVALID_PRICING',
      'Premium templates must have a price greater than $0.00',
      400
    );
  }
  if (
    designCheck.data.dimensions.width !== parsed.data.width ||
    designCheck.data.dimensions.height !== parsed.data.height
  ) {
    return fail(
      c,
      'DIMENSION_MISMATCH',
      `Design JSON dimensions (${designCheck.data.dimensions.width}x${designCheck.data.dimensions.height}) must match template dimensions (${parsed.data.width}x${parsed.data.height})`,
      400
    );
  }
  if (parsed.data.tier === 'premium' && parsed.data.priceCents <= 0) {
    return fail(
      c,
      'INVALID_PRICING',
      'Premium templates must have a price greater than $0.00',
      400
    );
  }

  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const slug = parsed.data.slug ?? `${slugify(parsed.data.title)}-${Date.now().toString(36)}`;
  const priceCents = parsed.data.tier === 'free' ? 0 : parsed.data.priceCents;

  const inserted = await db
    .insert(templates)
    .values({
      title: parsed.data.title,
      slug,
      description: parsed.data.description ?? '',
      categoryId: parsed.data.categoryId ?? null,
      previewUrl: parsed.data.previewUrl ?? null,
      originalAssetUrl: parsed.data.originalAssetUrl ?? null,
      designJson: effectiveDesignJson,
      htmlContent: parsed.data.htmlContent ?? null,
      cssContent: parsed.data.cssContent ?? null,
      width: parsed.data.width,
      height: parsed.data.height,
      tier: parsed.data.tier,
      priceCents,
      status: parsed.data.status,
      currentVersion: 1,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  const created = inserted[0];
  if (created) {
    await db.insert(templateVersions).values({
      templateId: created.id,
      versionNumber: 1,
      designJson: parsed.data.designJson,
      assetUrl: parsed.data.originalAssetUrl ?? null,
      changelog: parsed.data.changelog ?? 'Initial version',
      createdAt: now,
    });
  }

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'template.create',
    entityType: 'template',
    entityId: created?.id,
    details: { title: parsed.data.title, tier: parsed.data.tier },
  });

  return ok(c, created, 201);
});

templatesRoute.put('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const parsed = TemplateInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid template data', 400, parsed.error.flatten());
  }

  const effectiveDesignJson =
    parsed.data.designJson && parsed.data.designJson.trim().length > 0
      ? parsed.data.designJson
      : JSON.stringify({
          version: '1.0.0',
          dimensions: { width: parsed.data.width, height: parsed.data.height },
          objects: [
            {
              id: 'html-root',
              type: 'textbox',
              text: parsed.data.title,
              left: 0,
              top: 0,
              width: parsed.data.width,
              height: parsed.data.height,
            },
          ],
        });

  const designCheck = validateDesignJson(effectiveDesignJson);
  if (!designCheck.valid) {
    return fail(c, 'INVALID_DESIGN_JSON', designCheck.error, 400, designCheck.details);
  }
  if (
    designCheck.data.dimensions.width !== parsed.data.width ||
    designCheck.data.dimensions.height !== parsed.data.height
  ) {
    return fail(
      c,
      'DIMENSION_MISMATCH',
      `Design JSON dimensions (${designCheck.data.dimensions.width}x${designCheck.data.dimensions.height}) must match template dimensions (${parsed.data.width}x${parsed.data.height})`,
      400
    );
  }
  if (parsed.data.tier === 'premium' && parsed.data.priceCents <= 0) {
    return fail(
      c,
      'INVALID_PRICING',
      'Premium templates must have a price greater than $0.00',
      400
    );
  }
  if (
    designCheck.data.dimensions.width !== parsed.data.width ||
    designCheck.data.dimensions.height !== parsed.data.height
  ) {
    return fail(
      c,
      'DIMENSION_MISMATCH',
      `Design JSON dimensions (${designCheck.data.dimensions.width}x${designCheck.data.dimensions.height}) must match template dimensions (${parsed.data.width}x${parsed.data.height})`,
      400
    );
  }
  if (parsed.data.tier === 'premium' && parsed.data.priceCents <= 0) {
    return fail(
      c,
      'INVALID_PRICING',
      'Premium templates must have a price greater than $0.00',
      400
    );
  }

  const db = drizzle(c.env.DB);
  const existingRows = await db
    .select()
    .from(templates)
    .where(eq(templates.id, id))
    .limit(1);
  const existing = existingRows[0];
  if (!existing) {
    return fail(c, 'NOT_FOUND', 'Template not found', 404);
  }

  const now = new Date().toISOString();
  const nextVersion = existing.currentVersion + 1;
  const priceCents = parsed.data.tier === 'free' ? 0 : parsed.data.priceCents;

  const updated = await db
    .update(templates)
    .set({
      title: parsed.data.title,
      description: parsed.data.description ?? '',
      categoryId: parsed.data.categoryId ?? null,
      previewUrl: parsed.data.previewUrl ?? existing.previewUrl,
      originalAssetUrl: parsed.data.originalAssetUrl ?? existing.originalAssetUrl,
      designJson: parsed.data.designJson,
      width: parsed.data.width,
      height: parsed.data.height,
      tier: parsed.data.tier,
      priceCents,
      status: parsed.data.status,
      currentVersion: nextVersion,
      updatedAt: now,
    })
    .where(eq(templates.id, id))
    .returning();

  await db.insert(templateVersions).values({
    templateId: id,
    versionNumber: nextVersion,
    designJson: parsed.data.designJson,
    assetUrl: parsed.data.originalAssetUrl ?? existing.originalAssetUrl,
    changelog: parsed.data.changelog ?? `Updated to v${nextVersion}`,
    createdAt: now,
  });

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'template.update',
    entityType: 'template',
    entityId: id,
    details: { version: nextVersion },
  });

  return ok(c, updated[0]);
});

templatesRoute.post('/:id/duplicate', async (c) => {
  const id = Number(c.req.param('id'));
  const db = drizzle(c.env.DB);
  const existingRows = await db
    .select()
    .from(templates)
    .where(eq(templates.id, id))
    .limit(1);
  const source = existingRows[0];
  if (!source) {
    return fail(c, 'NOT_FOUND', 'Template not found', 404);
  }

  const now = new Date().toISOString();
  const inserted = await db
    .insert(templates)
    .values({
      title: `${source.title} (Copy)`,
      slug: `${source.slug}-copy-${Date.now().toString(36)}`,
      description: source.description,
      categoryId: source.categoryId,
      previewUrl: source.previewUrl,
      originalAssetUrl: source.originalAssetUrl,
      designJson: source.designJson,
      width: source.width,
      height: source.height,
      tier: source.tier,
      priceCents: source.priceCents,
      status: 'draft',
      currentVersion: 1,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'template.duplicate',
    entityType: 'template',
    entityId: inserted[0]?.id,
    details: { sourceId: id },
  });

  return ok(c, inserted[0], 201);
});

templatesRoute.patch('/:id/status', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const status = body?.status;
  if (!['draft', 'published', 'archived'].includes(status)) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid status value', 400);
  }

  const db = drizzle(c.env.DB);
  const updated = await db
    .update(templates)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(templates.id, id))
    .returning();

  if (!updated[0]) {
    return fail(c, 'NOT_FOUND', 'Template not found', 404);
  }

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: `template.status.${status}`,
    entityType: 'template',
    entityId: id,
  });

  return ok(c, updated[0]);
});
