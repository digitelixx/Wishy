import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import { WebsiteSettingsInputSchema } from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import { websiteSettings } from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { fail, ok } from '../../utils/response';
import { recordAuditLog } from '../../services/audit';

export const settingsRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

settingsRoute.use('*', requireAdminAuth);

settingsRoute.get('/', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db.select().from(websiteSettings).limit(1);
  if (rows[0]) {
    return ok(c, rows[0]);
  }

  const now = new Date().toISOString();
  const inserted = await db
    .insert(websiteSettings)
    .values({
      siteName: 'Wishy Greeting Platform',
      updatedAt: now,
    })
    .returning();
  return ok(c, inserted[0]);
});

settingsRoute.put('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = WebsiteSettingsInputSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      'Invalid website settings',
      400,
      parsed.error.flatten()
    );
  }

  const db = drizzle(c.env.DB);
  const rows = await db.select().from(websiteSettings).limit(1);
  const now = new Date().toISOString();

  if (!rows[0]) {
    const inserted = await db
      .insert(websiteSettings)
      .values({ ...parsed.data, updatedAt: now })
      .returning();
    return ok(c, inserted[0]);
  }

  const updated = await db
    .update(websiteSettings)
    .set({ ...parsed.data, updatedAt: now })
    .where(eq(websiteSettings.id, rows[0].id))
    .returning();

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: 'settings.update',
    entityType: 'website_settings',
    entityId: rows[0].id,
  });

  return ok(c, updated[0]);
});
