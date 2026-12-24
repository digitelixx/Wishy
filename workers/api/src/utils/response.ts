import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { PaginationMeta } from '@greeting-platform/types';

export function ok<T>(
  c: Context,
  data: T,
  status: ContentfulStatusCode = 200,
  meta?: PaginationMeta
) {
  return c.json(
    meta ? { success: true, data, meta } : { success: true, data },
    status
  );
}

export function fail(
  c: Context,
  code: string,
  message: string,
  status: ContentfulStatusCode = 400,
  details?: unknown
) {
  return c.json(
    {
      success: false,
      error: details !== undefined ? { code, message, details } : { code, message },
    },
    status
  );
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
