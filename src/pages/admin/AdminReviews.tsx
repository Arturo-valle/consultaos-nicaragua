import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Star, CheckCircle2, XCircle, Flag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import { getStatusColor, getStatusLabel, getInitials } from '@/lib/utils';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import type { Review } from '@/data/types';

type AdminReview = Review & { doctorName?: string; doctorDisplayName?: string };
type ModerationArgs = { id: string; status: string; reason?: string };

export default function AdminReviews() {
  const { toast } = useToast();
  const { data: reviews, loading, error, refetch } = useApi<AdminReview[]>(() => api.getAdminReviews(), []);
  const moderation = useMutation<ModerationArgs, boolean>(async ({ id, status, reason }) => {
    await api.moderateReview(id, status, reason);
    return { data: true };
  });

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const handleModeration = async (id: string, status: string) => {
    if (status === 'rejected') {
      setRejectingId(id);
      setRejectDialogOpen(true);
      return;
    }
    const result = await moderation.execute({ id, status });
    if (result) { refetch(); toast({ type: 'success', title: 'Reseña publicada' }); }
  };

  const handleRejectConfirm = async (data: Record<string, string>) => {
    if (!rejectingId) return;
    const result = await moderation.execute({ id: rejectingId, status: 'rejected', reason: data.reason });
    if (result) { refetch(); toast({ type: 'success', title: 'Reseña rechazada' }); }
    setRejectDialogOpen(false);
    setRejectingId(null);
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-heading text-2xl font-bold">Reseñas</h1><p className="text-[var(--color-text-secondary)] mt-1">Moderar reseñas de pacientes</p></div>
      {(error || moderation.error) && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between gap-3"><p className="text-sm text-red-700">{error || moderation.error}</p><Button variant="outline" size="sm" onClick={refetch} className="rounded-xl text-xs">Reintentar</Button></CardContent></Card>}
      <div className="space-y-3">
        {loading ? <DashboardSkeleton /> : !error && (reviews?.length ?? 0) === 0 ? <Card className="border-[var(--color-border)]"><CardContent className="p-4 text-sm text-[var(--color-text-muted)] text-center">No hay reseñas para moderar</CardContent></Card> : (reviews ?? []).map(r => {
          const doctorName = r.doctorName || r.doctorDisplayName || 'médico';
          return (
            <Card key={r.id} className="border-[var(--color-border)]">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold">{getInitials(r.patientName || '')}</div>
                    <div>
                      <p className="text-sm font-medium truncate">{r.patientName}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">Para {doctorName}</p>
                    </div>
                  </div>
                  <Badge className={`${getStatusColor(r.status)} text-[10px]`}>{getStatusLabel(r.status)}</Badge>
                </div>
                <div className="flex items-center gap-1 mb-2">
                  {[1,2,3,4,5].map(i => <Star key={i} className={`h-4 w-4 ${i <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />)}
                </div>
                <p className="text-sm text-[var(--color-text-secondary)] mb-3">"{r.comment}"</p>
                {r.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button size="sm" disabled={moderation.loading} onClick={() => handleModeration(r.id, 'published')} className="bg-emerald-600 text-white text-xs h-7 rounded-xl"><CheckCircle2 className="h-3 w-3 mr-1" />Aprobar</Button>
                    <Button size="sm" disabled={moderation.loading} onClick={() => handleModeration(r.id, 'rejected')} variant="outline" className="text-xs h-7 rounded-xl text-red-600 border-red-200"><XCircle className="h-3 w-3 mr-1" />Rechazar</Button>
                    <Button size="sm" variant="ghost" className="text-xs h-7 rounded-xl text-[var(--color-text-muted)]"><Flag className="h-3 w-3 mr-1" />Reportar</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ConfirmDialog
        open={rejectDialogOpen}
        onClose={() => { setRejectDialogOpen(false); setRejectingId(null); }}
        onConfirm={handleRejectConfirm}
        title="Rechazar reseña"
        description="Indicá el motivo del rechazo."
        fields={[{ name: 'reason', label: 'Motivo', type: 'textarea', placeholder: 'Ej: Contenido inapropiado, información falsa...', required: true }]}
        confirmLabel="Rechazar"
        loading={moderation.loading}
      />
    </div>
  );
}
