export interface Env {
  DB: D1Database;
  ASSETS_BUCKET?: R2Bucket;
  ENVIRONMENT?: string;
  LOCAL_STORAGE_MODE?: string;
  ALLOWED_ORIGINS?: string;
}
