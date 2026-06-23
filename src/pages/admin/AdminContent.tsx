import { useToast } from '@/components/ui/toast';
import { FileText, Eye, XCircle, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils';
import type { ContentPost } from '@/data/types';

type ModerationArgs = { id: string; status: string };

export default function AdminContent() {
  const { toast } = useToast();
  const { data: articles, loading, error, refetch } = useApi<ContentPost[]>(() => api.getAdminContent(), []);
  const moderation = useMutation<ModerationArgs, boolean>(async ({ id, status }) => {
    await api.moderateContent(id, status);
    return { data: true };
  });

  const handleModeration = async (id: string, status: string) => {
    const result = await moderation.execute({ id, status });
    if (result) { refetch(); toast({ type: 'success', title: status === 'published' ? 'Contenido publicado' : 'Contenido archivado' }); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-heading text-2xl font-bold">Contenido</h1><p className="text-[var(--color-text-secondary)] mt-1">Moderar artículos educativos</p></div>
      {(error || moderation.error) && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between gap-3"><p className="text-sm text-red-700">{error || moderation.error}</p><Button variant="outline" size="sm" onClick={refetch} className="rounded-xl text-xs">Reintentar</Button></CardContent></Card>}
      <div className="space-y-3">
        {loading ? <DashboardSkeleton /> : !error && (articles?.length ?? 0) === 0 ? <Card className="border-[var(--color-border)]"><CardContent className="p-4 text-sm text-[var(--color-text-muted)] text-center">No hay contenido para moderar</CardContent></Card> : (articles ?? []).map(a => (
          <Card key={a.id} className="border-[var(--color-border)]">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 shrink-0"><FileText className="h-5 w-5 text-[var(--color-primary)]" /></div>
              <div className="flex-1">
                <h3 className="font-medium text-sm">{a.title}</h3>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Por {a.doctorName || 'Médico'} · {formatDate(a.createdAt)}</p>
                <p className="text-xs text-[var(--color-text-muted)] line-clamp-1">{a.excerpt}</p>
              </div>
              <Badge className={`${getStatusColor(a.status)} text-[10px]`}>{getStatusLabel(a.status)}</Badge>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Ver contenido"><Eye className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" disabled={moderation.loading} onClick={() => handleModeration(a.id, 'published')} className="h-8 w-8" aria-label="Publicar"><Globe className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" disabled={moderation.loading} onClick={() => handleModeration(a.id, 'archived')} className="h-8 w-8 text-red-500" aria-label="Archivar"><XCircle className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
