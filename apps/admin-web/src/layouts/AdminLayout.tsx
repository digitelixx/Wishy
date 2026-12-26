import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  ChevronRight,
  CreditCard,
  Download,
  FolderTree,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Palette,
  Search,
  Settings,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../stores/auth';

export type AdminNavKey =
  | 'dashboard'
  | 'categories'
  | 'templates'
  | 'assets'
  | 'customers'
  | 'orders'
  | 'payments'
  | 'downloads'
  | 'analytics'
  | 'settings';

const NAV_ITEMS: Array<{
  key: AdminNavKey;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'categories', label: 'Categories', icon: FolderTree },
    { key: 'templates', label: 'Templates', icon: LayoutTemplate },
    { key: 'assets', label: 'Fonts & Assets', icon: Palette },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'orders', label: 'Orders', icon: ShoppingBag },
    { key: 'payments', label: 'Payments', icon: CreditCard },
    { key: 'downloads', label: 'Downloads', icon: Download },
    { key: 'analytics', label: 'Analytics', icon: BarChart3 },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

interface AdminLayoutProps {
  activePage: AdminNavKey;
  onNavigate: (page: AdminNavKey) => void;
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  children: ReactNode;
}

export function AdminLayout({
  activePage,
  onNavigate,
  globalSearch,
  onGlobalSearchChange,
  children,
}: AdminLayoutProps) {
  const { admin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem = NAV_ITEMS.find((i) => i.key === activePage);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">
            W
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">Wishy Admin</div>
            <div className="text-[11px] text-slate-500">Platform Console</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.key === activePage;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onNavigate(item.key);
                setMobileOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-3 border-t border-slate-200 p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
          {(admin?.name ?? 'PA').slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-slate-900">
            {admin?.name ?? 'Admin'}
          </div>
          <div className="truncate text-[11px] text-slate-500">
            {admin?.email ?? ''}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Admin</span>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-medium text-slate-700">
                  {currentItem?.label}
                </span>
              </div>
              <h1 className="text-lg font-semibold text-slate-900">
                {currentItem?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                placeholder="Search..."
                className="w-60 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              title="Notifications"
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            >
              <Bell className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
