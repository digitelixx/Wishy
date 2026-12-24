-- Local Development Seed Data

INSERT OR IGNORE INTO `website_settings` (`id`, `site_name`, `contact_email`, `contact_phone`, `contact_address`, `social_links_json`, `seo_title`, `seo_description`, `updated_at`)
VALUES (1, 'Wishy Greeting Platform', 'support@wishy.local', '+1 (555) 010-2030', '100 Design Ave, San Francisco, CA', '{"instagram":"https://instagram.com/wishy","pinterest":"https://pinterest.com/wishy"}', 'Wishy - Greeting & Invitation Cards', 'Customize and download beautiful greeting cards and invitations.', datetime('now'));

INSERT OR IGNORE INTO `categories` (`id`, `name`, `slug`, `description`, `sort_order`, `status`, `seo_title`, `seo_description`, `created_at`, `updated_at`)
VALUES
  (1, 'Wedding Invitations', 'wedding-invitations', 'Elegant wedding invitations and save-the-date cards.', 1, 'published', 'Wedding Invitation Templates', 'Customizable wedding invitation templates.', datetime('now', '-30 days'), datetime('now', '-5 days')),
  (2, 'Birthday Cards', 'birthday-cards', 'Fun and festive birthday greeting cards for all ages.', 2, 'published', 'Birthday Card Templates', 'Personalized birthday card templates.', datetime('now', '-25 days'), datetime('now', '-3 days')),
  (3, 'Baby Shower', 'baby-shower', 'Sweet and modern baby shower invitations.', 3, 'published', 'Baby Shower Invitations', 'Customizable baby shower templates.', datetime('now', '-20 days'), datetime('now', '-2 days')),
  (4, 'Holiday & Seasonal', 'holiday-seasonal', 'Festive holiday greetings and party invites.', 4, 'draft', 'Holiday Greeting Cards', 'Seasonal greeting card templates.', datetime('now', '-10 days'), datetime('now', '-1 days'));

INSERT OR IGNORE INTO `templates` (`id`, `title`, `slug`, `description`, `category_id`, `design_json`, `width`, `height`, `tier`, `price_cents`, `status`, `views_count`, `customizations_count`, `downloads_count`, `current_version`, `created_at`, `updated_at`)
VALUES
  (1, 'Floral Gold Wedding Invite', 'floral-gold-wedding-invite', 'Minimalist botanical wedding invitation with gold accents.', 1, '{"version":"1.0.0","dimensions":{"width":1080,"height":1520},"objects":[{"type":"textbox","text":"You Are Invited"}]}', 1080, 1520, 'premium', 1499, 'published', 420, 115, 48, 1, datetime('now', '-20 days'), datetime('now', '-2 days')),
  (2, 'Neon Confetti Birthday', 'neon-confetti-birthday', 'Bright and playful birthday card.', 2, '{"version":"1.0.0","dimensions":{"width":1080,"height":1080},"objects":[{"type":"textbox","text":"Happy Birthday!"}]}', 1080, 1080, 'free', 0, 'published', 680, 240, 190, 1, datetime('now', '-18 days'), datetime('now', '-1 days')),
  (3, 'Pastel Cloud Baby Shower', 'pastel-cloud-baby-shower', 'Soft pastel invitation for baby showers.', 3, '{"version":"1.0.0","dimensions":{"width":1080,"height":1520},"objects":[{"type":"textbox","text":"Oh Baby!"}]}', 1080, 1520, 'premium', 999, 'published', 210, 64, 29, 1, datetime('now', '-12 days'), datetime('now', '-1 days'));

INSERT OR IGNORE INTO `fonts` (`id`, `name`, `family`, `style`, `weight`, `file_url`, `license`, `status`, `created_at`, `updated_at`)
VALUES
  (1, 'Playfair Display', 'Playfair Display', 'normal', '700', '/api/storage/public/fonts/playfair-display-bold.woff2', 'SIL Open Font License 1.1', 'published', datetime('now', '-15 days'), datetime('now', '-15 days')),
  (2, 'Inter Regular', 'Inter', 'normal', '400', '/api/storage/public/fonts/inter-regular.woff2', 'SIL Open Font License 1.1', 'published', datetime('now', '-15 days'), datetime('now', '-15 days'));

