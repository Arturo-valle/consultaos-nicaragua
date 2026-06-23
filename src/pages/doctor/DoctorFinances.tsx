import { DashboardSkeleton } from '@/components/ui/skeleton';
import { DollarSign, TrendingUp, CreditCard, Download, Calendar, ArrowUp, ArrowDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { formatCurrency, getStatusColor, getStatusLabel, formatDateShort } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { FinanceSummary, Payment } from '@/data/types';

const COLORS = ['#0E7C6B', '#3B82F6', '#F59E0B', '#EF4444'];

const emptyFinance: FinanceSummary & { recentPayments?: Payment[] } = {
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
  recentPayments: [],
};

export default function DoctorFinances() {
  const { data, loading, error, refetch } = useApi<FinanceSummary & { recentPayments?: Payment[] }>(() => api.getFinanceSummary('month'), []);
  const financeSummary = data ?? emptyFinance;
  const payments = financeSummary.recentPayments ?? [];

  if (loading) return <DashboardSkeleton />;
  if (error) return <Card className="border-red-200 bg-red-50"><CardContent className="p-6 flex items-center justify-between"><p className="text-sm text-red-700">No se pudieron cargar las finanzas: {error}</p><Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button></CardContent></Card>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold">Finanzas</h1><p className="text-[var(--color-text-secondary)] mt-1">Control de ingresos y pagos</p></div>
        <Button variant="outline" className="rounded-xl"><Download className="h-4 w-4 mr-2" />Exportar CSV</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Hoy', value: formatCurrency(financeSummary.totalToday), icon: DollarSign, trend: '+12%', up: true },
          { label: 'Semana', value: formatCurrency(financeSummary.totalWeek), icon: Calendar, trend: '+8%', up: true },
          { label: 'Mes', value: formatCurrency(financeSummary.totalMonth), icon: TrendingUp, trend: '+15%', up: true },
          { label: 'Pendiente', value: formatCurrency(financeSummary.pendingPayments), icon: CreditCard, trend: '', up: false },
          { label: 'Ticket promedio', value: formatCurrency(financeSummary.averageTicket), icon: DollarSign, trend: '', up: false },
        ].map((s, i) => (
          <Card key={i} className="border-[var(--color-border)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--color-primary)]/10"><s.icon className="h-4 w-4 text-[var(--color-primary)]" /></div>
                {s.trend && <span className={`text-xs font-medium flex items-center gap-0.5 ${s.up ? 'text-emerald-600' : 'text-red-600'}`}>{s.up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}{s.trend}</span>}
              </div>
              <p className="font-heading text-xl font-bold">{s.value}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="border-[var(--color-border)] lg:col-span-2">
          <CardHeader className="pb-3"><CardTitle className="text-base">Ingresos diarios (últimos 7 días)</CardTitle></CardHeader>
          <CardContent>
            {financeSummary.dailyRevenue.length === 0 ? <div className="h-[250px] flex items-center justify-center text-sm text-[var(--color-text-muted)]">Sin ingresos registrados para este periodo.</div> : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={financeSummary.dailyRevenue}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0E7C6B" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0E7C6B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => String(d).split('-')[2]} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `C$${v}`} />
                  <Tooltip formatter={(v: any) => [`C$${Number(v).toLocaleString()}`, 'Ingresos']} />
                  <Area type="monotone" dataKey="amount" stroke="#0E7C6B" fill="url(#colorRev)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-[var(--color-border)]">
          <CardHeader className="pb-3"><CardTitle className="text-base">Por método de pago</CardTitle></CardHeader>
          <CardContent>
            {financeSummary.byMethod.length === 0 ? <div className="h-[180px] flex items-center justify-center text-sm text-[var(--color-text-muted)]">Sin métodos registrados.</div> : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={financeSummary.byMethod} dataKey="amount" nameKey="method" cx="50%" cy="50%" outerRadius={70} label={({ method, amount }: any) => `${method}: C$${amount}`}>
                      {financeSummary.byMethod.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => [`C$${Number(v).toLocaleString()}`, 'Monto']} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-3 space-y-2">
                  {financeSummary.byMethod.map((m, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i] }} /><span>{m.method}</span></div>
                      <span className="font-medium">{formatCurrency(m.amount)} ({m.count})</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-[var(--color-border)]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Pagos recientes</CardTitle></CardHeader>
        <CardContent className="p-0">
          {payments.length === 0 ? <div className="p-8 text-center text-sm text-[var(--color-text-muted)]">No hay pagos recientes.</div> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead><TableHead>Paciente</TableHead><TableHead>Servicio</TableHead><TableHead>Monto</TableHead><TableHead>Método</TableHead><TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map(p => (
                  <TableRow key={p.id} className="even:bg-gray-50/50">
                    <TableCell className="text-xs">{formatDateShort(p.createdAt)}</TableCell>
                    <TableCell className="text-sm font-medium max-w-[180px] truncate">{p.patientName}</TableCell>
                    <TableCell className="text-sm">{p.serviceName}</TableCell>
                    <TableCell className="text-sm font-semibold">{formatCurrency(p.amount)}</TableCell>
                    <TableCell className="text-xs capitalize">{p.paymentMethod === 'card_external' ? 'Tarjeta' : p.paymentMethod === 'cash' ? 'Efectivo' : p.paymentMethod === 'transfer' ? 'Transferencia' : p.paymentMethod}</TableCell>
                    <TableCell><Badge className={`${getStatusColor(p.paymentStatus)} text-[10px]`}>{getStatusLabel(p.paymentStatus)}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
