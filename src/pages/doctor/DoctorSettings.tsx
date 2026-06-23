import { useState, useEffect } from 'react';
import { Clock, CreditCard, Bell, FileText, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import { useToast } from '@/components/ui/toast';
import type { Doctor } from '@/data/types';

export default function DoctorSettings() {
  const { toast } = useToast();
  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const { data: profile, loading, error, refetch } = useApi<Doctor>(() => api.getDoctorProfile(), []);
  const { data: availability } = useApi<any[]>(() => api.getDoctorAvailability(), []);
  const updateProfile = useMutation<any, Doctor>((data) => api.updateDoctorProfile(data));

  // Controlled form state
  const [availabilityForm, setAvailabilityForm] = useState(
    days.map((_, i) => ({ enabled: i < 6, startTime: i < 6 ? '08:00' : '', endTime: i < 5 ? '17:00' : i === 5 ? '12:00' : '' }))
  );
  const [paymentMethods, setPaymentMethods] = useState(['Efectivo', 'Transferencia bancaria', 'Tarjeta (procesada externamente)', 'Cortesía']);
  const [paymentChecked, setPaymentChecked] = useState([true, true, true, true]);
  const [notifications, setNotifications] = useState(['Nueva solicitud de cita', 'Cita confirmada por paciente', 'Pre-registro completado', 'Pago recibido', 'Nueva reseña']);
  const [notifChecked, setNotifChecked] = useState([true, true, true, true, true]);
  const [taxForm, setTaxForm] = useState({ name: '', ruc: '', address: '' });

  useEffect(() => {
    if (profile) {
      setTaxForm(prev => ({ ...prev, name: profile.displayName || '' }));
    }
  }, [profile]);

  const saveSettings = async (section: string) => {
    let payload: any = { settingsSection: section };

    if (section === 'availability') {
      payload.availability = availabilityForm;
    } else if (section === 'payment_methods') {
      payload.paymentMethods = paymentMethods.filter((_, i) => paymentChecked[i]);
    } else if (section === 'notifications') {
      payload.notifications = notifications.map((n, i) => ({ name: n, enabled: notifChecked[i] }));
    } else if (section === 'tax_data') {
      payload.taxData = taxForm;
    }

    const saved = await updateProfile.execute(payload);
    if (saved) { refetch(); toast({ type: 'success', title: 'Configuración guardada' }); }
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <Card className="border-red-200 bg-red-50"><CardContent className="p-6 flex items-center justify-between"><p className="text-sm text-red-700">No se pudo cargar la configuración: {error}</p><Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button></CardContent></Card>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div><h1 className="font-heading text-2xl font-bold">Configuración</h1><p className="text-[var(--color-text-secondary)] mt-1">Preferencias de tu consulta</p></div>
      {updateProfile.error && <p className="text-sm text-red-600">No se pudo guardar: {updateProfile.error}</p>}

      <Card className="border-[var(--color-border)]">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="h-5 w-5 text-[var(--color-primary)]" /> Disponibilidad semanal</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {availability?.length === 0 && <p className="text-xs text-[var(--color-text-muted)]">No hay disponibilidad guardada; usá los horarios predeterminados abajo.</p>}
          {days.map((day, i) => (
            <div key={day} className="flex items-center gap-4">
              <label className="flex items-center gap-2 w-28">
                <input type="checkbox" checked={availabilityForm[i].enabled} onChange={e => {
                  const updated = [...availabilityForm];
                  updated[i] = { ...updated[i], enabled: e.target.checked };
                  setAvailabilityForm(updated);
                }} className="rounded" />
                <span className="text-sm">{day}</span>
              </label>
              <Input type="time" value={availabilityForm[i].startTime} onChange={e => {
                const updated = [...availabilityForm];
                updated[i] = { ...updated[i], startTime: e.target.value };
                setAvailabilityForm(updated);
              }} className="w-28 h-8 text-xs" />
              <span className="text-xs text-[var(--color-text-muted)]">a</span>
              <Input type="time" value={availabilityForm[i].endTime} onChange={e => {
                const updated = [...availabilityForm];
                updated[i] = { ...updated[i], endTime: e.target.value };
                setAvailabilityForm(updated);
              }} className="w-28 h-8 text-xs" />
            </div>
          ))}
          <Button className="bg-[var(--color-primary)] text-white rounded-xl mt-4" disabled={updateProfile.loading} onClick={() => saveSettings('availability')}><Save className="h-4 w-4 mr-2" />Guardar horarios</Button>
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><CreditCard className="h-5 w-5 text-[var(--color-primary)]" /> Métodos de pago aceptados</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {paymentMethods.map((m, i) => (
            <label key={m} className="flex items-center gap-2">
              <input type="checkbox" checked={paymentChecked[i]} onChange={e => {
                const updated = [...paymentChecked];
                updated[i] = e.target.checked;
                setPaymentChecked(updated);
              }} className="rounded" />
              <span className="text-sm">{m}</span>
            </label>
          ))}
          <Button className="bg-[var(--color-primary)] text-white rounded-xl mt-4" disabled={updateProfile.loading} onClick={() => saveSettings('payment_methods')}><Save className="h-4 w-4 mr-2" />Guardar métodos</Button>
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bell className="h-5 w-5 text-[var(--color-primary)]" /> Notificaciones</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {notifications.map((n, i) => (
            <label key={n} className="flex items-center justify-between">
              <span className="text-sm">{n}</span>
              <input type="checkbox" checked={notifChecked[i]} onChange={e => {
                const updated = [...notifChecked];
                updated[i] = e.target.checked;
                setNotifChecked(updated);
              }} className="rounded" />
            </label>
          ))}
          <Button className="bg-[var(--color-primary)] text-white rounded-xl mt-4" disabled={updateProfile.loading} onClick={() => saveSettings('notifications')}><Save className="h-4 w-4 mr-2" />Guardar notificaciones</Button>
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="h-5 w-5 text-[var(--color-primary)]" /> Datos fiscales</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>Nombre fiscal</Label><Input className="mt-1.5" value={taxForm.name} onChange={e => setTaxForm({...taxForm, name: e.target.value})} /></div>
            <div><Label>RUC / Cédula</Label><Input className="mt-1.5" placeholder="001-150385-0001A" value={taxForm.ruc} onChange={e => setTaxForm({...taxForm, ruc: e.target.value})} /></div>
          </div>
          <div><Label>Dirección fiscal</Label><Input className="mt-1.5" placeholder="Dirección para facturación" value={taxForm.address} onChange={e => setTaxForm({...taxForm, address: e.target.value})} /></div>
          <Button className="bg-[var(--color-primary)] text-white rounded-xl" disabled={updateProfile.loading} onClick={() => saveSettings('tax_data')}><Save className="h-4 w-4 mr-2" />Guardar datos fiscales</Button>
        </CardContent>
      </Card>
    </div>
  );
}
