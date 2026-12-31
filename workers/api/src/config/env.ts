export interface Env {
  DB: D1Database;
  ASSETS_BUCKET?: R2Bucket;
  ENVIRONMENT?: string;
  LOCAL_STORAGE_MODE?: string;
  ALLOWED_ORIGINS?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  EMAIL_FROM?: string;
  EMAIL_RELAY_URL?: string;
  EMAIL_RELAY_SECRET?: string;
  RESEND_API_KEY?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
}
