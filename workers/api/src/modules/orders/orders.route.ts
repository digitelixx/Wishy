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
import { fail, ok } from '../../utils/response';

export const ordersRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

ordersRoute.use('*', requireAdminAuth);

ordersRoute.get('/', async (c) => {
  const query = PaginationQuerySchema.safeParse(c.req.query());
  const { page, limit, search, status } = query.success
    ? query.data
    : { page: 1, limit: 20, search: undefined, status: undefined };

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      amountCents: orders.amountCents,
      priceSnapshotCents: orders.priceSnapshotCents,
      currency: orders.currency,
      status: orders.status,
      createdAt: orders.createdAt,
      customerId: customers.id,
      customerName: customers.name,
      customerEmail: customers.email,
      templateId: templates.id,
      templateTitle: templates.title,
      templateTier: templates.tier,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .innerJoin(templates, eq(orders.templateId, templates.id))
    .orderBy(desc(orders.createdAt));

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

ordersRoute.get('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const db = drizzle(c.env.DB);
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  if (!orderRows[0]) return fail(c, 'NOT_FOUND', 'Order not found', 404);

  const [paymentRows, downloadRows] = await Promise.all([
    db.select().from(payments).where(eq(payments.orderId, id)),
    db.select().from(downloads).where(eq(downloads.orderId, id)),
  ]);

  return ok(c, {
    order: orderRows[0],
    payments: paymentRows,
    downloads: downloadRows,
  });
});
