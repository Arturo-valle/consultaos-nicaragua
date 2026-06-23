import { useToast } from '@/components/ui/toast';
import { useState } from 'react';
import { Users, Plus, Edit2, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import type { FamilyMember } from '@/data/types';

export default function PatientFamily() {
  const { toast } = useToast();
  const { data, loading, error, refetch } = useApi<FamilyMember[]>(() => api.getFamilyMembers(), []);
  const createMutation = useMutation<Omit<FamilyMember, 'id'>, FamilyMember>((data) => api.createFamilyMember(data));
  const family = data ?? [];
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Omit<FamilyMember, 'id'>>({
    fullName: '',
    relationship: '',
    dateOfBirth: '',
    gender: 'Otro',
    phone: '',
    notes: '',
  });

  const handleCreate = async () => {
    if (!form.fullName || !form.relationship || !form.dateOfBirth) return;
    const result = await createMutation.execute(form);
    if (result) {
      setShowAdd(false);
      setForm({ fullName: '', relationship: '', dateOfBirth: '', gender: 'Otro', phone: '', notes: '' });
      refetch();
      toast({ type: 'success', title: 'Familiar agregado', message: `${form.fullName} fue agregado a tu familia` });
    } else {
      toast({ type: 'error', title: 'Error', message: createMutation.error || 'No se pudo agregar el familiar' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Familiares</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Gestioná los perfiles de tu familia</p>
        </div>
        <Dialog open={showAdd} onOpenChange={setShowAdd}>
          <DialogTrigger asChild>
            <Button className="bg-[var(--color-primary)] text-white rounded-xl"><Plus className="h-4 w-4 mr-2" />Agregar familiar</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Agregar familiar</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-4">
              <div><Label>Nombre completo</Label><Input value={form.fullName} onChange={e => setForm(prev => ({ ...prev, fullName: e.target.value }))} className="mt-1.5" placeholder="Nombre del familiar" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><Label>Parentesco</Label><Select><SelectTrigger className="mt-1.5" value={form.relationship} onChange={e => setForm(prev => ({ ...prev, relationship: (e.target as HTMLSelectElement).value }))}><SelectValue placeholder="Seleccionar" /></SelectTrigger><SelectContent><SelectItem value="hijo">Hijo/a</SelectItem><SelectItem value="esposo">Esposo/a</SelectItem><SelectItem value="padre">Padre</SelectItem><SelectItem value="madre">Madre</SelectItem><SelectItem value="otro">Otro</SelectItem></SelectContent></Select></div>
                <div><Label>Fecha de nacimiento</Label><Input value={form.dateOfBirth} onChange={e => setForm(prev => ({ ...prev, dateOfBirth: e.target.value }))} type="date" className="mt-1.5" /></div>
              </div>
              <div><Label>Género</Label><Select><SelectTrigger className="mt-1.5" value={form.gender} onChange={e => setForm(prev => ({ ...prev, gender: (e.target as HTMLSelectElement).value as FamilyMember['gender'] }))}><SelectValue placeholder="Seleccionar" /></SelectTrigger><SelectContent><SelectItem value="M">Masculino</SelectItem><SelectItem value="F">Femenino</SelectItem><SelectItem value="Otro">Otro</SelectItem></SelectContent></Select></div>
              <div><Label>Teléfono (opcional)</Label><Input value={form.phone} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))} className="mt-1.5" placeholder="Número de teléfono" /></div>
              {createMutation.error && <p className="text-sm text-red-600">{createMutation.error}</p>}
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={() => setShowAdd(false)}>Cancelar</Button>
                <Button className="bg-[var(--color-primary)] text-white" onClick={handleCreate} disabled={createMutation.loading || !form.fullName || !form.relationship || !form.dateOfBirth}>{createMutation.loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Guardar</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <Card className="border-red-200 bg-red-50"><CardContent className="p-6 text-center text-red-700"><AlertCircle className="h-6 w-6 mx-auto mb-3" /><p className="text-sm font-medium">No pudimos cargar tus familiares</p><p className="text-xs mt-1">{error}</p><Button variant="outline" size="sm" className="mt-2 rounded-xl text-xs" onClick={refetch}>Intentar de nuevo</Button></CardContent></Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {family.map(fm => (
            <Card key={fm.id} className="border-[var(--color-border)]">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold text-lg">
                    {fm.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-heading font-semibold">{fm.fullName}</h3>
                    <p className="text-sm text-[var(--color-text-muted)]">{fm.relationship}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-[var(--color-text-secondary)]">
                      <span>Nacimiento: {fm.dateOfBirth}</span>
                      <span>{fm.gender === 'F' ? 'Femenino' : fm.gender === 'M' ? 'Masculino' : 'Otro'}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-[var(--color-border)] flex gap-2">
                  <Button size="sm" className="flex-1 bg-[var(--color-primary)] text-white rounded-xl text-xs"><Calendar className="h-3 w-3 mr-1" />Agendar cita</Button>
                  <Button size="sm" variant="outline" className="rounded-xl text-xs"><Edit2 className="h-3 w-3 mr-1" />Editar</Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {family.length === 0 && (
            <Card className="border-dashed border-2 border-[var(--color-border)]">
              <CardContent className="p-12 text-center">
                <Users className="h-10 w-10 text-[var(--color-text-muted)] mx-auto mb-3" />
                <p className="text-sm font-medium mb-1">No hay familiares registrados</p>
                <p className="text-xs text-[var(--color-text-muted)]">Agregá familiares para agendar citas en su nombre</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
