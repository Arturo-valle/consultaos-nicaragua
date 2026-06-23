import { useToast } from '@/components/ui/toast';
import { CalendarDays, Clock, MapPin, FileInput, X, RefreshCw, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import type { Appointment } from '@/data/types';
import { formatTime, formatDate, getStatusColor, getStatusLabel, formatCurrency } from '@/lib/utils';

export default function PatientAppointments() {
  const { toast } = useToast();
  const { data: appointments, loading, error, refetch } = useApi<Appointment[]>(() => api.getPatientAppointments(), []);
  const cancelMutation = useMutation<{ id: string; reason?: string }, Appointment>(({ id, reason }) => api.cancelAppointment(id, reason));

  const allAppointments = appointments ?? [];
  const upcoming = allAppointments.filter(a => ['confirmed', 'requested'].includes(a.status));
  const past = allAppointments.filter(a => ['completed', 'no_show'].includes(a.status));
  const cancelled = allAppointments.filter(a => ['cancelled', 'rescheduled'].includes(a.status));

  const handleCancel = async (id: string) => {
    const result = await cancelMutation.execute({ id, reason: 'Cancelado por el paciente' });
    if (result) {
      toast({ type: 'success', title: 'Cita cancelada', message: 'Tu cita fue cancelada exitosamente' });
      refetch();
    } else {
      toast({ type: 'error', title: 'Error', message: cancelMutation.error || 'No se pudo cancelar la cita' });
    }
  };

  const renderCard = (apt: Appointment) => (
    <Card key={apt.id} className="border-[var(--color-border)] hover:shadow-md transition-all">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold text-sm">MG</div>
            <div>
              <p className="font-medium text-sm">{apt.doctorName}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{apt.serviceName}</p>
            </div>
          </div>
          <Badge className={getStatusColor(apt.status)}>{getStatusLabel(apt.status)}</Badge>
        </div>
        <div className="space-y-2 text-xs text-[var(--color-text-secondary)]">
          <p className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5" />{formatDate(apt.startAt)}</p>
          <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" />{formatTime(apt.startAt)} - {formatTime(apt.endAt)}</p>
          <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{apt.locationName}</p>
        </div>
        <div className="mt-3 pt-3 border-t border-[var(--color-border)] flex items-center justify-between">
          <span className="text-sm font-semibold text-[var(--color-primary)]">{formatCurrency(apt.priceSnapshot)}</span>
          <div className="flex gap-2">
            {apt.status === 'confirmed' && <Button size="sm" variant="outline" className="text-xs h-7 rounded-xl"><RefreshCw className="h-3 w-3 mr-1" />Reprogramar</Button>}
            {apt.status === 'confirmed' && <Button size="sm" variant="outline" className="text-xs h-7 rounded-xl text-red-600 border-red-200 hover:bg-red-50" disabled={cancelMutation.loading} onClick={() => handleCancel(apt.id)}><X className="h-3 w-3 mr-1" />Cancelar</Button>}
            {apt.status === 'confirmed' && <Button size="sm" className="bg-[var(--color-primary)] text-white text-xs h-7 rounded-xl"><FileInput className="h-3 w-3 mr-1" />Pre-registro</Button>}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Mis Citas</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">Gestioná tus citas médicas</p>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <Card className="border-red-200 bg-red-50"><CardContent className="p-6 text-center text-red-700"><AlertCircle className="h-6 w-6 mx-auto mb-3" /><p className="text-sm font-medium">No pudimos cargar tus citas</p><p className="text-xs mt-1">{error}</p><Button variant="outline" size="sm" className="mt-2 rounded-xl text-xs" onClick={refetch}>Intentar de nuevo</Button></CardContent></Card>
      ) : allAppointments.length === 0 ? (
        <Card className="border-[var(--color-border)]"><CardContent className="p-12 text-center text-[var(--color-text-muted)]">No tenés citas registradas</CardContent></Card>
      ) : (
        <Tabs defaultValue="upcoming">
          <TabsList className="bg-white border border-[var(--color-border)] rounded-xl p-1 h-auto">
            <TabsTrigger value="upcoming" className="rounded-xl text-sm px-4 py-2">Próximas ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past" className="rounded-xl text-sm px-4 py-2">Pasadas ({past.length})</TabsTrigger>
            <TabsTrigger value="cancelled" className="rounded-xl text-sm px-4 py-2">Canceladas ({cancelled.length})</TabsTrigger>
          </TabsList>

          {['upcoming', 'past', 'cancelled'].map(tab => (
            <TabsContent key={tab} value={tab} className="mt-4 space-y-4">
              {(tab === 'upcoming' ? upcoming : tab === 'past' ? past : cancelled).length === 0 ? (
                <Card className="border-[var(--color-border)]"><CardContent className="p-12 text-center text-[var(--color-text-muted)]">No hay citas en esta categoría</CardContent></Card>
              ) : (tab === 'upcoming' ? upcoming : tab === 'past' ? past : cancelled).map(renderCard)}
            </TabsContent>
          ))}
        </Tabs>
      )}

      {cancelMutation.error && <p className="text-sm text-red-600">{cancelMutation.error}</p>}
    </div>
  );
}
