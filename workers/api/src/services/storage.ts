export interface StorageObject {
  key: string;
  body: ArrayBuffer | ReadableStream | string;
  contentType?: string;
}

export interface StorageService {
  readonly mode: 'local' | 'r2';
  put(object: StorageObject): Promise<void>;
  get(key: string): Promise<{ body: ArrayBuffer; contentType: string } | null>;
  delete(key: string): Promise<void>;
}

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_EXTENSIONS: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  woff: 'font/woff',
  ttf: 'font/ttf',
  otf: 'font/otf',
  json: 'application/json',
  pdf: 'application/pdf',
};

export function validateUploadFile(
  filename: string,
  sizeBytes: number
): { valid: true; ext: string; mimeType: string } | { valid: false; error: string } {
  if (sizeBytes <= 0) {
    return { valid: false, error: 'File cannot be empty' };
  }
  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: 'File exceeds maximum size of 15 MB' };
  }
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const mimeType = ALLOWED_EXTENSIONS[ext];
  if (!mimeType) {
    return {
      valid: false,
      error: `Unsupported file extension ".${ext}". Allowed: ${Object.keys(ALLOWED_EXTENSIONS).join(', ')}`,
    };
  }
  return { valid: true, ext, mimeType };
}

export function generateStorageKey(folder: string, ext: string): string {
  const cleanFolder = folder.replace(/[^a-z0-9/_-]/gi, '').replace(/^\/+|\/+$/g, '');
  const uniqueId = crypto.randomUUID();
  return `${cleanFolder}/${uniqueId}.${ext}`;
}

class LocalMemoryStorageService implements StorageService {
  readonly mode = 'local' as const;
  private store = new Map<string, { body: ArrayBuffer; contentType: string }>();

  async put(object: StorageObject): Promise<void> {
    let buffer: ArrayBuffer;
    if (typeof object.body === 'string') {
      buffer = new TextEncoder().encode(object.body).buffer as ArrayBuffer;
    } else if (object.body instanceof ArrayBuffer) {
      buffer = object.body;
    } else {
      const response = new Response(object.body);
      buffer = await response.arrayBuffer();
    }
    this.store.set(object.key, {
      body: buffer,
      contentType: object.contentType ?? 'application/octet-stream',
    });
  }

  async get(key: string): Promise<{ body: ArrayBuffer; contentType: string } | null> {
    return this.store.get(key) ?? null;
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }
}

class R2StorageService implements StorageService {
  readonly mode = 'r2' as const;
  constructor(private readonly bucket: R2Bucket) {}

  async put(object: StorageObject): Promise<void> {
    await this.bucket.put(object.key, object.body, {
      httpMetadata: object.contentType
        ? { contentType: object.contentType }
        : undefined,
    });
  }

  async get(key: string): Promise<{ body: ArrayBuffer; contentType: string } | null> {
    const item = await this.bucket.get(key);
    if (!item) return null;
    return {
      body: await item.arrayBuffer(),
      contentType: item.httpMetadata?.contentType ?? 'application/octet-stream',
    };
  }

  async delete(key: string): Promise<void> {
    await this.bucket.delete(key);
  }
}

const localStorageSingleton = new LocalMemoryStorageService();

export function createStorageService(bucket?: R2Bucket): StorageService {
  if (bucket) {
    return new R2StorageService(bucket);
  }
  return localStorageSingleton;
}
