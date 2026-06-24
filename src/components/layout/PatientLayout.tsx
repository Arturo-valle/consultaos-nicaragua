import { LayoutDashboard, CalendarDays, FileInput, FolderOpen, Users } from 'lucide-react';
import PortalLayout, { type PortalConfig } from './PortalLayout';

const patientConfig: PortalConfig = {
  portalName: 'Paciente',
  roleLabel: 'Paciente',
  allowedRoles: ['patient', 'doctor', 'admin'],
  navItems: [
    { to: '/app/paciente', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/app/paciente/citas', icon: CalendarDays, label: 'Mis Citas' },
    { to: '/app/paciente/pre-registro', icon: FileInput, label: 'Pre-registro' },
    { to: '/app/paciente/documentos', icon: FolderOpen, label: 'Documentos' },
    { to: '/app/paciente/familiares', icon: Users, label: 'Familiares' },
  ]
};

export default function PatientLayout() {
  return <PortalLayout config={patientConfig} />;
}
