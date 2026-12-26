INSERT OR REPLACE INTO templates (
  id, title, slug, description, category_id, design_json, html_content, css_content, width, height, tier, price_cents, status, current_version, created_at, updated_at
) VALUES (
  12,
  'Happy Birthday Gift Boxes',
  'happy-birthday-gift-boxes',
  'Editable Happy Birthday HTML + CSS card with stacked gift boxes.',
  2,
  '{"version":"1.0.0","dimensions":{"width":1080,"height":1440},"objects":[{"id":"html-root","type":"textbox","text":"Happy Birthday","left":0,"top":0,"width":1080,"height":1440}]}',
  '<div class="bd-card"><div class="bd-header"><div class="bd-title">Happy<br/>Birthday</div></div><div class="bd-gifts"><div class="bd-row"><div class="bd-box bd-purple"></div><div class="bd-box bd-gold"></div></div><div class="bd-box bd-teal"><span class="bd-tag">to you</span></div><div class="bd-box bd-pink"></div></div></div>',
  '.bd-card { background: #324b69; color: #ffffff; padding: 48px; border-radius: 16px; min-height: 680px; display: flex; flex-direction: column; justify-content: space-between; font-family: "Playfair Display", Georgia, serif; } .bd-header { display: flex; justify-content: flex-end; } .bd-title { font-size: 56px; font-style: italic; font-weight: 700; line-height: 1.1; text-align: right; color: #ffffff; } .bd-gifts { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-top: 24px; } .bd-row { display: flex; gap: 16px; align-items: flex-end; } .bd-box { border-radius: 10px; position: relative; } .bd-purple { width: 140px; height: 210px; background: #7b73b8; transform: rotate(-10deg); border: 3px solid #f5c26b; } .bd-gold { width: 200px; height: 150px; background: #e3b25b; border: 3px solid #f8d68f; } .bd-teal { width: 380px; height: 130px; background: #7fc8be; display: flex; align-items: center; justify-content: center; } .bd-tag { background: #f49ac1; color: #324b69; padding: 8px 22px; border-radius: 999px; font-size: 22px; font-style: italic; font-weight: 700; } .bd-pink { width: 300px; height: 150px; background: #f4a8c8; border: 3px solid #7b73b8; }',
  1080,
  1440,
  'free',
  0,
  'published',
  1,
  datetime('now'),
  datetime('now')
);
