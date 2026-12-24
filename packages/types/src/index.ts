export interface HealthCheckResponse {
  status: 'ok' | 'error';
  service: string;
  timestamp: string;
  database: {
    connected: boolean;
  };
  storage: {
    mode: 'local' | 'r2';
  };
}

export type TemplateTier = 'free' | 'premium';
export type PublishStatus = 'draft' | 'published' | 'archived';
export type CustomerStatus = 'active' | 'blocked';
export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'failed';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded';
export type DownloadStatus = 'pending' | 'completed' | 'failed';
export type MediaAssetType = 'sticker' | 'illustration' | 'background' | 'decorative';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  createdAt: string;
}
