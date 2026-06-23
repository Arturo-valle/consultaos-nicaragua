import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Plus, Edit2, Stethoscope } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import type { Specialty } from '@/data/types';

type SpecialtyForm = { name: string; slug: string; description?: string; icon?: string; isActive?: boolean };

export default function AdminSpecialties() {
  const { toast } = useToast();
  const { data: specialties, loading, error, refetch } = useApi<Specialty[]>(() => api.getAdminSpecialties(), []);
  const createSpecialty = useMutation<SpecialtyForm, Specialty>((data) => api.createSpecialty(data));

  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCreate = () => setDialogOpen(true);

  const handleConfirm = async (data: Record<string, string>) => {
    const name = data.name;
    const slug = data.slug || name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const result = await createSpecialty.execute({ name, slug, description: data.description || '', icon: 'stethoscope', isActive: true });
    if (result) { refetch(); toast({ type: 'success', title: 'Especialidad creada' }); }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold">Especialidades</h1><p className="text-[var(--color-text-secondary)] mt-1">Gestionar especialidades médicas</p></div>
        <Button onClick={handleCreate} disabled={createSpecialty.loading} className="bg-[var(--color-primary)] text-white rounded-xl"><Plus className="h-4 w-4 mr-2" />Nueva especialidad</Button>
      </div>
      {(error || createSpecialty.error) && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between gap-3"><p className="text-sm text-red-700">{error || createSpecialty.error}</p><Button variant="outline" size="sm" onClick={refetch} className="rounded-xl text-xs">Reintentar</Button></CardContent></Card>}
      {loading ? <DashboardSkeleton /> : !error && (specialties?.length ?? 0) === 0 ? <Card className="border-[var(--color-border)]"><CardContent className="p-4 text-sm text-[var(--color-text-muted)] text-center">No hay especialidades registradas</CardContent></Card> : (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(specialties ?? []).map(s => (
          <Card key={s.id} className="border-[var(--color-border)] hover:shadow-md transition-shadow">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]"><Stethoscope className="h-6 w-6" /></div>
              <div className="flex-1">
                <h3 className="font-medium text-sm">{s.name}</h3>
                <p className="text-xs text-[var(--color-text-muted)]">/{s.slug}</p>
                <p className="text-xs text-[var(--color-text-muted)]">{s.doctorCount} médicos</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Editar especialidad"><Edit2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      )}

      <ConfirmDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleConfirm}
        title="Nueva especialidad"
        fields={[
          { name: 'name', label: 'Nombre', placeholder: 'Ej: Cardiología', required: true },
          { name: 'slug', label: 'Slug (URL)', placeholder: 'Se genera automáticamente si lo dejás vacío', required: false },
          { name: 'description', label: 'Descripción', type: 'textarea', placeholder: 'Descripción breve de la especialidad', required: false },
        ]}
        confirmLabel="Crear especialidad"
        loading={createSpecialty.loading}
      />
    </div>
  );
}
