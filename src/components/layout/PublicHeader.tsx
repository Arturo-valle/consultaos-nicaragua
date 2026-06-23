import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Search, Stethoscope, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PublicHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const links = [
    { to: '/', label: 'Inicio' },
    { to: '/medicos', label: 'Directorio' },
    { to: '/especialidades', label: 'Especialidades' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-lg shadow-sm' : 'bg-transparent'}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)]">
              <Stethoscope className="h-5 w-5 text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-[var(--color-text)]">
              Consulta<span className="text-[var(--color-primary)]">OS</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <Link key={l.to} to={l.to} className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)] ${location.pathname === l.to ? 'text-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'text-[var(--color-text-secondary)]'}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-[var(--color-text-secondary)]">Iniciar Sesión</Button>
            </Link>
            <Link to="/registro?role=doctor">
              <Button size="sm" className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl">Soy Médico</Button>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button className="md:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[var(--color-border)] shadow-lg">
          <div className="px-4 py-4 space-y-1">
            {links.map(l => (
              <Link key={l.to} to={l.to} className="block rounded-lg px-4 py-3 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-primary)]/10">
                {l.label}
              </Link>
            ))}
            <hr className="my-3 border-[var(--color-border)]" />
            <Link to="/login" className="block rounded-lg px-4 py-3 text-sm font-medium text-[var(--color-text-secondary)]">Iniciar Sesión</Link>
            <Link to="/registro?role=doctor" className="block rounded-xl bg-[var(--color-primary)] px-4 py-3 text-center text-sm font-medium text-white">Soy Médico</Link>
          </div>
        </div>
      )}
    </header>
  );
}
