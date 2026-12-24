import { createMiddleware } from 'hono/factory';
import { drizzle } from 'drizzle-orm/d1';
import { and, eq, gt } from 'drizzle-orm';
import type { AdminUser } from '@greeting-platform/types';
import type { Env } from '../config/env';
import { adminSessions, adminUsers } from '../../../../database/schema/index';
import { sha256Hex } from '../utils/crypto';
import { fail } from '../utils/response';

export interface AuthVariables {
  admin: AdminUser;
  sessionId: number;
}

export const requireAdminAuth = createMiddleware<{
  Bindings: Env;
  Variables: AuthVariables;
}>(async (c, next) => {
  const authHeader = c.req.header('Authorization');
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return fail(c, 'UNAUTHORIZED', 'Authentication required', 401);
  }

  const tokenHash = await sha256Hex(token);
  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();

  const rows = await db
    .select({
      sessionId: adminSessions.id,
      adminId: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      createdAt: adminUsers.createdAt,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.adminId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        gt(adminSessions.expiresAt, now)
      )
    )
    .limit(1);

  const session = rows[0];
  if (!session) {
    return fail(c, 'UNAUTHORIZED', 'Invalid or expired session', 401);
  }

  c.set('admin', {
    id: session.adminId,
    email: session.email,
    name: session.name,
    createdAt: session.createdAt,
  });
  c.set('sessionId', session.sessionId);

  await next();
});
