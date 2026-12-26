INSERT OR REPLACE INTO templates (
  id, title, slug, description, category_id, design_json, width, height, tier, price_cents, status, current_version, created_at, updated_at
) VALUES (
  7,
  'Hajj 2026 Tours Poster',
  'hajj-2026-tours-poster',
  'Customizable Hajj 2026 group poster.',
  1,
  '{"version":"1.0.0","dimensions":{"width":1080,"height":1520},"background":{"type":"color","value":"#064e3b"},"objects":[{"id":"heading","type":"textbox","text":"HAJJ 2026","left":140,"top":80,"width":800,"height":100,"angle":0,"visible":true,"fontFamily":"Playfair Display","fontSize":80,"fontWeight":"700","fill":"#facc15","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}},{"id":"company","type":"textbox","text":"AL KABEER TOURS & TRAVELS","left":140,"top":185,"width":800,"height":50,"angle":0,"visible":true,"fontFamily":"Inter","fontSize":34,"fontWeight":"700","fill":"#ffffff","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}},{"id":"location","type":"textbox","text":"KOLKATA AIRPORT","left":140,"top":245,"width":800,"height":45,"angle":0,"visible":true,"fontFamily":"Inter","fontSize":28,"fontWeight":"400","fill":"#fde68a","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}},{"id":"photo-1","type":"image","src":"/placeholder.png","left":140,"top":330,"width":800,"height":950,"angle":0,"visible":true,"permissions":{"editText":false,"changeFont":false,"changeFontSize":false,"changeColor":false,"move":true,"resize":true,"rotate":true,"replaceImage":true,"delete":false}},{"id":"footer","type":"textbox","text":"AL KABEER TOURS & TRAVELS","left":140,"top":1350,"width":800,"height":50,"angle":0,"visible":true,"fontFamily":"Inter","fontSize":28,"fontWeight":"700","fill":"#fde68a","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}}]}',
  1080,
  1520,
  'free',
  0,
  'published',
  1,
  datetime('now'),
  datetime('now')
);
