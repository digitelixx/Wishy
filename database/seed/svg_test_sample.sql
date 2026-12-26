INSERT OR REPLACE INTO templates (
  id, title, slug, description, category_id, original_asset_url, design_json, width, height, tier, price_cents, status, current_version, created_at, updated_at
) VALUES (
  13,
  'SVG Test Card',
  'svg-test-card',
  'Editable SVG template loaded directly into Fabric.js.',
  1,
  '/svg-test.svg',
  '{"version":"1.0.0","dimensions":{"width":1080,"height":1080},"objects":[{"id":"svg-root","type":"textbox","text":"SVG","left":0,"top":0,"width":1080,"height":1080}]}',
  1080,
  1080,
  'free',
  0,
  'published',
  1,
  datetime('now'),
  datetime('now')
);
