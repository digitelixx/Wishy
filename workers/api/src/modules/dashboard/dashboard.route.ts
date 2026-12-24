import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq, sql } from 'drizzle-orm';
import type { Env } from '../../config/env';
import {
  customers,
  downloads,
  orders,
  payments,
  templates,
} from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { ok } from '../../utils/response';

export const dashboardRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

dashboardRoute.use('*', requireAdminAuth);

dashboardRoute.get('/summary', async (c) => {
  const db = drizzle(c.env.DB);

  const [
    customerCount,
    templateCount,
    freeTemplateCount,
    premiumTemplateCount,
    downloadCount,
    paymentStats,
    recentOrders,
    popularTemplates,
    recentCustomers,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(customers),
    db.select({ count: sql<number>`count(*)` }).from(templates),
    db
      .select({ count: sql<number>`count(*)` })
      .from(templates)
      .where(eq(templates.tier, 'free')),
    db
      .select({ count: sql<number>`count(*)` })
      .from(templates)
      .where(eq(templates.tier, 'premium')),
    db.select({ count: sql<number>`count(*)` }).from(downloads),
    db
      .select({
        successfulCount: sql<number>`count(*)`,
        totalRevenueCents: sql<number>`coalesce(sum(${payments.amountCents}), 0)`,
      })
      .from(payments)
      .where(eq(payments.status, 'succeeded')),
    db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        amountCents: orders.amountCents,
        currency: orders.currency,
        status: orders.status,
        createdAt: orders.createdAt,
        customerName: customers.name,
        templateTitle: templates.title,
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .innerJoin(templates, eq(orders.templateId, templates.id))
      .orderBy(desc(orders.createdAt))
      .limit(5),
    db
      .select({
        id: templates.id,
        title: templates.title,
        tier: templates.tier,
        priceCents: templates.priceCents,
        downloadsCount: templates.downloadsCount,
        viewsCount: templates.viewsCount,
      })
      .from(templates)
      .orderBy(desc(templates.downloadsCount))
      .limit(5),
    db
      .select({
        id: customers.id,
        name: customers.name,
        email: customers.email,
        status: customers.status,
        createdAt: customers.createdAt,
      })
      .from(customers)
      .orderBy(desc(customers.createdAt))
      .limit(5),
  ]);

  return ok(c, {
    stats: {
      totalCustomers: customerCount[0]?.count ?? 0,
      totalTemplates: templateCount[0]?.count ?? 0,
      freeTemplates: freeTemplateCount[0]?.count ?? 0,
      premiumTemplates: premiumTemplateCount[0]?.count ?? 0,
      totalDownloads: downloadCount[0]?.count ?? 0,
      successfulPayments: paymentStats[0]?.successfulCount ?? 0,
      totalRevenueCents: paymentStats[0]?.totalRevenueCents ?? 0,
    },
    recentOrders,
    popularTemplates,
    recentCustomers,
  });
});
