import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import { PaginationQuerySchema } from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import {
  customers,
  orders,
  payments,
} from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { ok } from '../../utils/response';

export const paymentsRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

paymentsRoute.use('*', requireAdminAuth);

paymentsRoute.get('/', async (c) => {
  const query = PaginationQuerySchema.safeParse(c.req.query());
  const { page, limit, search, status } = query.success
    ? query.data
    : { page: 1, limit: 20, search: undefined, status: undefined };

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: payments.id,
      transactionId: payments.transactionId,
      amountCents: payments.amountCents,
      currency: payments.currency,
      method: payments.method,
      status: payments.status,
      failureReason: payments.failureReason,
      refundReason: payments.refundReason,
      refundedAt: payments.refundedAt,
      paidAt: payments.paidAt,
      createdAt: payments.createdAt,
      orderNumber: orders.orderNumber,
      customerName: customers.name,
      customerEmail: customers.email,
    })
    .from(payments)
    .innerJoin(orders, eq(payments.orderId, orders.id))
    .innerJoin(customers, eq(payments.customerId, customers.id))
    .orderBy(desc(payments.createdAt));

  const filtered = rows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (
      search &&
      !row.transactionId.toLowerCase().includes(search.toLowerCase()) &&
      !row.orderNumber.toLowerCase().includes(search.toLowerCase()) &&
      !row.customerName.toLowerCase().includes(search.toLowerCase())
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
