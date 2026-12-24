-- Phase 2: Complete Admin Panel & Platform Schema

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `email` text NOT NULL UNIQUE,
  `name` text NOT NULL,
  `password_hash` text NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `admin_id` integer NOT NULL REFERENCES `admin_users`(`id`) ON DELETE CASCADE,
  `token_hash` text NOT NULL UNIQUE,
  `expires_at` text NOT NULL,
  `ip_address` text,
  `user_agent` text,
  `created_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `email` text NOT NULL,
  `ip_address` text NOT NULL,
  `success` integer DEFAULT 0 NOT NULL,
  `attempted_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `categories` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `slug` text NOT NULL UNIQUE,
  `description` text DEFAULT '',
  `image_url` text,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `status` text DEFAULT 'draft' NOT NULL,
  `seo_title` text,
  `seo_description` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `templates` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `title` text NOT NULL,
  `slug` text NOT NULL UNIQUE,
  `description` text DEFAULT '',
  `category_id` integer REFERENCES `categories`(`id`) ON DELETE SET NULL,
  `preview_url` text,
  `original_asset_url` text,
  `design_json` text NOT NULL,
  `width` integer DEFAULT 1080 NOT NULL,
  `height` integer DEFAULT 1080 NOT NULL,
  `tier` text DEFAULT 'free' NOT NULL,
  `price_cents` integer DEFAULT 0 NOT NULL,
  `status` text DEFAULT 'draft' NOT NULL,
  `views_count` integer DEFAULT 0 NOT NULL,
  `customizations_count` integer DEFAULT 0 NOT NULL,
  `downloads_count` integer DEFAULT 0 NOT NULL,
  `current_version` integer DEFAULT 1 NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `template_versions` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `template_id` integer NOT NULL REFERENCES `templates`(`id`) ON DELETE CASCADE,
  `version_number` integer NOT NULL,
  `design_json` text NOT NULL,
  `asset_url` text,
  `changelog` text DEFAULT '',
  `created_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `template_assets` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `template_id` integer NOT NULL REFERENCES `templates`(`id`) ON DELETE CASCADE,
  `file_url` text NOT NULL,
  `file_type` text NOT NULL,
  `file_size` integer DEFAULT 0 NOT NULL,
  `created_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `fonts` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `family` text NOT NULL,
  `style` text DEFAULT 'normal' NOT NULL,
  `weight` text DEFAULT '400' NOT NULL,
  `file_url` text NOT NULL,
  `license` text DEFAULT '',
  `status` text DEFAULT 'published' NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `media_assets` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `type` text NOT NULL,
  `file_url` text NOT NULL,
  `mime_type` text NOT NULL,
  `file_size` integer DEFAULT 0 NOT NULL,
  `license` text DEFAULT '',
  `usage_restrictions` text DEFAULT '',
  `status` text DEFAULT 'published' NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `customers` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `email` text NOT NULL UNIQUE,
  `name` text NOT NULL,
  `status` text DEFAULT 'active' NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `designs` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `customer_id` integer NOT NULL REFERENCES `customers`(`id`) ON DELETE RESTRICT,
  `template_id` integer NOT NULL REFERENCES `templates`(`id`) ON DELETE RESTRICT,
  `title` text NOT NULL,
  `design_json` text NOT NULL,
  `preview_url` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `orders` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `order_number` text NOT NULL UNIQUE,
  `customer_id` integer NOT NULL REFERENCES `customers`(`id`) ON DELETE RESTRICT,
  `template_id` integer NOT NULL REFERENCES `templates`(`id`) ON DELETE RESTRICT,
  `design_id` integer REFERENCES `designs`(`id`) ON DELETE SET NULL,
  `amount_cents` integer DEFAULT 0 NOT NULL,
  `price_snapshot_cents` integer DEFAULT 0 NOT NULL,
  `currency` text DEFAULT 'USD' NOT NULL,
  `status` text DEFAULT 'pending' NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `payments` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `order_id` integer NOT NULL REFERENCES `orders`(`id`) ON DELETE RESTRICT,
  `customer_id` integer NOT NULL REFERENCES `customers`(`id`) ON DELETE RESTRICT,
  `transaction_id` text NOT NULL UNIQUE,
  `amount_cents` integer DEFAULT 0 NOT NULL,
  `currency` text DEFAULT 'USD' NOT NULL,
  `method` text DEFAULT 'card' NOT NULL,
  `status` text DEFAULT 'pending' NOT NULL,
  `failure_reason` text,
  `refund_reason` text,
  `refunded_at` text,
  `paid_at` text,
  `created_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `downloads` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `order_id` integer NOT NULL REFERENCES `orders`(`id`) ON DELETE RESTRICT,
  `payment_id` integer REFERENCES `payments`(`id`) ON DELETE RESTRICT,
  `customer_id` integer NOT NULL REFERENCES `customers`(`id`) ON DELETE RESTRICT,
  `template_id` integer NOT NULL REFERENCES `templates`(`id`) ON DELETE RESTRICT,
  `status` text DEFAULT 'completed' NOT NULL,
  `downloaded_at` text NOT NULL,
  `created_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `website_settings` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `site_name` text DEFAULT 'Wishy Greeting Platform' NOT NULL,
  `logo_url` text,
  `favicon_url` text,
  `contact_email` text DEFAULT 'support@wishy.local',
  `contact_phone` text DEFAULT '',
  `contact_address` text DEFAULT '',
  `social_links_json` text DEFAULT '{}',
  `seo_title` text DEFAULT 'Wishy - Greeting & Invitation Cards',
  `seo_description` text DEFAULT 'Create and customize greeting cards and invitations.',
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `admin_id` integer REFERENCES `admin_users`(`id`) ON DELETE SET NULL,
  `action` text NOT NULL,
  `entity_type` text NOT NULL,
  `entity_id` text,
  `details_json` text DEFAULT '{}',
  `ip_address` text,
  `created_at` text NOT NULL
);

UPDATE `system_info` SET `value` = '0.2.0', `updated_at` = datetime('now') WHERE `key` = 'schema_version';
