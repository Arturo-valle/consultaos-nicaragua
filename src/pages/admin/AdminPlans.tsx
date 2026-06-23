import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Check, Users, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import type { ConfirmDialogField } from '@/components/ui/confirm-dialog';

type Plan = {
  id: string;
  name: string;
  price: number;
  cycle: string;
  features: string[];
  doctorCount?: number;
  active?: boolean;
};

type UpdatePlanArgs = { id: string; data: Partial<Plan> };

const planFields: ConfirmDialogField[] = [
  { name: 'name', label: 'Nombre del plan', required: true },
  { name: 'price', label: 'Precio', type: 'number', defaultValue: '0', required: true },
  { name: 'cycle', label: 'Ciclo de cobro', defaultValue: 'NIO/mes' },
  { name: 'features', label: 'Características (separadas por coma)', type: 'textarea', placeholder: 'Agenda digital, Perfil público, Dashboard financiero' },
];

export default function AdminPlans() {
  const { toast } = useToast();
  const { data: plans, loading, error, refetch } = useApi<Plan[]>(() => api.getPlans(), []);
  const createPlan = useMutation<Partial<Plan>, Plan>((data) => api.createPlan(data));
  const updatePlan = useMutation<UpdatePlanArgs, Plan>(({ id, data }) => api.updatePlan(id, data));

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  const handleCreate = () => {
    setEditingPlan(null);
    setDialogOpen(true);
  };

  const handleEdit = (plan: Plan) => {
    setEditingPlan(plan);
    setDialogOpen(true);
  };

  const handleConfirm = async (data: Record<string, string>) => {
    const payload = {
      name: data.name,
      price: Number(data.price) || 0,
      cycle: data.cycle || 'NIO/mes',
      features: (data.features || '').split(',').map(f => f.trim()).filter(Boolean),
      active: true,
    };

    if (editingPlan) {
      const result = await updatePlan.execute({ id: editingPlan.id, data: payload });
      if (result) { refetch(); toast({ type: 'success', title: 'Plan actualizado' }); }
    } else {
      const result = await createPlan.execute(payload);
      if (result) { refetch(); toast({ type: 'success', title: 'Plan creado' }); }
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold">Planes</h1><p className="text-[var(--color-text-secondary)] mt-1">Gestionar planes y suscripciones</p></div>
        <Button onClick={handleCreate} disabled={createPlan.loading} className="bg-[var(--color-primary)] text-white rounded-xl"><Plus className="h-4 w-4 mr-2" />Nuevo plan</Button>
      </div>
      {(error || createPlan.error || updatePlan.error) && <Card className="border-red-200 bg-red-50"><CardContent className="p-4 flex items-center justify-between gap-3"><p className="text-sm text-red-700">{error || createPlan.error || updatePlan.error}</p><Button variant="outline" size="sm" onClick={refetch} className="rounded-xl text-xs">Reintentar</Button></CardContent></Card>}
      {loading ? <DashboardSkeleton /> : !error && (plans?.length ?? 0) === 0 ? <Card className="border-[var(--color-border)]"><CardContent className="p-4 text-sm text-[var(--color-text-muted)] text-center">No hay planes registrados</CardContent></Card> : (
      <div className="grid md:grid-cols-3 gap-6">
        {(plans ?? []).map(plan => (
          <Card key={plan.id} className={`border-[var(--color-border)] ${plan.id === 'pro' ? 'ring-2 ring-[var(--color-primary)]' : ''}`}>
            <CardHeader className="text-center pb-2">
              {plan.id === 'pro' && <Badge className="mx-auto mb-2 bg-[var(--color-primary)] text-white border-0 w-fit">Popular</Badge>}
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <div className="mt-2">
                <span className="font-heading text-4xl font-bold">{plan.price === 0 ? 'Gratis' : `C$${plan.price}`}</span>
                {plan.price > 0 && <span className="text-sm text-[var(--color-text-muted)] ml-1">/{plan.cycle}</span>}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-[var(--color-primary)] shrink-0" />{f}</li>
                ))}
              </ul>
              <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-muted)]"><Users className="inline h-3 w-3 mr-1" />{plan.doctorCount ?? 0} médicos</span>
                <Button variant="outline" size="sm" disabled={updatePlan.loading} onClick={() => handleEdit(plan)} className="rounded-xl text-xs">Editar</Button>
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
        title={editingPlan ? 'Editar plan' : 'Crear plan'}
        fields={editingPlan ? planFields.map(f => ({
          ...f,
          defaultValue: f.name === 'name' ? editingPlan.name
            : f.name === 'price' ? String(editingPlan.price)
            : f.name === 'cycle' ? editingPlan.cycle
            : f.name === 'features' ? editingPlan.features.join(', ')
            : f.defaultValue,
        })) : planFields}
        confirmLabel={editingPlan ? 'Guardar cambios' : 'Crear plan'}
        loading={createPlan.loading || updatePlan.loading}
      />
    </div>
  );
}
