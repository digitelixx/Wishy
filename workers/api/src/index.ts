import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './config/env';
import { healthRoute } from './modules/health/health.route';
import { authRoute } from './modules/auth/auth.route';
import { dashboardRoute } from './modules/dashboard/dashboard.route';
import { categoriesRoute } from './modules/categories/categories.route';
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

const app = new Hono<{ Bindings: Env }>();

app.use('/api/*', cors());

app.route('/api', healthRoute);
app.route('/api/public', publicRoute);
app.route('/api/admin/auth', authRoute);
app.route('/api/admin/dashboard', dashboardRoute);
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
app.route('/api/storage', storageRoute);

export default app;
