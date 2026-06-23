import { NavLink, Link, Outlet, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { LayoutDashboard, CalendarDays, Users, Stethoscope, FileText, DollarSign, UserCircle, Newspaper, Settings, Bell, LogOut, Menu, X } from 'lucide-react';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import { useAuth} from '@/lib/auth-context';
import { getInitials } from '@/lib/utils';

const navItems = [
  { to: '/app/doctor', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/app/doctor/agenda', icon: CalendarDays, label: 'Agenda' },
  { to: '/app/doctor/pacientes', icon: Users, label: 'Pacientes' },
  { to: '/app/doctor/consulta', icon: Stethoscope, label: 'Consulta' },
  { to: '/app/doctor/finanzas', icon: DollarSign, label: 'Finanzas' },
  { to: '/app/doctor/perfil', icon: UserCircle, label: 'Mi Perfil' },
  { to: '/app/doctor/contenido', icon: Newspaper, label: 'Contenido' },
  { to: '/app/doctor/configuracion', icon: Settings, label: 'Configuración' },
];

export default function DoctorLayout() {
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
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-[var(--color-border)] h-14 flex items-center justify-between px-4">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100">
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link to="/app/doctor" className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-[var(--color-primary)]" />
          <span className="font-heading font-bold text-sm">ConsultaOS</span>
        </Link>
        <button className="p-2 rounded-lg hover:bg-gray-100 relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[var(--color-border)] transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-full flex-col">
          <div className="p-6 border-b border-[var(--color-border)]">
            <Link to="/app/doctor" className="flex items-center gap-2.5">
              <Stethoscope className="h-6 w-6 text-[var(--color-primary)]" />
              <span className="font-heading text-lg font-bold">Consulta<span className="text-[var(--color-primary)]">OS</span></span>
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
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold">{initials}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.full_name}</p>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <p className="text-xs text-[var(--color-text-muted)]">Médico</p>
                </div>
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
