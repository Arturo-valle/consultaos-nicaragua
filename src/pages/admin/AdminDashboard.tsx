import { Stethoscope, Users, Calendar, AlertCircle, FileText, Star, Shield, CheckCircle2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import type { AuditLog, Doctor } from '@/data/types';

type DashboardStats = {
  doctorsRegistered?: number;
  registeredDoctors?: number;
  totalDoctors?: number;
  doctorsVerified?: number;
  verifiedDoctors?: number;
  pendingDoctors?: number;
  pendingVerifications?: number;
  appointmentsThisMonth?: number;
  monthlyAppointments?: number;
  patientsRegistered?: number;
  totalPatients?: number;
  articlesPublished?: number;
  publishedArticles?: number;
};

type DashboardData = {
  stats?: DashboardStats;
  pendingDoctors?: Doctor[];
  recentAuditLogs?: AuditLog[];
};

export default function AdminDashboard() {
  const { data, loading, error, refetch } = useApi<DashboardData>(() => api.getAdminDashboard(), []);

  const dashboardStats = data?.stats ?? {};
  const pendingDoctors = data?.pendingDoctors ?? [];
  const recentAuditLogs = data?.recentAuditLogs ?? [];

  const stats = [
    { label: 'Médicos registrados', value: dashboardStats.doctorsRegistered ?? dashboardStats.registeredDoctors ?? dashboardStats.totalDoctors ?? 0, icon: Stethoscope, color: 'bg-blue-100 text-blue-600' },
    { label: 'Médicos verificados', value: dashboardStats.doctorsVerified ?? dashboardStats.verifiedDoctors ?? 0, icon: Shield, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Pendientes verificación', value: dashboardStats.pendingDoctors ?? dashboardStats.pendingVerifications ?? pendingDoctors.length, icon: Clock, color: 'bg-amber-100 text-amber-600' },
    { label: 'Citas del mes', value: dashboardStats.appointmentsThisMonth ?? dashboardStats.monthlyAppointments ?? 0, icon: Calendar, color: 'bg-purple-100 text-purple-600' },
    { label: 'Pacientes registrados', value: dashboardStats.patientsRegistered ?? dashboardStats.totalPatients ?? 0, icon: Users, color: 'bg-indigo-100 text-indigo-600' },
    { label: 'Artículos publicados', value: dashboardStats.articlesPublished ?? dashboardStats.publishedArticles ?? 0, icon: FileText, color: 'bg-teal-100 text-teal-600' },
  ];

  return (
    <div className="space-y-6">
      <div><h1 className="font-heading text-2xl font-bold">Panel de Administración</h1><p className="text-[var(--color-text-secondary)] mt-1">Resumen general de la plataforma</p></div>

      {loading && <DashboardSkeleton />}
      {error && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between gap-3"><p className="text-sm text-red-700">{error}</p><Button variant="outline" size="sm" onClick={refetch} className="rounded-xl text-xs">Reintentar</Button></CardContent></Card>}

      {!loading && !error && <>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <Card key={i} className="border-[var(--color-border)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}><s.icon className="h-5 w-5" /></div>
                <div><p className="font-heading text-2xl font-bold">{s.value}</p><p className="text-xs text-[var(--color-text-muted)]">{s.label}</p></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending verification */}
        <Card className="border-[var(--color-border)]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2"><AlertCircle className="h-5 w-5 text-amber-500" /> Pendientes de verificación</CardTitle>
              <Link to="/app/admin/medicos"><Button variant="ghost" size="sm" className="text-xs">Ver todos →</Button></Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingDoctors.length > 0 ? pendingDoctors.map(doc => (
              <div key={doc.id} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-200">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold text-sm">
                  {doc.displayName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1"><p className="text-sm font-medium">{doc.displayName}</p><p className="text-xs text-[var(--color-text-muted)]">{doc.specialties?.[0] || 'Sin especialidad'}</p></div>
                <Link to="/app/admin/medicos"><Button size="sm" className="bg-[var(--color-primary)] text-white text-xs h-7 rounded-xl">Revisar</Button></Link>
              </div>
            )) : <p className="text-sm text-[var(--color-text-muted)] text-center py-4">No hay médicos pendientes</p>}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="border-[var(--color-border)]">
          <CardHeader className="pb-3"><CardTitle className="text-base">Actividad reciente</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentAuditLogs.length > 0 ? recentAuditLogs.slice(0, 5).map(log => (
              <div key={log.id} className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] shrink-0 mt-0.5">
                  {log.action === 'verify' ? <CheckCircle2 className="h-4 w-4" /> : log.action === 'approve' ? <Star className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                </div>
                <div>
                  <p className="text-sm"><span className="font-medium">{log.actorName || 'Sistema'}</span> — {log.action === 'verify' ? 'verificó médico' : log.action === 'approve' ? 'aprobó nota clínica' : log.action === 'book' ? 'agendó cita' : log.action}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{log.reason || 'Sin detalles'}</p>
                </div>
              </div>
            )) : <p className="text-sm text-[var(--color-text-muted)] text-center py-4">No hay actividad reciente</p>}
          </CardContent>
        </Card>
      </div>
      </>}
    </div>
  );
}
