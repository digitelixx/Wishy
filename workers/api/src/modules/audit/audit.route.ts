import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq } from 'drizzle-orm';
import type { Env } from '../../config/env';
import { adminUsers, auditLogs } from '../../../../../database/schema/index';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import { ok } from '../../utils/response';

export const auditRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

auditRoute.use('*', requireAdminAuth);

auditRoute.get('/', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      detailsJson: auditLogs.detailsJson,
      ipAddress: auditLogs.ipAddress,
      createdAt: auditLogs.createdAt,
      adminName: adminUsers.name,
      adminEmail: adminUsers.email,
    })
    .from(auditLogs)
    .leftJoin(adminUsers, eq(auditLogs.adminId, adminUsers.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(100);

  return ok(c, rows);
});
