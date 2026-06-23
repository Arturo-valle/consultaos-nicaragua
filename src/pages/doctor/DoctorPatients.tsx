import { useMemo, useState } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { formatDateShort, getInitials } from '@/lib/utils';
import type { Patient } from '@/data/types';

type PatientWithStats = Patient & {
  lastAppointmentAt?: string;
  appointmentCount?: number;
};

export default function DoctorPatients() {
  const [query, setQuery] = useState('');
  const { data, loading, error, refetch } = useApi<PatientWithStats[]>(() => api.getDoctorPatients(), []);
  const patients = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter(p => !q || p.fullName.toLowerCase().includes(q) || p.city?.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q));
  }, [data, query]);

  return (
    <div className="space-y-6">
      <div><h1 className="font-heading text-2xl font-bold">Mis Pacientes</h1><p className="text-[var(--color-text-secondary)] mt-1">{loading ? 'Cargando pacientes...' : `${data?.length ?? 0} pacientes asociados`}</p></div>
      <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" /><Input placeholder="Buscar paciente..." className="pl-10 h-11 rounded-xl" value={query} onChange={e => setQuery(e.target.value)} /></div>

      {error && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between"><p className="text-sm text-red-700">No se pudieron cargar los pacientes: {error}</p><Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button></CardContent></Card>}

      <div className="space-y-3">
        {loading ? (
          <DashboardSkeleton />
        ) : patients.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-sm text-[var(--color-text-muted)]">{query ? 'No se encontraron pacientes con esa búsqueda.' : 'Aún no hay pacientes asociados.'}</CardContent></Card>
        ) : patients.map(p => (
          <Card key={p.id} className="border-[var(--color-border)] hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold">{getInitials(p.fullName)}</div>
              <div className="flex-1">
                <p className="font-medium">{p.fullName}</p>
                <p className="text-xs text-[var(--color-text-muted)]">{p.gender === 'F' ? 'Femenino' : p.gender === 'M' ? 'Masculino' : 'Otro'} · {p.city}</p>
                {p.allergiesSummary && <p className="text-xs text-red-500 mt-0.5">⚠ Alergias: {p.allergiesSummary}</p>}
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--color-text-muted)]">Última visita</p>
                <p className="text-sm font-medium">{p.lastAppointmentAt ? formatDateShort(p.lastAppointmentAt) : '—'}</p>
                <p className="text-xs text-[var(--color-text-muted)]">{p.appointmentCount ?? 0} citas</p>
              </div>
              <ChevronRight className="h-5 w-5 text-[var(--color-text-muted)]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
