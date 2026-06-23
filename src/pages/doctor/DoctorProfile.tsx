import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/toast';
import { Camera, Save, Eye, Plus, MapPin, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import { getInitials, formatCurrency } from '@/lib/utils';
import type { Doctor } from '@/data/types';

export default function DoctorProfile() {
  const { toast } = useToast();
  const { data: doc, loading, error, refetch } = useApi<Doctor>(() => api.getDoctorProfile(), []);
  const updateProfile = useMutation<Partial<Doctor>, Doctor>((data) => api.updateDoctorProfile(data));

  if (loading) return <DashboardSkeleton />;
  if (error) return <Card className="border-red-200 bg-red-50"><CardContent className="p-6 flex items-center justify-between"><p className="text-sm text-red-700">No se pudo cargar el perfil: {error}</p><Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button></CardContent></Card>;
  if (!doc) return <Card><CardContent className="p-8 text-center text-sm text-[var(--color-text-muted)]">No hay perfil médico configurado.</CardContent></Card>;

  const [form, setForm] = useState({
    displayName: '', professionalTitle: '', bio: '', yearsExperience: 0,
    minsaCode: '', defaultConsultationPrice: 0, whatsappNumber: '', publicSlug: '',
  });

  useEffect(() => {
    if (doc) {
      setForm({
        displayName: doc.displayName || '',
        professionalTitle: doc.professionalTitle || '',
        bio: doc.bio || '',
        yearsExperience: doc.yearsExperience || 0,
        minsaCode: doc.minsaCode || '',
        defaultConsultationPrice: doc.defaultConsultationPrice || 0,
        whatsappNumber: doc.whatsappNumber || '',
        publicSlug: doc.publicSlug || '',
      });
    }
  }, [doc]);

  const handleSave = async () => {
    const saved = await updateProfile.execute({ id: doc.id, ...form });
    if (saved) { refetch(); toast({ type: 'success', title: 'Perfil actualizado' }); }

  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold">Mi Perfil</h1><p className="text-[var(--color-text-secondary)] mt-1">Editá tu perfil público profesional</p></div>
        <div className="flex gap-2"><Button variant="outline" className="rounded-xl"><Eye className="h-4 w-4 mr-2" />Vista previa</Button><Button className="bg-[var(--color-primary)] text-white rounded-xl" disabled={updateProfile.loading} onClick={handleSave}><Save className="h-4 w-4 mr-2" />Guardar</Button></div>
      </div>
      {updateProfile.error && <p className="text-sm text-red-600">No se pudo guardar: {updateProfile.error}</p>}

      <Card className="border-[var(--color-border)]">
        <CardContent className="p-6 flex items-center gap-6">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold text-3xl">{getInitials(doc.displayName)}</div>
            <button className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-lg"><Camera className="h-4 w-4" /></button>
          </div>
          <div><p className="font-heading text-lg font-semibold">{doc.displayName}</p><p className="text-sm text-[var(--color-text-muted)]">{doc.professionalTitle}</p><Badge className="mt-2 bg-emerald-100 text-emerald-700 border-0">{doc.verificationStatus === 'verified' ? 'Verificado' : 'Pendiente'}</Badge></div>
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader><CardTitle className="text-base">Información básica</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>Nombre profesional</Label><Input className="mt-1.5" value={form.displayName} onChange={e => setForm({...form, displayName: e.target.value})} /></div>
            <div><Label>Título profesional</Label><Input className="mt-1.5" value={form.professionalTitle} onChange={e => setForm({...form, professionalTitle: e.target.value})} /></div>
          </div>
          <div><Label>Biografía</Label><Textarea className="mt-1.5 min-h-[100px]" value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><Label>Años de experiencia</Label><Input className="mt-1.5" type="number" value={form.yearsExperience} onChange={e => setForm({...form, yearsExperience: Number(e.target.value)})} /></div>
            <div><Label>Código MINSA</Label><Input className="mt-1.5" value={form.minsaCode} onChange={e => setForm({...form, minsaCode: e.target.value})} /></div>
            <div><Label>Precio consulta</Label><Input className="mt-1.5" type="number" value={form.defaultConsultationPrice} onChange={e => setForm({...form, defaultConsultationPrice: Number(e.target.value)})} /></div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader><CardTitle className="text-base">Especialidades</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {(doc.specialties ?? []).length === 0 ? <span className="text-sm text-[var(--color-text-muted)]">Sin especialidades registradas.</span> : doc.specialties.map(s => <Badge key={s} variant="outline" className="rounded-xl px-3 py-1">{s} ✕</Badge>)}
            <Button variant="outline" size="sm" className="rounded-xl"><Plus className="h-3 w-3 mr-1" />Agregar</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Servicios</CardTitle><Button variant="outline" size="sm" className="rounded-xl"><Plus className="h-3 w-3 mr-1" />Nuevo servicio</Button></CardHeader>
        <CardContent className="space-y-3">
          {(doc.services ?? []).length === 0 ? <p className="text-sm text-[var(--color-text-muted)]">Sin servicios registrados.</p> : doc.services.map(svc => (
            <div key={svc.id} className="flex items-center justify-between p-3 bg-[var(--color-background)] rounded-xl">
              <div><p className="text-sm font-medium">{svc.name}</p><p className="text-xs text-[var(--color-text-muted)]">{svc.durationMinutes} min · {svc.modality === 'both' ? 'Presencial y Virtual' : svc.modality}</p></div>
              <span className="font-heading font-bold text-[var(--color-primary)]">{formatCurrency(svc.price)}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Ubicaciones</CardTitle><Button variant="outline" size="sm" className="rounded-xl"><Plus className="h-3 w-3 mr-1" />Nueva ubicación</Button></CardHeader>
        <CardContent className="space-y-3">
          {(doc.locations ?? []).length === 0 ? <p className="text-sm text-[var(--color-text-muted)]">Sin ubicaciones registradas.</p> : doc.locations.map(loc => (
            <div key={loc.id} className="p-4 bg-[var(--color-background)] rounded-xl">
              <p className="font-medium text-sm">{loc.clinicName}</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-1 flex items-center gap-1"><MapPin className="h-3 w-3" />{loc.address}, {loc.city}</p>
              <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1"><Phone className="h-3 w-3" />{loc.phone}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader><CardTitle className="text-base">Contacto y SEO</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>WhatsApp</Label><Input className="mt-1.5" value={form.whatsappNumber} onChange={e => setForm({...form, whatsappNumber: e.target.value})} /></div>
            <div><Label>Slug público</Label><Input className="mt-1.5" value={form.publicSlug} onChange={e => setForm({...form, publicSlug: e.target.value})} /></div>
          </div>
          <div><Label>Título SEO</Label><Input className="mt-1.5" defaultValue={`${doc.displayName} — ${doc.specialties?.[0] ?? 'Doctor'} | ConsultaOS`} /></div>
          <div><Label>Descripción SEO</Label><Textarea className="mt-1.5" defaultValue={`${doc.professionalTitle} con ${doc.yearsExperience} años de experiencia en Managua. ${(doc.bio ?? '').slice(0, 120)}...`} /></div>
        </CardContent>
      </Card>
    </div>
  );
}
