import { LayoutDashboard, CalendarDays, Users, Stethoscope, DollarSign, UserCircle, Newspaper, Settings } from 'lucide-react';
import PortalLayout, { type PortalConfig } from './PortalLayout';

const doctorConfig: PortalConfig = {
  portalName: 'Médico',
  roleLabel: 'Médico',
  allowedRoles: ['doctor', 'admin'],
  navItems: [
    { to: '/app/doctor', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/app/doctor/agenda', icon: CalendarDays, label: 'Agenda' },
    { to: '/app/doctor/pacientes', icon: Users, label: 'Pacientes' },
    { to: '/app/doctor/consulta', icon: Stethoscope, label: 'Consulta' },
    { to: '/app/doctor/finanzas', icon: DollarSign, label: 'Finanzas' },
    { to: '/app/doctor/perfil', icon: UserCircle, label: 'Mi Perfil' },
    { to: '/app/doctor/contenido', icon: Newspaper, label: 'Contenido' },
    { to: '/app/doctor/configuracion', icon: Settings, label: 'Configuración' },
  ]
};

export default function DoctorLayout() {
  return <PortalLayout config={doctorConfig} />;
}
