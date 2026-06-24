import { useParams, Link } from 'react-router-dom';
import { Star, Shield, MapPin, Clock, Phone, Globe, Calendar, BadgeCheck, ArrowRight, Heart, Share2, MessageCircle, FileText, ChevronRight, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { doctors as fallbackDoctors, reviews as fallbackReviews, articles as fallbackArticles } from '@/data/mock-doctors';
import { useApi } from '@/lib/hooks';
import { api } from '@/lib/api';
import type { Doctor as DoctorType } from '@/data/types';
import { formatCurrency, getInitials, formatDate } from '@/lib/utils';

export default function DoctorProfilePage() {
  const { slug } = useParams();
  const { data: apiDoctor, loading, error } = useApi<DoctorType>(() => api.getDoctor(slug!), [slug]);
  const doctor = apiDoctor || fallbackDoctors.find(d => d.publicSlug === slug);
  const docReviews = fallbackReviews.filter(r => r.doctorId === doctor?.id && r.status === 'published');
  const docArticles = fallbackArticles.filter(a => a.doctorId === doctor?.id && a.status === 'published');

  if (loading) {
    return (
      <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading text-2xl font-bold mb-2">Médico no encontrado</h2>
          <p className="text-[var(--color-text-secondary)]">No se encontró un médico con ese perfil.</p>
          <a href="/medicos" className="mt-4 inline-block text-[var(--color-primary)] hover:underline">← Volver al directorio</a>
        </div>
      </div>
    );
  }

  // Mock availability grid
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const slots = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'];
  const availableSlots: Record<string, string[]> = {
    'Lun': ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '14:00', '14:30', '15:00'],
    'Mar': ['08:00', '08:30', '09:00', '10:00', '10:30', '11:00', '14:00', '14:30'],
    'Mié': ['08:00', '08:30', '09:00', '09:30', '10:00', '14:00', '14:30', '15:00', '15:30'],
    'Jue': ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30'],
    'Vie': ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30'],
    'Sáb': ['08:00', '08:30', '09:00', '09:30'],
  };

  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)] mb-6">
          <Link to="/" className="hover:text-[var(--color-primary)]">Inicio</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/medicos" className="hover:text-[var(--color-primary)]">Directorio</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[var(--color-text)]">{doctor.displayName}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Card */}
            <Card className="overflow-hidden border-[var(--color-border)]">
              <div className="h-24 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)]" />
              <CardContent className="p-6 -mt-12">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white text-[var(--color-primary)] font-bold text-3xl shadow-lg border-4 border-white">
                    {getInitials(doctor.displayName)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h1 className="font-heading text-2xl font-bold">{doctor.displayName}</h1>
                        <p className="text-[var(--color-text-secondary)] mt-1">{doctor.professionalTitle}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="icon" className="rounded-xl" aria-label="Guardar"><Heart className="h-4 w-4" /></Button>
                        <Button variant="outline" size="icon" className="rounded-xl" aria-label="Compartir"><Share2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      {doctor.verificationStatus === 'verified' && (
                        <Badge className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-0">
                          <BadgeCheck className="h-3.5 w-3.5 mr-1" /> Verificado MINSA
                        </Badge>
                      )}
                      <Badge variant="outline">{doctor.minsaCode}</Badge>
                      <span className="text-sm text-[var(--color-text-muted)]">{doctor.yearsExperience} años de experiencia</span>
                    </div>
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} className={`h-4 w-4 ${i <= Math.round(doctor.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                        ))}
                        <span className="text-sm font-medium ml-1">{doctor.rating}</span>
                        <span className="text-sm text-[var(--color-text-muted)]">({doctor.reviewCount} reseñas)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bio */}
            <Card className="border-[var(--color-border)]">
              <CardContent className="p-6">
                <h2 className="font-heading text-lg font-semibold mb-3">Sobre mí</h2>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{doctor.bio}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {(doctor.specialties || []).map(s => (
                    <Badge key={s} variant="outline" className="rounded-xl">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tabs: Services, Availability, Reviews, Articles */}
            <Tabs defaultValue="services">
              <TabsList className="w-full justify-start bg-white border border-[var(--color-border)] rounded-xl p-1 h-auto">
                <TabsTrigger value="services" className="rounded-xl text-sm px-4 py-2.5">Servicios y Precios</TabsTrigger>
                <TabsTrigger value="availability" className="rounded-xl text-sm px-4 py-2.5">Disponibilidad</TabsTrigger>
                <TabsTrigger value="reviews" className="rounded-xl text-sm px-4 py-2.5">Reseñas ({docReviews.length})</TabsTrigger>
                <TabsTrigger value="articles" className="rounded-xl text-sm px-4 py-2.5">Artículos</TabsTrigger>
              </TabsList>

              <TabsContent value="services" className="mt-4">
                <Card className="border-[var(--color-border)]">
                  <CardContent className="p-0">
                    <div className="divide-y divide-[var(--color-border)]">
                      {(doctor.services || []).map(svc => (
                        <div key={svc.id} className="flex items-center justify-between p-4 hover:bg-[var(--color-background)] transition-colors">
                          <div>
                            <h4 className="font-medium text-sm">{svc.name}</h4>
                            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{svc.description}</p>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-[var(--color-text-muted)]">
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{svc.durationMinutes} min</span>
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                {svc.modality === 'both' ? 'Presencial y Virtual' : svc.modality === 'virtual' ? 'Virtual' : 'Presencial'}
                              </Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-heading text-lg font-bold text-[var(--color-primary)]">{formatCurrency(svc.price)}</p>
                            <Button size="sm" className="mt-2 bg-[var(--color-primary)] text-white rounded-xl text-xs h-7">Agendar</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="availability" className="mt-4">
                <Card className="border-[var(--color-border)]">
                  <CardContent className="p-6">
                    <h3 className="font-heading font-semibold mb-4">Horarios disponibles esta semana</h3>
                    <div className="overflow-x-auto">
                      <div className="grid grid-cols-7 gap-2 min-w-[600px]">
                        <div className="text-xs font-medium text-[var(--color-text-muted)] p-2" />
                        {days.map(day => (
                          <div key={day} className="text-xs font-semibold text-center p-2 bg-[var(--color-background)] rounded-xl">{day}</div>
                        ))}
                        {slots.map(slot => (
                          <div key={slot} className="contents">
                            <div className="text-xs text-[var(--color-text-muted)] p-2 flex items-center">{slot}</div>
                            {days.map(day => {
                              const available = availableSlots[day]?.includes(slot);
                              return (
                                <div key={`${day}-${slot}`} className={`p-2 rounded-xl text-center text-xs cursor-pointer transition-colors ${available ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 font-medium' : 'bg-gray-50 text-gray-300'}`}>
                                  {available ? 'Disponible' : '—'}
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-4 space-y-4">
                {docReviews.length === 0 ? (
                  <Card className="border-[var(--color-border)]"><CardContent className="p-8 text-center text-[var(--color-text-muted)]">No hay reseñas aún</CardContent></Card>
                ) : docReviews.map(r => (
                  <Card key={r.id} className="border-[var(--color-border)]">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold">
                          {getInitials(r.patientName || '')}
                        </div>
                        <div>
                          <p className="text-sm font-medium truncate">{r.patientName}</p>
                          <div className="flex items-center gap-1">
                            {[1,2,3,4,5].map(i => <Star key={i} className={`h-3 w-3 ${i <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />)}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-[var(--color-text-secondary)]">{r.comment}</p>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="articles" className="mt-4 space-y-4">
                {docArticles.length === 0 ? (
                  <Card className="border-[var(--color-border)]"><CardContent className="p-8 text-center text-[var(--color-text-muted)]">No hay artículos aún</CardContent></Card>
                ) : docArticles.map(a => (
                  <Link key={a.id} to={`/articulos/${a.slug}`}>
                    <Card className="border-[var(--color-border)] hover:shadow-md transition-all">
                      <CardContent className="p-5 flex gap-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 shrink-0">
                          <FileText className="h-6 w-6 text-[var(--color-primary)]" />
                        </div>
                        <div>
                          <h4 className="font-heading font-semibold text-sm">{a.title}</h4>
                          <p className="text-xs text-[var(--color-text-muted)] mt-1 line-clamp-2">{a.excerpt}</p>
                          <span className="text-xs text-[var(--color-primary)] mt-2 inline-block">Leer más →</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar — sticky */}
          <div className="space-y-6">
            <Card className="border-[var(--color-border)] sticky top-24">
              <CardContent className="p-6">
                <h3 className="font-heading font-semibold text-lg mb-4">Agendar cita</h3>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-[var(--color-text-muted)]" />
                    <span>{doctor.locations?.[0]?.clinicName || "Consultorio Médico"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-[var(--color-text-muted)]" />
                    <span>
                      {doctor.locations?.[0]?.address ? (
                        `${doctor.locations[0].address}, ${doctor.locations[0].city}`
                      ) : (
                        "Managua, Nicaragua"
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-[var(--color-text-muted)]" />
                    <span>{doctor.locations?.[0]?.phone || "N/D"}</span>
                  </div>
                  {doctor.acceptsVirtual && (
                    <div className="flex items-center gap-2 text-sm">
                      <Globe className="h-4 w-4 text-[var(--color-primary)]" />
                      <span className="text-[var(--color-primary)]">Disponible por videollamada</span>
                    </div>
                  )}
                </div>
                <Separator className="my-4" />
                <div className="space-y-3 mb-6">
                  <h4 className="text-sm font-medium">Próximos horarios</h4>
                  {['Hoy 2:00 PM', 'Hoy 3:30 PM', 'Mañana 9:00 AM', 'Mañana 10:30 AM'].map((t, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-primary)] cursor-pointer transition-colors">
                      <span className="text-sm flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />{t}</span>
                      <span className="text-xs text-[var(--color-primary)] font-medium">Seleccionar</span>
                    </div>
                  ))}
                </div>
                <Button className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl h-12 text-base">
                  Agendar Cita
                </Button>
                {doctor.whatsappNumber && (
                  <a href={`https://wa.me/${doctor.whatsappNumber}?text=Hola%20Doctor%2C%20quisiera%20agendar%20una%20cita`} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="w-full mt-3 rounded-xl h-11 border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                      <MessageCircle className="h-4 w-4 mr-2" /> Preguntar por WhatsApp
                    </Button>
                  </a>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
