import { Link } from 'react-router-dom';
import { CalendarDays, Clock, FileInput, Search, Stethoscope, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useApi } from '@/lib/hooks';
import type { Appointment } from '@/data/types';
import { formatTime, formatDateShort, getStatusColor, getStatusLabel, getInitials } from '@/lib/utils';

interface PatientDashboardData {
  upcomingAppointments?: Appointment[];
  pastAppointments?: Appointment[];
  stats?: Record<string, number>;
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useApi<PatientDashboardData>(() => api.getPatientDashboard(), []);

  const upcoming = (data?.upcomingAppointments ?? []).slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Hola, {user?.full_name || 'Paciente'} 👋</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">Bienvenida a tu portal de salud</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Search, label: 'Buscar médico', to: '/medicos', color: 'bg-blue-100 text-blue-600' },
          { icon: CalendarDays, label: 'Mis citas', to: '/app/paciente/citas', color: 'bg-emerald-100 text-emerald-600' },
          { icon: FileInput, label: 'Pre-registro', to: '/app/paciente/pre-registro', color: 'bg-amber-100 text-amber-600' },
          { icon: Stethoscope, label: 'Directorio', to: '/medicos', color: 'bg-purple-100 text-purple-600' },
        ].map((a, i) => (
          <Link key={i} to={a.to}>
            <Card className="border-[var(--color-border)] hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${a.color} mb-2`}>
                  <a.icon className="h-5 w-5" />
                </div>
                <p className="text-xs font-medium">{a.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center text-red-700">
            <AlertCircle className="h-6 w-6 mx-auto mb-3" />
            <p className="text-sm font-medium">No pudimos cargar tu portal</p>
            <Button variant="outline" size="sm" className="mt-2 rounded-xl text-xs" onClick={refetch}>Intentar de nuevo</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Next appointment */}
          {upcoming.length > 0 && (
            <Card className="border-[var(--color-primary)]/30 bg-[var(--color-primary)]/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" /> Próxima cita
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold">
                      {upcoming[0].doctorName ? getInitials(upcoming[0].doctorName) : '—'}
                    </div>
                    <div>
                      <p className="font-medium">{upcoming[0].doctorName}</p>
                      <p className="text-sm text-[var(--color-text-muted)]">{upcoming[0].serviceName}</p>
                      <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" /> {formatDateShort(upcoming[0].startAt)} — {formatTime(upcoming[0].startAt)}
                      </p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(upcoming[0].status)}>{getStatusLabel(upcoming[0].status)}</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Upcoming list */}
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Citas próximas</CardTitle>
                <Link to="/app/paciente/citas" className="text-xs text-[var(--color-primary)] font-medium">Ver todas →</Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcoming.length === 0 ? (
                <p className="text-sm text-[var(--color-text-muted)] text-center py-6">No tenés citas próximas</p>
              ) : upcoming.map(apt => (
                <div key={apt.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-background)] hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold">{apt.doctorName ? getInitials(apt.doctorName) : '—'}</div>
                    <div>
                      <p className="text-sm font-medium">{apt.doctorName}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{formatDateShort(apt.startAt)} — {formatTime(apt.startAt)}</p>
                    </div>
                  </div>
                  <Badge className={`${getStatusColor(apt.status)} text-[10px]`}>{getStatusLabel(apt.status)}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
