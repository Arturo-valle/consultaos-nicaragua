import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Star, Shield, Clock, CreditCard, Users, CalendarCheck, ArrowRight, CheckCircle2, Stethoscope, Baby, Heart, HeartPulse, Sparkles, Eye, Brain, Smile, ChevronRight, BadgeCheck, Zap, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { specialties as fallbackSpecialties, doctors as fallbackDoctors, reviews as fallbackReviews } from '@/data/mock-doctors';
import { useApi } from '@/lib/hooks';
import { api } from '@/lib/api';
import type { Specialty, Doctor } from '@/data/types';
import { formatCurrency, getInitials } from '@/lib/utils';

const iconMap: Record<string, React.ElementType> = {
  Stethoscope, Baby, Heart, HeartPulse, Sparkles, Eye, Brain, Smile,
  Bone: () => <span>🦴</span>, Droplets: () => <span>💧</span>, Apple: () => <span>🍎</span>, Pill: () => <span>💊</span>,
};

export default function LandingPage() {
  const { data: apiSpecialties } = useApi<Specialty[]>(() => api.getSpecialties(), []);
  const { data: apiDoctors } = useApi<Doctor[]>(() => api.getDoctors(), []);
  const specialties = apiSpecialties && apiSpecialties.length > 0 ? apiSpecialties : fallbackSpecialties;
  const doctors = apiDoctors && apiDoctors.length > 0 ? apiDoctors : fallbackDoctors;
  const reviews = fallbackReviews;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSpecialty, setSearchSpecialty] = useState('');

  const verifiedDoctors = doctors.filter(d => d.verificationStatus === 'verified').slice(0, 4);

  return (
    <div className="overflow-hidden">
      {/* ═══════════ HERO ═══════════ */}
      <section className="relative min-h-[92vh] flex items-center bg-gradient-to-br from-[var(--color-primary)]/5 via-white to-[var(--color-primary)]/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--color-primary)_0%,_transparent_60%)] opacity-5" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 pt-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-6 bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-0 px-4 py-1.5 text-xs font-semibold">
                <Shield className="h-3.5 w-3.5 mr-1.5" /> Médicos Verificados en Nicaragua
              </Badge>
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-[var(--color-text)]">
                Encontrá tu médico ideal,{' '}
                <span className="text-[var(--color-primary)]">agendá en minutos</span>
              </h1>
              <p className="mt-6 text-lg text-[var(--color-text-secondary)] leading-relaxed max-w-xl">
                Buscá por especialidad, ciudad o disponibilidad. Compará precios, leé reseñas y reservá tu cita — todo desde tu celular.
              </p>

              {/* Search Bar */}
              <div className="mt-8 rounded-2xl bg-white p-2 shadow-lg border border-[var(--color-border)]">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
                    <Input
                      placeholder="Especialidad, médico o síntoma..."
                      className="pl-10 border-0 h-12 text-sm bg-transparent focus-visible:ring-0"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="relative flex-1 sm:max-w-[200px]">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
                    <Input placeholder="Ciudad" className="pl-10 border-0 h-12 text-sm bg-transparent focus-visible:ring-0" defaultValue="Managua" />
                  </div>
                  <Link to={`/medicos?q=${searchQuery}`}>
                    <Button className="h-12 px-8 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl w-full sm:w-auto">
                      Buscar
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Trust badges */}
              <div className="mt-6 flex flex-wrap gap-6 text-sm text-[var(--color-text-secondary)]">
                <span className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-[var(--color-primary)]" /> {doctors.length}+ médicos verificados</span>
                <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-500 fill-amber-500" /> 4.8 calificación promedio</span>
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-[var(--color-primary)]" /> Agenda 24/7</span>
              </div>
            </div>

            {/* Hero visual — doctor cards floating */}
            <div className="hidden lg:block relative">
              <div className="relative h-[500px]">
                {/* Floating card 1 */}
                <div className="absolute top-0 right-0 w-72 rounded-2xl bg-white p-5 shadow-xl border border-[var(--color-border)] animate-pulse" style={{ animationDuration: '3s' }}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold">MG</div>
                    <div>
                      <p className="font-heading font-semibold text-sm">Dra. María García</p>
                      <p className="text-xs text-[var(--color-text-muted)]">Pediatría</p>
                    </div>
                    <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-0 text-[10px]">
                      <Shield className="h-3 w-3 mr-0.5" /> Verificada
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />)}
                    <span className="text-xs text-[var(--color-text-muted)] ml-1">4.9 (127)</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-lg font-bold text-[var(--color-primary)]">C$600</span>
                    <Button size="sm" className="bg-[var(--color-primary)] text-white rounded-xl text-xs h-8">Agendar</Button>
                  </div>
                </div>
                {/* Floating card 2 */}
                <div className="absolute top-32 left-0 w-64 rounded-2xl bg-white p-4 shadow-lg border border-[var(--color-border)]">
                  <div className="flex items-center gap-2 text-sm">
                    <CalendarCheck className="h-5 w-5 text-[var(--color-primary)]" />
                    <span className="font-medium">Cita confirmada</span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--color-text-secondary)]">Hoy 10:00 AM — Dr. Carlos Martínez</p>
                  <p className="text-xs text-[var(--color-text-muted)]">Cardiología — Centro Médico Vivian Pellas</p>
                </div>
                {/* Floating card 3 */}
                <div className="absolute bottom-20 right-8 w-56 rounded-2xl bg-[var(--color-primary)] p-4 text-white shadow-xl">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    <span className="font-heading font-semibold text-sm">Pre-registro</span>
                  </div>
                  <p className="mt-2 text-xs opacity-80">Completá tus datos antes de llegar a consulta</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ SPECIALTIES ═══════════ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[var(--color-text)]">Especialidades médicas</h2>
            <p className="mt-4 text-[var(--color-text-secondary)] max-w-2xl mx-auto">Encontrá el especialista que necesitás entre nuestras {specialties.length} especialidades disponibles</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {specialties.slice(0, 12).map(s => (
              <Link key={s.id} to={`/especialidades/${s.slug}`} className="group flex flex-col items-center gap-3 rounded-2xl bg-[var(--color-background)] p-5 transition-all hover:bg-[var(--color-primary)]/10 hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-white transition-colors">
                  <Stethoscope className="h-6 w-6" />
                </div>
                <span className="text-sm font-medium text-center text-[var(--color-text)]">{s.name}</span>
                <span className="text-xs text-[var(--color-text-muted)]">{s.doctorCount} médicos</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section id="como-funciona" className="py-20 bg-[var(--color-background)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-0">Simple y rápido</Badge>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">¿Cómo funciona?</h2>
            <p className="mt-4 text-[var(--color-text-secondary)]">Agendá tu cita en 3 simples pasos</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: Search, title: 'Buscá tu médico', desc: 'Filtrá por especialidad, ciudad, precio o disponibilidad. Todos nuestros médicos están verificados.' },
              { step: '02', icon: CalendarCheck, title: 'Agendá tu cita', desc: 'Seleccioná el horario que te funcione, completá el pre-registro y confirmá — todo desde tu celular.' },
              { step: '03', icon: Stethoscope, title: 'Asistí a consulta', desc: 'Llegá a tu cita con todo listo. Tu médico ya tiene tu información y motivos de consulta.' },
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="rounded-2xl bg-white p-8 shadow-sm border border-[var(--color-border)] hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary)]/10">
                      <item.icon className="h-7 w-7 text-[var(--color-primary)]" />
                    </div>
                    <span className="font-heading text-5xl font-bold text-[var(--color-primary)]/10">{item.step}</span>
                  </div>
                  <h3 className="font-heading text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
                {i < 2 && <div className="hidden md:block absolute top-1/2 -right-4 text-[var(--color-text-muted)]"><ChevronRight className="h-6 w-6" /></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ FEATURED DOCTORS ═══════════ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <Badge className="mb-4 bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-0">Destacados</Badge>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold">Médicos verificados</h2>
              <p className="mt-3 text-[var(--color-text-secondary)]">Profesionales de confianza con credenciales validadas</p>
            </div>
            <Link to="/medicos" className="hidden sm:flex items-center gap-1 text-sm font-medium text-[var(--color-primary)] hover:underline">
              Ver directorio <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {verifiedDoctors.map(doc => (
              <Link key={doc.id} to={`/medicos/${doc.publicSlug}`} className="group">
                <Card className="overflow-hidden border-[var(--color-border)] hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="h-3 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)]" />
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary)]/20 to-[var(--color-primary)]/5 text-[var(--color-primary)] font-bold text-lg shrink-0">
                        {getInitials(doc.displayName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-heading font-semibold text-sm truncate group-hover:text-[var(--color-primary)] transition-colors">{doc.displayName}</h3>
                        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{doc.specialties[0]}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Shield className="h-3 w-3 text-[var(--color-primary)]" />
                          <span className="text-[10px] text-[var(--color-primary)] font-medium">Verificado</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i <= Math.round(doc.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                      ))}
                      <span className="text-xs text-[var(--color-text-muted)] ml-1">{doc.rating} ({doc.reviewCount})</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{doc.locations[0]?.city}</span>
                      <span>{doc.yearsExperience} años exp.</span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
                      <span className="font-heading text-lg font-bold text-[var(--color-primary)]">Desde {formatCurrency(doc.defaultConsultationPrice)}</span>
                      <Button size="sm" variant="ghost" className="text-[var(--color-primary)] text-xs h-8 px-3">Ver perfil →</Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link to="/medicos">
              <Button variant="outline" className="rounded-xl">Ver todos los médicos <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════ BENEFITS — Two columns ═══════════ */}
      <section className="py-20 bg-[var(--color-background)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">Beneficios para todos</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {/* For Patients */}
            <div className="rounded-2xl bg-white p-8 border border-[var(--color-border)]">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="font-heading text-xl font-semibold">Para Pacientes</h3>
              </div>
              <div className="space-y-4">
                {[
                  'Médicos verificados con credenciales reales',
                  'Compará precios y disponibilidad antes de agendar',
                  'Completá pre-registro desde tu celular',
                  'Historial de citas y documentos en un solo lugar',
                  'Agendá para vos o tu familia',
                ].map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[var(--color-primary)] shrink-0 mt-0.5" />
                    <span className="text-sm text-[var(--color-text-secondary)]">{b}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* For Doctors */}
            <div className="rounded-2xl bg-white p-8 border border-[var(--color-border)]">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]/10">
                  <Stethoscope className="h-5 w-5 text-[var(--color-primary)]" />
                </div>
                <h3 className="font-heading text-xl font-semibold">Para Médicos</h3>
              </div>
              <div className="space-y-4">
                {[
                  'Perfil público profesional con tus credenciales',
                  'Agenda digital sin traslapes ni WhatsApp desordenado',
                  'Expediente clínico simple e imprimible',
                  'Dashboard financiero — sabé cuánto ganás cada día',
                  'Dictado de notas por audio con IA',
                ].map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[var(--color-primary)] shrink-0 mt-0.5" />
                    <span className="text-sm text-[var(--color-text-secondary)]">{b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-amber-100 text-amber-700 border-0">Testimonios</Badge>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">Lo que dicen nuestros pacientes</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {reviews.filter(r => r.status === 'published').slice(0, 3).map(review => (
              <Card key={review.id} className="border-[var(--color-border)]">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className={`h-4 w-4 ${i <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mb-4">"{review.comment}"</p>
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold">
                      {getInitials(review.patientName || '')}
                    </div>
                    <span className="text-sm font-medium">{review.patientName}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ CTA FINAL ═══════════ */}
      <section className="py-20 bg-[var(--color-primary)]">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
            ¿Sos médico? Uní tu consulta a ConsultaOS
          </h2>
          <p className="mt-4 text-lg text-white/80 max-w-2xl mx-auto">
            Organizá tu consulta, recibí pacientes nuevos y sabé cuánto ganás cada día. Tu perfil trabaja por vos incluso cuando no estás respondiendo mensajes.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/app/doctor">
              <Button size="lg" className="bg-white text-[var(--color-primary)] hover:bg-gray-100 rounded-xl px-8">
                Quiero unirme <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/medicos">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl px-8">
                Buscar médico
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
