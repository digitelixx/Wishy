import { Hono } from 'hono';
import type { Env } from '../../config/env';
import { requireAdminAuth, type AuthVariables } from '../../middleware/auth';
import {
  createStorageService,
  generateStorageKey,
  sanitizeSvg,
  validateMagicBytes,
  validateUploadFile,
} from '../../services/storage';
import { fail, ok } from '../../utils/response';

export const storageRoute = new Hono<{
  Bindings: Env;
  Variables: AuthVariables;
}>();

storageRoute.post('/upload', requireAdminAuth, async (c) => {
  const formData = await c.req.formData().catch(() => null);
  if (!formData) {
    return fail(c, 'INVALID_REQUEST', 'Expected multipart/form-data', 400);
  }

  const file = formData.get('file');
  const folder = String(formData.get('folder') ?? 'uploads');

  if (!(file instanceof File)) {
    return fail(c, 'VALIDATION_ERROR', 'File field is required', 400);
  }

  const validation = validateUploadFile(file.name, file.size);
  if (!validation.valid) {
    return fail(c, 'INVALID_FILE', validation.error, 400);
  }

  const key = generateStorageKey(folder, validation.ext);
  const storage = createStorageService(c.env.ASSETS_BUCKET);
  let buffer = await file.arrayBuffer();

  if (!validateMagicBytes(validation.ext, buffer)) {
    return fail(c, 'INVALID_FILE', 'File content does not match its extension', 400);
  }
  if (validation.ext === 'svg') {
    buffer = sanitizeSvg(buffer);
  }

  await storage.put({
    key,
    body: buffer,
    contentType: validation.mimeType,
  });

  return ok(
    c,
    {
      key,
      url: `/api/storage/public/${key}`,
      mimeType: validation.mimeType,
      size: file.size,
    },
    201
  );
});

storageRoute.get('/public/*', async (c) => {
  const key = c.req.path.replace(/^\/api\/storage\/public\//, '');
  if (!key || key.includes('..')) {
    return fail(c, 'INVALID_KEY', 'Invalid storage key', 400);
  }

  const storage = createStorageService(c.env.ASSETS_BUCKET);
  const item = await storage.get(key);
  if (!item) {
    return fail(c, 'NOT_FOUND', 'File not found', 404);
  }

  return new Response(item.body, {
    headers: {
      'Content-Type': item.contentType,
      'Cache-Control': 'public, max-age=3600',
    },
  });
});
