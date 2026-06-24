import { LayoutDashboard, Stethoscope, Tag, Newspaper, Star, CreditCard, ScrollText } from 'lucide-react';
import PortalLayout, { type PortalConfig } from './PortalLayout';

const adminConfig: PortalConfig = {
  portalName: 'Admin',
  roleLabel: 'Administrador',
  allowedRoles: ['admin', 'super_admin'],
  navItems: [
    { to: '/app/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/app/admin/medicos', icon: Stethoscope, label: 'Médicos' },
    { to: '/app/admin/especialidades', icon: Tag, label: 'Especialidades' },
    { to: '/app/admin/contenido', icon: Newspaper, label: 'Contenido' },
    { to: '/app/admin/resenas', icon: Star, label: 'Reseñas' },
    { to: '/app/admin/planes', icon: CreditCard, label: 'Planes' },
    { to: '/app/admin/auditoria', icon: ScrollText, label: 'Auditoría' },
  ]
};

export default function AdminLayout() {
  return <PortalLayout config={adminConfig} />;
}
