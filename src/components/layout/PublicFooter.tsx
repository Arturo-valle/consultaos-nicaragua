import { Link } from 'react-router-dom';
import { Stethoscope, Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react';

export default function PublicFooter() {
  const columns = [
    {
      title: 'Plataforma',
      links: [
        { label: 'Cómo funciona', to: '/#como-funciona' },
        { label: 'Para médicos', to: '/registro?role=doctor' },
        { label: 'Para pacientes', to: '/medicos' },
        { label: 'Especialidades', to: '/especialidades' },
      ],
    },
    {
      title: 'Pacientes',
      links: [
        { label: 'Buscar médico', to: '/medicos' },
        { label: 'Especialidades', to: '/especialidades' },
        { label: 'Preguntas frecuentes', to: '/faq' },
        { label: 'Blog', to: '/articulos' },
      ],
    },
    {
      title: 'Médicos',
      links: [
        { label: 'Unirme como médico', to: '/registro?role=doctor' },
        { label: 'Beneficios', to: '/#como-funciona' },
        { label: 'Iniciar sesión', to: '/login' },
        { label: 'Contacto', to: '/contacto' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Términos de uso', to: '/terminos' },
        { label: 'Privacidad', to: '/privacidad' },
        { label: 'Contacto', to: '/contacto' },
      ],
    },
  ];

  return (
    <footer className="bg-[var(--color-text)] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)]">
                <Stethoscope className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading text-xl font-bold">
                Consulta<span className="text-[var(--color-primary-light)]">OS</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Plataforma médica digital para Nicaragua. Encontrá médicos verificados y agendá tu cita.
            </p>
            <div className="mt-4 flex gap-3">
              <a href="https://facebook.com/consultaos" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <Globe className="h-4 w-4" />
              </a>
              <a href="https://instagram.com/consultaos" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <ExternalLink className="h-4 w-4" />
              </a>
              <a href="https://wa.me/50588001234" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <Phone className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {columns.map(col => (
            <div key={col.title}>
              <h4 className="font-heading text-sm font-semibold mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-gray-400 hover:text-white transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-white/10 pt-8">
          <p className="text-sm text-gray-500">© 2026 ConsultaOS Nicaragua. Todos los derechos reservados.</p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Managua, Nicaragua</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> info@consultaos.ni</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
