INSERT OR REPLACE INTO templates (
  id, title, slug, description, category_id, design_json, width, height, tier, price_cents, status, current_version, created_at, updated_at
) VALUES (
  8,
  'Digitelixx Brand Banner',
  'digitelixx-brand-banner',
  'Editable brand hero banner with replaceable portrait photo and customizable text.',
  1,
  '{"version":"1.0.0","dimensions":{"width":1200,"height":680},"background":{"type":"color","value":"#f8fafc"},"objects":[{"id":"tagline","type":"textbox","text":"Tailored strategies for your brand","left":70,"top":140,"width":460,"height":40,"angle":0,"visible":true,"fontFamily":"Inter","fontSize":20,"fontWeight":"600","fill":"#ea580c","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}},{"id":"heading-1","type":"textbox","text":"Grow your brand\nOnly with the best","left":70,"top":195,"width":540,"height":150,"angle":0,"visible":true,"fontFamily":"Inter","fontSize":56,"fontWeight":"800","fill":"#1e3a5f","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}},{"id":"subtitle","type":"textbox","text":"We turn your vision into impactful digital campaigns and robust software solutions. No long contracts. No bloated builds. Real results.","left":70,"top":365,"width":500,"height":110,"angle":0,"visible":true,"fontFamily":"Inter","fontSize":20,"fontWeight":"400","fill":"#475569","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}},{"id":"cta-bg","type":"shape","shape":"rect","left":70,"top":500,"width":190,"height":48,"angle":0,"visible":true,"fill":"#1e3a5f","permissions":{"editText":false,"changeFont":false,"changeFontSize":false,"changeColor":true,"move":true,"resize":true,"rotate":false,"replaceImage":false,"delete":false}},{"id":"cta-text","type":"textbox","text":"Get Started","left":95,"top":512,"width":140,"height":30,"angle":0,"visible":true,"fontFamily":"Inter","fontSize":18,"fontWeight":"600","fill":"#ffffff","permissions":{"editText":true,"changeFont":true,"changeFontSize":true,"changeColor":true,"move":true,"resize":false,"rotate":false,"replaceImage":false,"delete":false}},{"id":"hero-photo","type":"image","src":"/placeholder.png","left":640,"top":60,"width":500,"height":560,"angle":0,"visible":true,"permissions":{"editText":false,"changeFont":false,"changeFontSize":false,"changeColor":false,"move":true,"resize":true,"rotate":true,"replaceImage":true,"delete":false}}]}',
  1200,
  680,
  'free',
  0,
  'published',
  1,
  datetime('now'),
  datetime('now')
);
