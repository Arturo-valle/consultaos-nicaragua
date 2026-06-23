import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeLabels: Record<string, string> = {
  'app': 'Portal',
  'paciente': 'Paciente',
  'doctor': 'Doctor',
  'admin': 'Admin',
  'citas': 'Mis Citas',
  'pre-registro': 'Pre-registro',
  'documentos': 'Documentos',
  'familiares': 'Familiares',
  'agenda': 'Agenda',
  'pacientes': 'Pacientes',
  'consulta': 'Consulta',
  'finanzas': 'Finanzas',
  'perfil': 'Mi Perfil',
  'contenido': 'Contenido',
  'configuracion': 'Configuración',
  'medicos': 'Médicos',
  'especialidades': 'Especialidades',
  'resenas': 'Reseñas',
  'planes': 'Planes',
  'auditoria': 'Auditoría',
};

export default function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length < 2) return null;

  const crumbs = segments.map((seg, i) => ({
    label: routeLabels[seg] || seg,
    path: '/' + segments.slice(0, i + 1).join('/'),
    isLast: i === segments.length - 1,
  }));

  return (
    <nav className="flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] mb-4">
      <Link to="/" className="hover:text-[var(--color-primary)] transition-colors">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {crumbs.map((crumb) => (
        <span key={crumb.path} className="flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3" />
          {crumb.isLast ? (
            <span className="text-[var(--color-text)] font-medium">{crumb.label}</span>
          ) : (
            <Link to={crumb.path} className="hover:text-[var(--color-primary)] transition-colors">
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
