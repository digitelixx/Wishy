import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './config/env';
import { healthRoute } from './modules/health/health.route';
import { authRoute } from './modules/auth/auth.route';
import { customerAuthRoute } from './modules/auth/customer-auth.route';
import { customerDesignsRoute } from './modules/designs/customer-designs.route';
import { customerCheckoutRoute } from './modules/payments/customer-payments.route';
import { dashboardRoute } from './modules/dashboard/dashboard.route';
import { categoriesRoute } from './modules/categories/categories.route';
import { superCategoriesRoute } from './modules/super-categories/super-categories.route';
import { templatesRoute } from './modules/templates/templates.route';
import { fontsRoute } from './modules/fonts/fonts.route';
import { assetsRoute } from './modules/assets/assets.route';
import { customersRoute } from './modules/customers/customers.route';
import { ordersRoute } from './modules/orders/orders.route';
import { paymentsRoute } from './modules/payments/payments.route';
import { downloadsRoute } from './modules/downloads/downloads.route';
import { analyticsRoute } from './modules/analytics/analytics.route';
import { settingsRoute } from './modules/settings/settings.route';
import { storageRoute } from './modules/storage/storage.route';
import { publicRoute } from './modules/public/public.route';
import { auditRoute } from './modules/audit/audit.route';

const app = new Hono<{ Bindings: Env }>();

app.use('/api/*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

app.use('/api/*', async (c, next) => {
  const allowed = (
    c.env.ALLOWED_ORIGINS ??
    'http://localhost:4321,http://localhost:5173,https://wishy-customer.pages.dev,https://wishy-admin.pages.dev'
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const middleware = cors({
    origin: (origin) => {
      if (
        c.env.ENVIRONMENT === 'development' &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return origin;
      }
      return allowed.includes(origin) ? origin : '';
    },
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  });
  return middleware(c, next);
});

app.route('/api', healthRoute);
app.route('/api/public', publicRoute);
app.route('/api/auth', customerAuthRoute);
app.route('/api/designs', customerDesignsRoute);
app.route('/api/checkout', customerCheckoutRoute);
app.route('/api/admin/auth', authRoute);
app.route('/api/admin/dashboard', dashboardRoute);
app.route('/api/admin/super-categories', superCategoriesRoute);
app.route('/api/admin/categories', categoriesRoute);
app.route('/api/admin/templates', templatesRoute);
app.route('/api/admin/fonts', fontsRoute);
app.route('/api/admin/assets', assetsRoute);
app.route('/api/admin/customers', customersRoute);
app.route('/api/admin/orders', ordersRoute);
app.route('/api/admin/payments', paymentsRoute);
app.route('/api/admin/downloads', downloadsRoute);
app.route('/api/admin/analytics', analyticsRoute);
app.route('/api/admin/settings', settingsRoute);
app.route('/api/admin/audit-logs', auditRoute);
app.route('/api/storage', storageRoute);

export default app;
