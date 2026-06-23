import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { formatDate } from '@/lib/utils';
import type { AuditLog } from '@/data/types';

export default function AdminAudit() {
  const { data: auditLogs, loading, error, refetch } = useApi<AuditLog[]>(() => api.getAuditLogs(), []);

  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return auditLogs ?? [];
    const q = search.toLowerCase();
    return (auditLogs ?? []).filter(log =>
      (log.actorName || '').toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.entityType.toLowerCase().includes(q) ||
      (log.reason || '').toLowerCase().includes(q)
    );
  }, [auditLogs, search]);

  return (
    <div className="space-y-6">
      <div><h1 className="font-heading text-2xl font-bold">Auditoría</h1><p className="text-[var(--color-text-secondary)] mt-1">Registro de acciones de la plataforma</p></div>
      <div className="flex gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" /><Input placeholder="Buscar por usuario, acción..." className="pl-10 h-11 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} /></div>
      </div>
      {error && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between gap-3"><p className="text-sm text-red-700">{error}</p><Button variant="outline" size="sm" onClick={refetch} className="rounded-xl text-xs">Reintentar</Button></CardContent></Card>}
      <Card className="border-[var(--color-border)]">
        <CardContent className="p-0">
          {loading ? <DashboardSkeleton /> : !error && (auditLogs?.length ?? 0) === 0 ? <div className="p-4 text-sm text-[var(--color-text-muted)] text-center">No hay registros de auditoría</div> : (
          <Table>
            <TableHeader>
              <TableRow><TableHead>Fecha</TableHead><TableHead>Actor</TableHead><TableHead>Acción</TableHead><TableHead>Entidad</TableHead><TableHead>Motivo</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(log => (
                <TableRow key={log.id} className="even:bg-gray-50/50">
                  <TableCell className="text-xs">{formatDate(log.createdAt)}</TableCell>
                  <TableCell className="text-sm font-medium">{log.actorName || 'Sistema'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[10px] ${log.action === 'verify' ? 'border-emerald-300 text-emerald-700' : log.action === 'approve' ? 'border-blue-300 text-blue-700' : 'border-gray-300'}`}>
                      {log.action === 'verify' ? 'Verificación' : log.action === 'approve' ? 'Aprobación' : log.action === 'sign' ? 'Firma' : log.action === 'book' ? 'Agendamiento' : log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">{log.entityType} ({log.entityId})</TableCell>
                  <TableCell className="text-xs text-[var(--color-text-muted)]">{log.reason || '—'}</TableCell>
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
