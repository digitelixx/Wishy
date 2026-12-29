-- Add navigation section to super_categories and solemn flag to categories
ALTER TABLE super_categories ADD COLUMN section TEXT NOT NULL DEFAULT 'invitations';
ALTER TABLE categories ADD COLUMN is_solemn INTEGER NOT NULL DEFAULT 0;
