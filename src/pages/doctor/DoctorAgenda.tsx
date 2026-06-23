import { useToast } from '@/components/ui/toast';
import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Play } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import { formatTime, getStatusColor, getStatusLabel, formatCurrency } from '@/lib/utils';
import type { Appointment } from '@/data/types';

function toISODate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default function DoctorAgenda() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const { data: appointments, loading, error, refetch } = useApi<Appointment[]>(() => api.getDoctorAppointments({ date: selectedDate }), [selectedDate]);
  const statusMutation = useMutation<{ id: string; status: string }, any>(({ id, status }) => api.updateAppointmentStatus(id, status));
  const todayApts = useMemo(() => (appointments ?? []).filter(a => a.startAt?.startsWith(selectedDate)).sort((a, b) => a.startAt.localeCompare(b.startAt)), [appointments, selectedDate]);
  const hours = Array.from({ length: 12 }, (_, i) => i + 7); // 7AM to 6PM
  const selected = new Date(`${selectedDate}T12:00:00`);

  const moveDay = (days: number) => {
    const next = new Date(`${selectedDate}T12:00:00`);
    next.setDate(next.getDate() + days);
    setSelectedDate(toISODate(next));
  };

  const startAppointment = async (id: string) => {
    const updated = await statusMutation.execute({ id, status: 'in_consultation' });
    if (updated !== null) { refetch(); toast({ type: 'success', title: 'Cita iniciada' }); }

  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Agenda</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">{selected.toLocaleDateString('es-NI', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" className="rounded-xl" onClick={() => moveDay(-1)} aria-label="Día anterior"><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" className="rounded-xl text-sm px-4" onClick={() => setSelectedDate(toISODate(new Date()))}>Hoy</Button>
          <Button variant="outline" size="icon" className="rounded-xl" onClick={() => moveDay(1)} aria-label="Día siguiente"><ChevronRight className="h-4 w-4" /></Button>
          <Button className="bg-[var(--color-primary)] text-white rounded-xl ml-2"><Plus className="h-4 w-4 mr-2" />Nueva cita</Button>
        </div>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between"><p className="text-sm text-red-700">No se pudo cargar la agenda: {error}</p><Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button></CardContent></Card>
      )}
      {statusMutation.error && <p className="text-sm text-red-600">No se pudo actualizar la cita: {statusMutation.error}</p>}

      <Tabs defaultValue="day">
        <TabsList className="bg-white border border-[var(--color-border)] rounded-xl p-1 h-auto">
          <TabsTrigger value="day" className="rounded-xl text-sm px-4 py-2">Día</TabsTrigger>
          <TabsTrigger value="week" className="rounded-xl text-sm px-4 py-2">Semana</TabsTrigger>
          <TabsTrigger value="list" className="rounded-xl text-sm px-4 py-2">Lista</TabsTrigger>
        </TabsList>

        <TabsContent value="day" className="mt-4">
          <Card className="border-[var(--color-border)]">
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 text-sm text-[var(--color-text-muted)]">Cargando citas...</div>
              ) : todayApts.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--color-text-muted)]">No hay citas para este día.</div>
              ) : (
                <div className="divide-y divide-[var(--color-border)]">
                  {hours.map(hour => {
                    const hourApts = todayApts.filter(a => new Date(a.startAt).getHours() === hour);
                    return (
                      <div key={hour} className="flex min-h-[80px]">
                        <div className="w-20 shrink-0 p-3 text-right text-xs text-[var(--color-text-muted)] font-medium border-r border-[var(--color-border)]">
                          {hour.toString().padStart(2, '0')}:00
                        </div>
                        <div className="flex-1 p-2 space-y-2">
                          {hourApts.map(apt => (
                            <div key={apt.id} className={`p-3 rounded-xl border-l-4 bg-white shadow-sm cursor-pointer hover:shadow-md transition-shadow ${apt.status === 'completed' ? 'border-l-emerald-400' : apt.status === 'in_consultation' ? 'border-l-indigo-400' : apt.status === 'confirmed' ? 'border-l-blue-400' : 'border-l-amber-400'}`}>
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-sm font-medium truncate">{apt.patientName ?? 'Paciente'}</p>
                                  <p className="text-xs text-[var(--color-text-muted)]">{apt.serviceName} · {formatTime(apt.startAt)} - {formatTime(apt.endAt)}</p>
                                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{apt.chiefComplaintShort}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge className={`${getStatusColor(apt.status)} text-[10px]`}>{getStatusLabel(apt.status)}</Badge>
                                  {apt.status === 'confirmed' && <Button size="sm" className="bg-[var(--color-primary)] text-white text-xs h-7 rounded-xl" disabled={statusMutation.loading} onClick={() => startAppointment(apt.id)}><Play className="h-3 w-3 mr-1" />Iniciar</Button>}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="week" className="mt-4">
          <Card className="border-[var(--color-border)]">
            <CardContent className="p-4">
              {loading ? <div className="p-4 text-sm text-[var(--color-text-muted)]">Cargando semana...</div> : (
                <div className="grid grid-cols-7 gap-2">
                  {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day, i) => (
                    <div key={day} className="text-center">
                      <p className="text-xs font-medium text-[var(--color-text-muted)] mb-2">{day}</p>
                      <p className="text-sm font-bold mb-3">{selected.getDate() + i}</p>
                      <div className="space-y-1">
                        {(i === 0 ? todayApts.slice(0, 3) : []).map(apt => (
                          <div key={apt.id} className="p-1.5 rounded-xl bg-[var(--color-primary)]/10 text-[10px] text-[var(--color-primary)] font-medium truncate">
                            {formatTime(apt.startAt)} {apt.patientName?.split(' ')[0] ?? 'Paciente'}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list" className="mt-4 space-y-3">
          {loading ? <Card><CardContent className="p-6 text-sm text-[var(--color-text-muted)]">Cargando citas...</CardContent></Card> : todayApts.length === 0 ? <Card><CardContent className="p-8 text-center text-sm text-[var(--color-text-muted)]">No hay citas para mostrar.</CardContent></Card> : todayApts.map(apt => (
            <Card key={apt.id} className="border-[var(--color-border)] hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="text-center shrink-0 w-16">
                  <p className="text-lg font-bold text-[var(--color-primary)]">{formatTime(apt.startAt)}</p>
                </div>
                <div className="w-0.5 h-12 rounded-full bg-[var(--color-primary)]/20" />
                <div className="flex-1">
                  <p className="font-medium truncate">{apt.patientName ?? 'Paciente'}</p>
                  <p className="text-sm text-[var(--color-text-muted)]">{apt.serviceName} · {apt.chiefComplaintShort}</p>
                </div>
                <Badge className={getStatusColor(apt.status)}>{getStatusLabel(apt.status)}</Badge>
                <span className="font-semibold text-[var(--color-primary)]">{formatCurrency(apt.priceSnapshot)}</span>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
