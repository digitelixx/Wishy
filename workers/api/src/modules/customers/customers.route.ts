import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import { PaginationQuerySchema } from '@greeting-platform/validation';
import type { Env } from '../../config/env';
import {
  customers,
  designs,
  downloads,
  orders,
  payments,
} from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { fail, ok } from '../../utils/response';
import { recordAuditLog } from '../../services/audit';

export const customersRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

customersRoute.use('*', requireAdminAuth);

customersRoute.get('/', async (c) => {
  const query = PaginationQuerySchema.safeParse(c.req.query());
  const { page, limit, search, status } = query.success
    ? query.data
    : { page: 1, limit: 20, search: undefined, status: undefined };

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: customers.id,
      email: customers.email,
      name: customers.name,
      status: customers.status,
      createdAt: customers.createdAt,
      updatedAt: customers.updatedAt,
    })
    .from(customers)
    .orderBy(desc(customers.createdAt));

  const filtered = rows.filter((row) => {
    if (status && status !== 'all' && row.status !== status) return false;
    if (
      search &&
      !row.name.toLowerCase().includes(search.toLowerCase()) &&
      !row.email.toLowerCase().includes(search.toLowerCase())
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

customersRoute.get('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const db = drizzle(c.env.DB);

  const customerRows = await db
    .select({
      id: customers.id,
      email: customers.email,
      name: customers.name,
      status: customers.status,
      createdAt: customers.createdAt,
      updatedAt: customers.updatedAt,
    })
    .from(customers)
    .where(eq(customers.id, id))
    .limit(1);

  const customer = customerRows[0];
  if (!customer) return fail(c, 'NOT_FOUND', 'Customer not found', 404);

  const [customerDesigns, customerOrders, customerPayments, customerDownloads] =
    await Promise.all([
      db.select().from(designs).where(eq(designs.customerId, id)),
      db.select().from(orders).where(eq(orders.customerId, id)),
      db.select().from(payments).where(eq(payments.customerId, id)),
      db.select().from(downloads).where(eq(downloads.customerId, id)),
    ]);

  return ok(c, {
    customer,
    designs: customerDesigns,
    orders: customerOrders,
    payments: customerPayments,
    downloads: customerDownloads,
  });
});

customersRoute.patch('/:id/status', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => null);
  const status = body?.status;
  if (!['active', 'blocked'].includes(status)) {
    return fail(c, 'VALIDATION_ERROR', 'Invalid status value', 400);
  }

  const db = drizzle(c.env.DB);
  const updated = await db
    .update(customers)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(customers.id, id))
    .returning();

  if (!updated[0]) return fail(c, 'NOT_FOUND', 'Customer not found', 404);

  await recordAuditLog(c.env.DB, {
    adminId: c.get('admin').id,
    action: `customer.status.${status}`,
    entityType: 'customer',
    entityId: id,
  });

  return ok(c, updated[0]);
});
