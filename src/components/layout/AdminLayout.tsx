import { NavLink, Link, Outlet, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { LayoutDashboard, Stethoscope, Tag, Newspaper, Star, CreditCard, ScrollText, Bell, LogOut, Menu, X, Shield } from 'lucide-react';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import { useAuth} from '@/lib/auth-context';
import { getInitials } from '@/lib/utils';

const navItems = [
  { to: '/app/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/app/admin/medicos', icon: Stethoscope, label: 'Médicos' },
  { to: '/app/admin/especialidades', icon: Tag, label: 'Especialidades' },
  { to: '/app/admin/contenido', icon: Newspaper, label: 'Contenido' },
  { to: '/app/admin/resenas', icon: Star, label: 'Reseñas' },
  { to: '/app/admin/planes', icon: CreditCard, label: 'Planes' },
  { to: '/app/admin/auditoria', icon: ScrollText, label: 'Auditoría' },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const initials = getInitials(user.full_name);

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-[var(--color-border)] h-14 flex items-center justify-between px-4">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100">
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link to="/app/admin" className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-[var(--color-primary)]" />
          <span className="font-heading font-bold text-sm">Admin</span>
        </Link>
        <button className="p-2 rounded-lg hover:bg-gray-100 relative">
          <Bell className="h-5 w-5" />
        </button>
      </div>

      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[var(--color-border)] transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-full flex-col">
          <div className="p-6 border-b border-[var(--color-border)]">
            <Link to="/app/admin" className="flex items-center gap-2.5">
              <Shield className="h-6 w-6 text-[var(--color-primary)]" />
              <span className="font-heading text-lg font-bold">Admin<span className="text-[var(--color-primary)]">OS</span></span>
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)] hover:bg-gray-100'}`}>
                <item.icon className="h-5 w-5" />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="p-4 border-t border-[var(--color-border)]">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-600 text-xs font-bold">{initials}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.full_name}</p>
                <p className="text-xs text-[var(--color-text-muted)]">Super Admin</p>
              </div>
              <button onClick={logout} className="p-1.5 rounded-lg hover:bg-gray-100 text-[var(--color-text-muted)]" title="Cerrar sesión">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="lg:ml-64 pt-14 lg:pt-0">
        <main className="p-4 lg:p-8 min-h-screen">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
