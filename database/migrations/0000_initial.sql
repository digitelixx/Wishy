-- Initial D1 migration for local development verification
CREATE TABLE IF NOT EXISTS `system_info` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `key` text NOT NULL UNIQUE,
  `value` text NOT NULL,
  `updated_at` text NOT NULL
);

INSERT OR IGNORE INTO `system_info` (`key`, `value`, `updated_at`)
VALUES ('schema_version', '0.1.0', datetime('now'));
