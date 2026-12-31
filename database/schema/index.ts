import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const systemInfo = sqliteTable('system_info', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 1. Admin Users & Sessions (Single Admin access type, no roles)
export const adminUsers = sqliteTable('admin_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const adminSessions = sqliteTable('admin_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  adminId: integer('admin_id')
    .notNull()
    .references(() => adminUsers.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: text('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: text('created_at').notNull(),
});

export const loginAttempts = sqliteTable('login_attempts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull(),
  ipAddress: text('ip_address').notNull(),
  success: integer('success', { mode: 'boolean' }).notNull().default(false),
  attemptedAt: text('attempted_at').notNull(),
});

// 2. Super Categories & Categories
export const superCategories = sqliteTable('super_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  section: text('section', {
    enum: ['invitations', 'greetings', 'wishes', 'business'],
  })
    .notNull()
    .default('invitations'),
  description: text('description').default(''),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  status: text('status', { enum: ['draft', 'published', 'archived'] })
    .notNull()
    .default('draft'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  superCategoryId: integer('super_category_id').references(
    () => superCategories.id,
    { onDelete: 'set null' }
  ),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').default(''),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  isSolemn: integer('is_solemn', { mode: 'boolean' }).notNull().default(false),
  status: text('status', { enum: ['draft', 'published', 'archived'] })
    .notNull()
    .default('draft'),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 3. Templates, Versions & Assets
export const templates = sqliteTable('templates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').default(''),
  categoryId: integer('category_id').references(() => categories.id, {
    onDelete: 'set null',
  }),
  previewUrl: text('preview_url'),
  originalAssetUrl: text('original_asset_url'),
  designJson: text('design_json').notNull(),
  htmlContent: text('html_content'),
  cssContent: text('css_content'),
  width: integer('width').notNull().default(1080),
  height: integer('height').notNull().default(1080),
  tier: text('tier', { enum: ['free', 'premium'] }).notNull().default('free'),
  priceCents: integer('price_cents').notNull().default(0),
  status: text('status', { enum: ['draft', 'published', 'archived'] })
    .notNull()
    .default('draft'),
  viewsCount: integer('views_count').notNull().default(0),
  customizationsCount: integer('customizations_count').notNull().default(0),
  downloadsCount: integer('downloads_count').notNull().default(0),
  currentVersion: integer('current_version').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const templateVersions = sqliteTable('template_versions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  templateId: integer('template_id')
    .notNull()
    .references(() => templates.id, { onDelete: 'cascade' }),
  versionNumber: integer('version_number').notNull(),
  designJson: text('design_json').notNull(),
  assetUrl: text('asset_url'),
  changelog: text('changelog').default(''),
  createdAt: text('created_at').notNull(),
});

export const templateAssets = sqliteTable('template_assets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  templateId: integer('template_id')
    .notNull()
    .references(() => templates.id, { onDelete: 'cascade' }),
  fileUrl: text('file_url').notNull(),
  fileType: text('file_type').notNull(),
  fileSize: integer('file_size').notNull().default(0),
  createdAt: text('created_at').notNull(),
});

