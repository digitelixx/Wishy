import { useState } from 'react';
import { AdminLayout, type AdminNavKey } from './layouts/AdminLayout';
import { AuthProvider, useAuth } from './stores/auth';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { AssetsPage } from './pages/AssetsPage';
import { CustomersPage } from './pages/CustomersPage';
import { OrdersPage } from './pages/OrdersPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

function AdminShell() {
  const { admin, loading } = useAuth();
  const [activePage, setActivePage] = useState<AdminNavKey>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading Admin Console...
      </div>
    );
  }

  if (!admin) {
    return <LoginPage />;
  }

  return (
    <AdminLayout
      activePage={activePage}
      onNavigate={(page) => {
        setActivePage(page);
        setGlobalSearch('');
      }}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      {activePage === 'dashboard' && <DashboardPage />}
      {activePage === 'categories' && (
        <CategoriesPage globalSearch={globalSearch} />
      )}
      {activePage === 'templates' && (
        <TemplatesPage globalSearch={globalSearch} />
      )}
      {activePage === 'assets' && <AssetsPage globalSearch={globalSearch} />}
      {activePage === 'customers' && (
        <CustomersPage globalSearch={globalSearch} />
      )}
      {activePage === 'orders' && <OrdersPage globalSearch={globalSearch} />}
      {activePage === 'payments' && (
        <PaymentsPage globalSearch={globalSearch} />
      )}
      {activePage === 'downloads' && (
        <DownloadsPage globalSearch={globalSearch} />
      )}
      {activePage === 'analytics' && <AnalyticsPage />}
      {activePage === 'settings' && <SettingsPage />}
    </AdminLayout>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AdminShell />
    </AuthProvider>
  );
}

export default App;
