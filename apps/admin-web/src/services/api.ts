const RAW_API_BASE = (
  (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env
    ?.VITE_API_URL ?? 'http://localhost:8787'
).replace(/\/+$/, '');

// Route dev API requests through same-origin `/admin/__api` proxy (Vite, auto-forwarded by Astro `/admin`)
// so CORS can never break admin login on any localhost port even after live Worker redeploys.
const API_BASE = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  ? '/admin/__api'
  : RAW_API_BASE;

// Persisted storage URLs always keep the full public API origin for production.
const ASSET_BASE = RAW_API_BASE;

const TOKEN_KEY = 'wishy_admin_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details?: unknown
  ) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T; meta?: { page: number; limit: number; total: number; totalPages: number } }> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const json = (await res.json().catch(() => null)) as
    | { success: true; data: T; meta?: { page: number; limit: number; total: number; totalPages: number } }
    | { success: false; error: { code: string; message: string; details?: unknown } }
    | null;

  if (!res.ok || !json || !json.success) {
    const err = json && !json.success ? json.error : null;
    throw new ApiError(
      err?.code ?? 'REQUEST_FAILED',
      err?.message ?? `Request failed with status ${res.status}`,
      res.status,
      err?.details
    );
  }

  return { data: json.data, meta: json.meta };
}

export async function uploadFile(
  file: File,
  folder: string
): Promise<{ key: string; url: string; mimeType: string; size: number }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const res = await apiRequest<{
    key: string;
    url: string;
    mimeType: string;
    size: number;
  }>('/api/storage/upload', {
    method: 'POST',
    body: formData,
  });

  return {
    ...res.data,
    url: `${ASSET_BASE}${res.data.url}`,
  };
}
