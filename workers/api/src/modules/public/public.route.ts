import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import type { Env } from '../../config/env';
import { categories, templates } from '../../../../../database/schema/index';
import { ok } from '../../utils/response';

export const publicRoute = new Hono<{ Bindings: Env }>();

publicRoute.get('/templates', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: templates.id,
      title: templates.title,
      slug: templates.slug,
      description: templates.description,
      categoryName: categories.name,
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
