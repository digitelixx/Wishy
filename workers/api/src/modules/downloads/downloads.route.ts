import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import { PaginationQuerySchema } from '@greeting-platform/validation';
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

export const downloadsRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

downloadsRoute.use('*', requireAdminAuth);

downloadsRoute.get('/', async (c) => {
  const query = PaginationQuerySchema.safeParse(c.req.query());
  const { page, limit, search, status } = query.success
    ? query.data
    : { page: 1, limit: 20, search: undefined, status: undefined };

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: downloads.id,
      status: downloads.status,
      downloadedAt: downloads.downloadedAt,
      createdAt: downloads.createdAt,
      orderNumber: orders.orderNumber,
      transactionId: payments.transactionId,
      customerName: customers.name,
      customerEmail: customers.email,
      templateTitle: templates.title,
      templateTier: templates.tier,
    })
    .from(downloads)
    .innerJoin(orders, eq(downloads.orderId, orders.id))
    .leftJoin(payments, eq(downloads.paymentId, payments.id))
    .innerJoin(customers, eq(downloads.customerId, customers.id))
    .innerJoin(templates, eq(downloads.templateId, templates.id))
    .orderBy(desc(downloads.downloadedAt));

  const filtered = rows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (
      search &&
      !row.orderNumber.toLowerCase().includes(search.toLowerCase()) &&
      !row.customerName.toLowerCase().includes(search.toLowerCase()) &&
      !row.templateTitle.toLowerCase().includes(search.toLowerCase())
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
