import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq, sql } from 'drizzle-orm';
import type { Env } from '../../config/env';
import {
  categories,
  customers,
  downloads,
  payments,
  templates,
} from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { ok } from '../../utils/response';

export const analyticsRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

analyticsRoute.use('*', requireAdminAuth);

analyticsRoute.get('/overview', async (c) => {
  const db = drizzle(c.env.DB);

  const [
    totalCustomers,
    templateTotals,
    downloadsByTier,
    paymentStats,
    popularTemplates,
    popularCategories,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(customers),
    db
      .select({
        views: sql<number>`coalesce(sum(${templates.viewsCount}), 0)`,
        customizations: sql<number>`coalesce(sum(${templates.customizationsCount}), 0)`,
      })
      .from(templates),
    db
      .select({
        tier: templates.tier,
        count: sql<number>`count(*)`,
      })
      .from(downloads)
      .innerJoin(templates, eq(downloads.templateId, templates.id))
      .groupBy(templates.tier),
    db
      .select({
        status: payments.status,
        count: sql<number>`count(*)`,
        totalCents: sql<number>`coalesce(sum(${payments.amountCents}), 0)`,
      })
      .from(payments)
      .groupBy(payments.status),
    db
      .select({
        id: templates.id,
        title: templates.title,
        tier: templates.tier,
        viewsCount: templates.viewsCount,
        customizationsCount: templates.customizationsCount,
        downloadsCount: templates.downloadsCount,
      })
      .from(templates)
      .orderBy(desc(templates.downloadsCount))
      .limit(5),
    db
      .select({
        id: categories.id,
        name: categories.name,
        templateCount: sql<number>`count(${templates.id})`,
        totalDownloads: sql<number>`coalesce(sum(${templates.downloadsCount}), 0)`,
      })
      .from(categories)
      .leftJoin(templates, eq(categories.id, templates.categoryId))
      .groupBy(categories.id)
      .orderBy(desc(sql`coalesce(sum(${templates.downloadsCount}), 0)`))
      .limit(5),
  ]);

  const freeDownloads =
    downloadsByTier.find((d) => d.tier === 'free')?.count ?? 0;
  const premiumDownloads =
    downloadsByTier.find((d) => d.tier === 'premium')?.count ?? 0;

  const succeededPayments = paymentStats.find((p) => p.status === 'succeeded');
  const failedPayments = paymentStats.find((p) => p.status === 'failed');

  return ok(c, {
    totalCustomers: totalCustomers[0]?.count ?? 0,
    templateViews: templateTotals[0]?.views ?? 0,
    templateCustomizations: templateTotals[0]?.customizations ?? 0,
    downloads: {
      free: freeDownloads,
      premium: premiumDownloads,
      total: freeDownloads + premiumDownloads,
    },
    payments: {
      succeededCount: succeededPayments?.count ?? 0,
      failedCount: failedPayments?.count ?? 0,
      totalRevenueCents: succeededPayments?.totalCents ?? 0,
    },
    popularTemplates,
    popularCategories,
  });
});
