import { Upload, FileText, Download, Trash2, Image, File, Loader2, AlertCircle } from 'lucide-react';
import type { ElementType } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';

interface PatientDocument {
  id: string;
  name?: string;
  fileName?: string;
  type?: string;
  documentType?: string;
  date?: string;
  createdAt?: string;
  size?: string;
  fileSize?: string | number;
  url?: string;
}

const typeIcons: Record<string, { icon: ElementType; color: string; label: string }> = {
  lab_result: { icon: FileText, color: 'bg-blue-100 text-blue-600', label: 'Laboratorio' },
  prescription: { icon: FileText, color: 'bg-emerald-100 text-emerald-600', label: 'Receta' },
  medical_document: { icon: Image, color: 'bg-purple-100 text-purple-600', label: 'Imagen' },
  other: { icon: File, color: 'bg-gray-100 text-gray-600', label: 'Documento' },
};

function formatFileSize(size?: string | number) {
  if (!size) return '';
  if (typeof size === 'string') return size;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function PatientDocuments() {
  const { data: docs, loading, error, refetch } = useApi<PatientDocument[]>(() => api.getPatientDocuments(), []);
  const documents = docs ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Mis Documentos</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Tus archivos médicos en un solo lugar</p>
        </div>
        <Button className="bg-[var(--color-primary)] text-white rounded-xl"><Upload className="h-4 w-4 mr-2" />Subir archivo</Button>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <Card className="border-red-200 bg-red-50"><CardContent className="p-6 text-center text-red-700"><AlertCircle className="h-6 w-6 mx-auto mb-3" /><p className="text-sm font-medium">No pudimos cargar tus documentos</p><p className="text-xs mt-1">{error}</p><Button variant="outline" size="sm" className="mt-2 rounded-xl text-xs" onClick={refetch}>Intentar de nuevo</Button></CardContent></Card>
      ) : documents.length === 0 ? (
        <Card className="border-[var(--color-border)]"><CardContent className="p-12 text-center text-[var(--color-text-muted)]">No tenés documentos médicos cargados</CardContent></Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {documents.map(doc => {
            const docType = doc.type || doc.documentType || 'other';
            const t = typeIcons[docType] || typeIcons.other;
            const Icon = t.icon;
            const name = doc.name || doc.fileName || 'Documento médico';
            const date = doc.date || (doc.createdAt ? doc.createdAt.slice(0, 10) : '');
            const size = formatFileSize(doc.size || doc.fileSize);
            return (
              <Card key={doc.id} className="border-[var(--color-border)] hover:shadow-md transition-all">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${t.color} shrink-0`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px]">{t.label}</Badge>
                      {date && <span className="text-xs text-[var(--color-text-muted)]">{date}</span>}
                      {size && <span className="text-xs text-[var(--color-text-muted)]">{size}</span>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Descargar" asChild={!!doc.url}>{doc.url ? <a href={doc.url} target="_blank" rel="noreferrer"><Download className="h-4 w-4" /></a> : <Download className="h-4 w-4" />}</Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
