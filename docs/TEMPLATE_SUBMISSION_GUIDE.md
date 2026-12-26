# Template Preparation & Submission Guide

## 1. Required Files
Every ready-made template package must include:
1. **Preview Image (`preview.png` / `.jpg`)**: Rendered thumbnail shown in the storefront gallery.
2. **Original Background / Asset (`background.png` / `.jpg`)**: Clean, unflattened background or base artwork.
3. **Structured Design JSON (`design.json`)**: Defines all editable elements and their permissions, validated against `DesignDocumentSchema`.

> **Important**: A flattened JPG/PNG alone is **not** editable. All customer-editable text, replaceable photos, and decorative elements must be declared in `design.json`.

## 2. Structured Design JSON Format
- `version`: Schema version (e.g., `"1.0.0"`).
- `dimensions`: `{ "width": 1080, "height": 1520 }` — must match the template's Width & Height in the Admin form.
- `background`: `{ "type": "color" | "image", "value": "#ffffff" | "<url>" }`.
- `objects`: Array of elements (`textbox`, `text`, `image`, `decorative`, `shape`), each with:
  - `id`, `type`, `left`, `top`, `width`, `height`, `angle`, `visible`
  - `permissions`: `{ editText, changeFont, changeFontSize, changeColor, move, resize, rotate, replaceImage, delete }`

## 3. Sample Package
See `docs/sample-templates/wedding-invite/` for a complete working example (`preview.png`, `background.png`, `design.json`).