INSERT OR IGNORE INTO `media_assets` (`id`, `name`, `type`, `file_url`, `mime_type`, `file_size`, `license`, `usage_restrictions`, `status`, `created_at`, `updated_at`)
VALUES
  (1, 'Gold Botanical Wreath', 'decorative', '/api/storage/public/assets/gold-wreath.svg', 'image/svg+xml', 12400, 'Commercial Standard', 'No standalone resale', 'published', datetime('now', '-14 days'), datetime('now', '-14 days')),
  (2, 'Watercolor Pastel Wash', 'background', '/api/storage/public/assets/pastel-wash.png', 'image/png', 245000, 'Commercial Standard', 'Platform use only', 'published', datetime('now', '-10 days'), datetime('now', '-10 days'));

INSERT OR IGNORE INTO `customers` (`id`, `email`, `name`, `status`, `created_at`, `updated_at`)
VALUES
  (1, 'alice.johnson@example.com', 'Alice Johnson', 'active', datetime('now', '-15 days'), datetime('now', '-2 days')),
  (2, 'marcus.chen@example.com', 'Marcus Chen', 'active', datetime('now', '-10 days'), datetime('now', '-1 days')),
  (3, 'sophia.patel@example.com', 'Sophia Patel', 'blocked', datetime('now', '-8 days'), datetime('now', '-1 days'));

INSERT OR IGNORE INTO `designs` (`id`, `customer_id`, `template_id`, `title`, `design_json`, `created_at`, `updated_at`)
VALUES
  (1, 1, 1, 'Alice & Bob Wedding', '{"version":"1.0.0","dimensions":{"width":1080,"height":1520},"objects":[{"type":"textbox","text":"Alice & Bob"}]}', datetime('now', '-5 days'), datetime('now', '-4 days')),
  (2, 2, 2, 'Leo 30th Birthday', '{"version":"1.0.0","dimensions":{"width":1080,"height":1080},"objects":[{"type":"textbox","text":"Happy 30th Leo!"}]}', datetime('now', '-3 days'), datetime('now', '-3 days'));

INSERT OR IGNORE INTO `orders` (`id`, `order_number`, `customer_id`, `template_id`, `design_id`, `amount_cents`, `price_snapshot_cents`, `currency`, `status`, `created_at`, `updated_at`)
VALUES
  (1, 'ORD-2026-0001', 1, 1, 1, 1499, 1499, 'USD', 'completed', datetime('now', '-4 days'), datetime('now', '-4 days')),
  (2, 'ORD-2026-0002', 2, 2, 2, 0, 0, 'USD', 'completed', datetime('now', '-3 days'), datetime('now', '-3 days')),
  (3, 'ORD-2026-0003', 1, 3, NULL, 999, 999, 'USD', 'failed', datetime('now', '-1 days'), datetime('now', '-1 days'));

INSERT OR IGNORE INTO `payments` (`id`, `order_id`, `customer_id`, `transaction_id`, `amount_cents`, `currency`, `method`, `status`, `failure_reason`, `paid_at`, `created_at`)
VALUES
  (1, 1, 1, 'txn_local_10001', 1499, 'USD', 'card', 'succeeded', NULL, datetime('now', '-4 days'), datetime('now', '-4 days')),
  (2, 3, 1, 'txn_local_10002', 999, 'USD', 'card', 'failed', 'Insufficient funds', NULL, datetime('now', '-1 days'));

INSERT OR IGNORE INTO `downloads` (`id`, `order_id`, `payment_id`, `customer_id`, `template_id`, `status`, `downloaded_at`, `created_at`)
VALUES
  (1, 1, 1, 1, 1, 'completed', datetime('now', '-4 days'), datetime('now', '-4 days')),
  (2, 2, NULL, 2, 2, 'completed', datetime('now', '-3 days'), datetime('now', '-3 days'));
