import { Plus, Edit2, Eye, Trash2, FileText, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import type { ContentPost } from '@/data/types';

export default function DoctorContent() {
  const { data: articles, loading, error, refetch } = useApi<ContentPost[]>(() => api.getDoctorContent(), []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold">Contenido Educativo</h1><p className="text-[var(--color-text-secondary)] mt-1">Publicá artículos para atraer pacientes</p></div>
        <Button className="bg-[var(--color-primary)] text-white rounded-xl"><Plus className="h-4 w-4 mr-2" />Nuevo artículo</Button>
      </div>

      {error && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between"><p className="text-sm text-red-700">No se pudo cargar el contenido: {error}</p><Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button></CardContent></Card>}

      <div className="space-y-3">
        {loading ? (
          <DashboardSkeleton />
        ) : (articles ?? []).length === 0 ? (
          <Card><CardContent className="p-8 text-center text-sm text-[var(--color-text-muted)]">Aún no hay artículos publicados.</CardContent></Card>
        ) : (articles ?? []).map(a => (
          <Card key={a.id} className="border-[var(--color-border)] hover:shadow-md transition-shadow">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 shrink-0"><FileText className="h-6 w-6 text-[var(--color-primary)]" /></div>
              <div className="flex-1">
                <h3 className="font-medium text-sm">{a.title}</h3>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5 line-clamp-1">{a.excerpt}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={`${getStatusColor(a.status)} text-[10px]`}>{getStatusLabel(a.status)}</Badge>
                  <span className="text-xs text-[var(--color-text-muted)]">{formatDate(a.createdAt)}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Ver artículo"><Eye className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Editar artículo"><Edit2 className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Publicar"><Globe className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
