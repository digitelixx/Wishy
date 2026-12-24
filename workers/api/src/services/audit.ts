import { drizzle } from 'drizzle-orm/d1';
import { auditLogs } from '../../../../database/schema/index';

export interface AuditEntry {
  adminId: number | null;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}

export async function recordAuditLog(
  dbBinding: D1Database,
  entry: AuditEntry
): Promise<void> {
  try {
    const db = drizzle(dbBinding);
    await db.insert(auditLogs).values({
      adminId: entry.adminId,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId != null ? String(entry.entityId) : null,
      detailsJson: JSON.stringify(entry.details ?? {}),
      ipAddress: entry.ipAddress ?? null,
      createdAt: new Date().toISOString(),
    });
  } catch {
    // Audit logging should not crash primary operations
  }
}
