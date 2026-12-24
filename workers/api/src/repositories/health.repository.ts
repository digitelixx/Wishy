import { drizzle } from 'drizzle-orm/d1';
import { sql } from 'drizzle-orm';

export async function verifyDatabaseConnection(db: D1Database): Promise<boolean> {
  try {
    const orm = drizzle(db);
    await orm.run(sql`SELECT 1`);
    return true;
  } catch {
    return false;
  }
}
