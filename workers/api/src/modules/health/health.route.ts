import { Hono } from 'hono';
import type { HealthCheckResponse } from '@greeting-platform/types';
import type { Env } from '../../config/env';
import { verifyDatabaseConnection } from '../../repositories/health.repository';
import { createStorageService } from '../../services/storage';

export const healthRoute = new Hono<{ Bindings: Env }>();

healthRoute.get('/health', async (c) => {
  const dbConnected = await verifyDatabaseConnection(c.env.DB);
  const storage = createStorageService(c.env.ASSETS_BUCKET);

  const payload: HealthCheckResponse = {
    status: dbConnected ? 'ok' : 'error',
    service: 'greeting-platform-api',
    timestamp: new Date().toISOString(),
    database: {
      connected: dbConnected,
    },
    storage: {
      mode: storage.mode,
    },
  };

  return c.json(payload, dbConnected ? 200 : 503);
});
