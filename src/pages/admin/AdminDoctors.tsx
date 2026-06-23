import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { CheckCircle2, XCircle, Eye, Search, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import { getStatusColor, getStatusLabel, getInitials } from '@/lib/utils';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import type { Doctor } from '@/data/types';

type VerificationArgs = { id: string; status: string; reason?: string };

export default function AdminDoctors() {
  const { toast } = useToast();
  const { data: doctors, loading, error, refetch } = useApi<Doctor[]>(() => api.getAdminDoctors(), []);
  const verification = useMutation<VerificationArgs, boolean>(async ({ id, status, reason }) => {
    await api.updateDoctorVerification(id, status, reason);
    return { data: true };
  });

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const handleVerification = async (id: string, status: string) => {
    if (status === 'rejected') {
      setRejectingId(id);
      setRejectDialogOpen(true);
      return;
    }
    const result = await verification.execute({ id, status });
    if (result) { refetch(); toast({ type: 'success', title: 'Médico verificado' }); }
  };

  const handleRejectConfirm = async (data: Record<string, string>) => {
    if (!rejectingId) return;
    const result = await verification.execute({ id: rejectingId, status: 'rejected', reason: data.reason });
    if (result) { refetch(); toast({ type: 'success', title: 'Médico rechazado' }); }
    setRejectDialogOpen(false);
    setRejectingId(null);
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-heading text-2xl font-bold">Médicos</h1><p className="text-[var(--color-text-secondary)] mt-1">Gestionar médicos de la plataforma</p></div>
      <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" /><Input placeholder="Buscar médico..." className="pl-10 h-11 rounded-xl" /></div>
      {(error || verification.error) && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between gap-3"><p className="text-sm text-red-700">{error || verification.error}</p><Button variant="outline" size="sm" onClick={refetch} className="rounded-xl text-xs">Reintentar</Button></CardContent></Card>}
      <Card className="border-[var(--color-border)]">
        <CardContent className="p-0">
          {loading ? <DashboardSkeleton /> : !error && (doctors?.length ?? 0) === 0 ? <div className="p-4 text-sm text-[var(--color-text-muted)] text-center">No hay médicos registrados</div> : (
          <Table>
            <TableHeader><TableRow><TableHead>Médico</TableHead><TableHead>Especialidad</TableHead><TableHead>Estado</TableHead><TableHead>Reseñas</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader>
            <TableBody>
              {(doctors ?? []).map(doc => (
                <TableRow key={doc.id} className="even:bg-gray-50/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold">{getInitials(doc.displayName)}</div>
                      <div><p className="text-sm font-medium">{doc.displayName}</p><p className="text-xs text-[var(--color-text-muted)]">{doc.minsaCode}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{doc.specialties?.[0] || 'Sin especialidad'}</TableCell>
                  <TableCell><Badge className={`${getStatusColor(doc.verificationStatus)} text-[10px]`}>{getStatusLabel(doc.verificationStatus)}</Badge></TableCell>
                  <TableCell className="text-sm">{doc.reviewCount} <Star className="inline h-3 w-3 text-amber-400 fill-amber-400" /></TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Ver médico"><Eye className="h-4 w-4" /></Button>
                      {doc.verificationStatus === 'pending' && <>
                        <Button variant="ghost" size="icon" disabled={verification.loading} onClick={() => handleVerification(doc.id, 'verified')} className="h-8 w-8 text-emerald-600" aria-label="Verificar médico"><CheckCircle2 className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" disabled={verification.loading} onClick={() => handleVerification(doc.id, 'rejected')} className="h-8 w-8 text-red-600" aria-label="Rechazar médico"><XCircle className="h-4 w-4" /></Button>
                      </>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={rejectDialogOpen}
        onClose={() => { setRejectDialogOpen(false); setRejectingId(null); }}
        onConfirm={handleRejectConfirm}
        title="Rechazar médico"
        description="Indicá el motivo del rechazo. El médico recibirá esta información."
        fields={[{ name: 'reason', label: 'Motivo del rechazo', type: 'textarea', placeholder: 'Ej: Documentación incompleta, credenciales no válidas...', required: true }]}
        confirmLabel="Rechazar"
        loading={verification.loading}
      />
    </div>
  );
}