// 4. Fonts & Media Assets
export const fonts = sqliteTable('fonts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  family: text('family').notNull(),
  style: text('style').notNull().default('normal'),
  weight: text('weight').notNull().default('400'),
  fileUrl: text('file_url').notNull(),
  license: text('license').default(''),
  status: text('status', { enum: ['draft', 'published', 'archived'] })
    .notNull()
    .default('published'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const mediaAssets = sqliteTable('media_assets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  type: text('type', {
    enum: ['sticker', 'illustration', 'background', 'decorative'],
  }).notNull(),
  fileUrl: text('file_url').notNull(),
  mimeType: text('mime_type').notNull(),
  fileSize: integer('file_size').notNull().default(0),
  license: text('license').default(''),
  usageRestrictions: text('usage_restrictions').default(''),
  status: text('status', { enum: ['draft', 'published', 'archived'] })
    .notNull()
    .default('published'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 5. Customers & Designs (Never expose customer passwords)
export const customers = sqliteTable('customers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  username: text('username').unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash'),
  status: text('status', { enum: ['active', 'blocked'] })
    .notNull()
    .default('active'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const customerSessions = sqliteTable('customer_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  customerId: integer('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: text('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: text('created_at').notNull(),
});

export const passwordResetOtps = sqliteTable('password_reset_otps', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  customerId: integer('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  otpHash: text('otp_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  attempts: integer('attempts').notNull().default(0),
  used: integer('used', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
});

export const designs = sqliteTable('designs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  customerId: integer('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'restrict' }),
  templateId: integer('template_id')
    .notNull()
    .references(() => templates.id, { onDelete: 'restrict' }),
  title: text('title').notNull(),
  designJson: text('design_json').notNull(),
  previewUrl: text('preview_url'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 6. Orders, Payments & Downloads
export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderNumber: text('order_number').notNull().unique(),
  customerId: integer('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'restrict' }),
  templateId: integer('template_id')
    .notNull()
    .references(() => templates.id, { onDelete: 'restrict' }),
  designId: integer('design_id').references(() => designs.id, {
    onDelete: 'set null',
  }),
  amountCents: integer('amount_cents').notNull().default(0),
  priceSnapshotCents: integer('price_snapshot_cents').notNull().default(0),
  currency: text('currency').notNull().default('USD'),
  status: text('status', {
    enum: ['pending', 'completed', 'cancelled', 'failed'],
  })
    .notNull()
    .default('pending'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const payments = sqliteTable('payments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'restrict' }),
  customerId: integer('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'restrict' }),
  transactionId: text('transaction_id').notNull().unique(),
  amountCents: integer('amount_cents').notNull().default(0),
  currency: text('currency').notNull().default('USD'),
  method: text('method').notNull().default('card'),
  status: text('status', {
    enum: ['pending', 'succeeded', 'failed', 'refunded'],
  })
    .notNull()
    .default('pending'),
  failureReason: text('failure_reason'),
  refundReason: text('refund_reason'),
  refundedAt: text('refunded_at'),
  paidAt: text('paid_at'),
  createdAt: text('created_at').notNull(),
});

export const downloads = sqliteTable('downloads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'restrict' }),
  paymentId: integer('payment_id').references(() => payments.id, {
    onDelete: 'restrict',
  }),
  customerId: integer('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'restrict' }),
  templateId: integer('template_id')
    .notNull()
    .references(() => templates.id, { onDelete: 'restrict' }),
  status: text('status', { enum: ['pending', 'completed', 'failed'] })
    .notNull()
    .default('completed'),
  downloadedAt: text('downloaded_at').notNull(),
  createdAt: text('created_at').notNull(),
});

// 7. Website Settings & Audit Logs
export const websiteSettings = sqliteTable('website_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  siteName: text('site_name').notNull().default('Wishy Greeting Platform'),
  logoUrl: text('logo_url'),
  faviconUrl: text('favicon_url'),
  contactEmail: text('contact_email').default('support@wishy.local'),
  contactPhone: text('contact_phone').default(''),
  contactAddress: text('contact_address').default(''),
  socialLinksJson: text('social_links_json').default('{}'),
  seoTitle: text('seo_title').default('Wishy - Greeting & Invitation Cards'),
  seoDescription: text('seo_description').default(
    'Create and customize greeting cards and invitations.'
  ),
  updatedAt: text('updated_at').notNull(),
});

export const auditLogs = sqliteTable('audit_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  adminId: integer('admin_id').references(() => adminUsers.id, {
    onDelete: 'set null',
  }),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  detailsJson: text('details_json').default('{}'),
  ipAddress: text('ip_address'),
  createdAt: text('created_at').notNull(),
});
