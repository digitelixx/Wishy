-- Add Super Categories table and link Categories to Super Categories

CREATE TABLE IF NOT EXISTS `super_categories` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `slug` text NOT NULL UNIQUE,
  `description` text DEFAULT '',
  `image_url` text,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `status` text DEFAULT 'draft' NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

ALTER TABLE `categories` ADD COLUMN `super_category_id` integer REFERENCES `super_categories`(`id`) ON DELETE SET NULL;

INSERT OR IGNORE INTO `super_categories` (`id`, `name`, `slug`, `description`, `sort_order`, `status`, `created_at`, `updated_at`)
VALUES
  (1, 'Events & Celebrations', 'events-celebrations', 'Weddings, birthdays, baby showers, and milestone events.', 1, 'published', datetime('now'), datetime('now')),
  (2, 'Seasonal & Holidays', 'seasonal-holidays', 'Holiday greetings and seasonal party invitations.', 2, 'published', datetime('now'), datetime('now'));

UPDATE `categories` SET `super_category_id` = 1 WHERE `id` IN (1, 2, 3) AND `super_category_id` IS NULL;
UPDATE `categories` SET `super_category_id` = 2 WHERE `id` = 4 AND `super_category_id` IS NULL;
