import { Link } from 'react-router-dom';
import { CalendarDays, Users, DollarSign, Clock, AlertCircle, ChevronRight, TrendingUp, Plus, CreditCard, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useApi } from '@/lib/hooks';
import { formatCurrency, formatTime, getStatusColor, getStatusLabel } from '@/lib/utils';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { Appointment, FinanceSummary, Notification } from '@/data/types';

type DashboardData = {
  todayAppointments?: Appointment[];
  stats?: Record<string, number>;
  notifications?: Notification[];
  financeSummary?: FinanceSummary;
};

const emptyFinance: FinanceSummary = {
  totalToday: 0,
  totalWeek: 0,
  totalMonth: 0,
  consultationsToday: 0,
  newPatientsToday: 0,
  pendingPayments: 0,
  noShows: 0,
  cancelledToday: 0,
  byMethod: [],
  dailyRevenue: [],
  averageTicket: 0,
  platformCommission: 0,
};

export default function DoctorDashboard() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useApi<DashboardData>(() => api.getDoctorDashboard(), []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-6 flex items-center justify-between gap-4">
          <p className="text-sm text-red-700">No se pudo cargar el panel: {error}</p>
          <Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button>
        </CardContent>
      </Card>
    );
  }

  const todayApts = data?.todayAppointments ?? [];
  const financeSummary = data?.financeSummary ?? emptyFinance;
  const notifications = data?.notifications ?? [];
  const confirmed = data?.stats?.confirmedToday ?? todayApts.filter(a => a.status === 'confirmed').length;
  const pending = data?.stats?.pendingAppointments ?? todayApts.filter(a => a.status === 'requested').length;
  const completed = data?.stats?.completedToday ?? todayApts.filter(a => a.status === 'completed').length;
  const pendingPaymentsCount = data?.stats?.pendingPaymentsCount ?? 0;
  const unreadNotifs = notifications.filter(n => !n.readAt);

  const stats = [
    { label: 'Citas hoy', value: data?.stats?.todayAppointments ?? todayApts.length, icon: CalendarDays, color: 'bg-blue-100 text-blue-600', sub: `${confirmed} confirmadas` },
    { label: 'Ingresos hoy', value: formatCurrency(financeSummary.totalToday), icon: DollarSign, color: 'bg-emerald-100 text-emerald-600', sub: `${completed} consultas` },
    { label: 'Pendientes', value: pending, icon: Clock, color: 'bg-amber-100 text-amber-600', sub: 'por confirmar' },
    { label: 'Por cobrar', value: formatCurrency(financeSummary.pendingPayments), icon: CreditCard, color: 'bg-red-100 text-red-600', sub: `${pendingPaymentsCount} pagos` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Buenos días, {user?.full_name ?? 'Doctor'} 👋</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">{new Date().toLocaleDateString('es-NI', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} — Managua</p>
        </div>
        <Link to="/app/doctor/agenda">
          <Button className="bg-[var(--color-primary)] text-white rounded-xl"><Plus className="h-4 w-4 mr-2" />Nueva cita</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Card key={i} className="border-[var(--color-border)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}><s.icon className="h-5 w-5" /></div>
              </div>
              <p className="font-heading text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{s.label}</p>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><CalendarDays className="h-5 w-5 text-[var(--color-primary)]" /> Agenda de hoy</CardTitle>
                <Link to="/app/doctor/agenda" className="text-xs text-[var(--color-primary)] font-medium">Ver agenda completa →</Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {todayApts.length === 0 ? (
                <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">No hay citas programadas para hoy.</div>
              ) : todayApts.sort((a, b) => a.startAt.localeCompare(b.startAt)).map(apt => (
                <div key={apt.id} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--color-background)] hover:bg-gray-100 transition-colors">
                  <div className="text-center shrink-0 w-14">
                    <p className="text-sm font-bold text-[var(--color-primary)]">{formatTime(apt.startAt)}</p>
                    <p className="text-[10px] text-[var(--color-text-muted)]">{apt.serviceName?.split(' ')[0]}</p>
                  </div>
                  <div className={`w-0.5 h-10 rounded-full ${apt.status === 'completed' ? 'bg-emerald-400' : apt.status === 'in_consultation' ? 'bg-indigo-400' : apt.status === 'confirmed' ? 'bg-blue-400' : 'bg-amber-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{apt.patientName ?? 'Paciente'}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{apt.chiefComplaintShort}</p>
                  </div>
                  <Badge className={`${getStatusColor(apt.status)} text-[10px]`}>{getStatusLabel(apt.status)}</Badge>
                  <span className="text-sm font-semibold text-[var(--color-primary)]">{formatCurrency(apt.priceSnapshot)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" /> Pendientes
                {unreadNotifs.length > 0 && <Badge className="bg-red-100 text-red-600 text-[10px]">{unreadNotifs.length}</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {unreadNotifs.length === 0 ? (
                <div className="p-4 text-center text-xs text-[var(--color-text-muted)]">No hay pendientes.</div>
              ) : unreadNotifs.slice(0, 4).map(n => (
                <div key={n.id} className="p-3 rounded-xl bg-[var(--color-background)] text-xs">
                  <p className="font-medium">{n.title}</p>
                  <p className="text-[var(--color-text-muted)] mt-0.5">{n.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-5 w-5 text-[var(--color-primary)]" /> Ingresos semana</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-heading text-2xl font-bold mb-3">{formatCurrency(financeSummary.totalWeek)}</p>
              {financeSummary.dailyRevenue.length === 0 ? (
                <div className="h-[120px] flex items-center justify-center text-xs text-[var(--color-text-muted)]">Sin ingresos registrados.</div>
              ) : (
                <ResponsiveContainer width="100%" height={120}>
                  <AreaChart data={financeSummary.dailyRevenue}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0E7C6B" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0E7C6B" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => String(d).split('-')[2]} />
                    <Tooltip formatter={(v: any) => [`C$${v}`, 'Ingresos']} />
                    <Area type="monotone" dataKey="amount" stroke="#0E7C6B" fill="url(#colorRevenue)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-[var(--color-border)]">
            <CardContent className="p-4 space-y-2">
              {[
                { icon: Plus, label: 'Nueva cita', to: '/app/doctor/agenda' },
                { icon: CreditCard, label: 'Registrar pago', to: '/app/doctor/finanzas' },
                { icon: BarChart3, label: 'Ver finanzas', to: '/app/doctor/finanzas' },
                { icon: Users, label: 'Mis pacientes', to: '/app/doctor/pacientes' },
              ].map((a, i) => (
                <Link key={i} to={a.to} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--color-background)] transition-colors">
                  <a.icon className="h-4 w-4 text-[var(--color-text-muted)]" />
                  <span className="text-sm">{a.label}</span>
                  <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)] ml-auto" />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
