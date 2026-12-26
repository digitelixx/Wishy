INSERT OR REPLACE INTO templates (
  id, title, slug, description, category_id, design_json, html_content, css_content, width, height, tier, price_cents, status, current_version, created_at, updated_at
) VALUES (
  10,
  'Happy Hours Promotion',
  'happy-hours-promotion',
  'Editable Happy Hours HTML + CSS promotional poster.',
  1,
  '{"version":"1.0.0","dimensions":{"width":1080,"height":1350},"objects":[{"id":"html-root","type":"textbox","text":"Happy Hours","left":0,"top":0,"width":1080,"height":1350}]}',
  '<div class="hh-card"><div class="hh-top"><div><div class="hh-happy">HAPPY</div><div class="hh-badge">PROMOTION</div><div class="hh-hours">HOURS</div></div><div class="hh-time"><div class="hh-everyday">EVERYDAY</div><div class="hh-range">(3 PM - 9 PM)</div></div></div><div class="hh-body"><div class="hh-left"><p class="hh-desc">"Unwind after hours with perfectly poured pints, handcrafted cocktails, and unbeatable deals"</p><div class="hh-contact"><div class="hh-contact-title">CONTACT US :</div><div>+123-456-7890</div><div>@reallygreatsite</div></div></div><div class="hh-photo-wrap"><img class="hh-photo" alt="Promo" style="display:none" /><div class="hh-photo-hint">Use "Replace Image" above to add photo</div></div></div></div>',
  '.hh-card { background: linear-gradient(135deg, #9a5b25 0%, #5c3a18 65%, #2b1c0c 100%); color: #ffffff; padding: 48px; border-radius: 16px; min-height: 640px; display: flex; flex-direction: column; justify-content: space-between; font-family: Inter, sans-serif; } .hh-top { display: flex; justify-content: space-between; align-items: flex-start; } .hh-happy { font-size: 64px; font-weight: 900; font-style: italic; letter-spacing: 2px; line-height: 1; -webkit-text-stroke: 2px #ffffff; color: transparent; } .hh-badge { display: inline-block; background: #3b2410; color: #fde68a; padding: 6px 16px; font-size: 16px; font-weight: 800; letter-spacing: 2px; transform: rotate(-4deg); margin: 4px 0; } .hh-hours { font-size: 68px; font-weight: 900; font-style: italic; color: #facc15; line-height: 1; } .hh-time { text-align: right; } .hh-everyday { color: #facc15; font-weight: 800; font-size: 18px; } .hh-range { font-size: 18px; font-weight: 700; margin-top: 4px; } .hh-body { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: end; margin-top: 24px; } .hh-desc { max-width: 340px; font-size: 14px; line-height: 1.6; color: #f8fafc; margin-bottom: 28px; } .hh-contact { font-size: 14px; line-height: 1.8; } .hh-contact-title { font-weight: 800; letter-spacing: 1px; margin-bottom: 4px; } .hh-photo-wrap { border: 2px dashed rgba(255,255,255,0.4); border-radius: 16px; height: 320px; display: flex; align-items: center; justify-content: center; overflow: hidden; } .hh-photo { width: 100%; height: 100%; object-fit: cover; } .hh-photo-hint { font-size: 12px; color: rgba(255,255,255,0.75); text-align: center; padding: 16px; }',
  1080,
  1350,
  'free',
  0,
  'published',
  1,
  datetime('now'),
  datetime('now')
);
