import { useToast } from '@/components/ui/toast';
import { useState } from 'react';
import { FileText, Mic, MicOff, Save, CheckCircle2, Printer, Activity, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import { formatDate, getInitials } from '@/lib/utils';
import type { Appointment, ClinicalNote } from '@/data/types';

type ConsultationAppointment = Appointment & {
  patient?: {
    fullName?: string;
    gender?: string;
    city?: string;
    allergiesSummary?: string;
    chronicConditionsSummary?: string;
  };
  intake?: {
    symptoms?: string;
    currentMedications?: string;
    familyHistory?: string;
  };
  clinicalNotes?: ClinicalNote[];
};

export default function DoctorConsultation() {
  const [isRecording, setIsRecording] = useState(false);
  const [aiDraft, setAiDraft] = useState('');
  const [note, setNote] = useState({ subjective: '', objective: '', assessment: '', plan: '', diagnosisText: '', treatmentPlan: '', followUpInstructions: '' });
  const { data: appointments, loading, error, refetch } = useApi<ConsultationAppointment[]>(() => api.getDoctorAppointments({ status: 'in_consultation' }), []);
  const saveNote = useMutation<any, any>((data) => api.createClinicalNote(data));
  const updateStatus = useMutation<{ id: string; status: string }, any>(({ id, status }) => api.updateAppointmentStatus(id, status));

  const apt = (appointments ?? []).find(a => a.status === 'in_consultation') ?? (appointments ?? [])[0];
  const patientName = apt?.patient?.fullName ?? apt?.patientName ?? 'Paciente';
  const patient = apt?.patient;
  const intake = apt?.intake;
  const clinicalNotes = apt?.clinicalNotes ?? [];

  const handleSaveNote = async (approve = false) => {
    if (!apt) return;
    const result = await saveNote.execute({ appointmentId: apt.id, ...note, aiDraft, aiGenerated: Boolean(aiDraft), aiReviewedByDoctor: approve });
    if (result && approve) await updateStatus.execute({ id: apt.id, status: 'completed' });
    if (result) refetch();
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <Card className="border-red-200 bg-red-50"><CardContent className="p-6 flex items-center justify-between"><p className="text-sm text-red-700">No se pudo cargar la consulta: {error}</p><Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button></CardContent></Card>;
  }

  if (!apt) {
    return <Card><CardContent className="p-8 text-center text-sm text-[var(--color-text-muted)]">No hay consultas en curso.</CardContent></Card>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-xl font-bold">Consulta en curso</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">{apt.serviceName} — {patientName}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl"><Printer className="h-4 w-4 mr-1" />Imprimir</Button>
          <Button variant="outline" size="sm" className="rounded-xl text-red-600 border-red-200" disabled={updateStatus.loading} onClick={() => updateStatus.execute({ id: apt.id, status: 'cancelled' })}>Cancelar</Button>
          <Button size="sm" className="bg-[var(--color-primary)] text-white rounded-xl" disabled={updateStatus.loading} onClick={() => updateStatus.execute({ id: apt.id, status: 'completed' })}><CheckCircle2 className="h-4 w-4 mr-1" />Finalizar</Button>
        </div>
      </div>
      {(saveNote.error || updateStatus.error) && <p className="text-sm text-red-600">{saveNote.error || updateStatus.error}</p>}

      <div className="grid lg:grid-cols-[280px_1fr_280px] gap-4">
        <div className="space-y-4">
          <Card className="border-[var(--color-border)]">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold">{getInitials(patientName)}</div>
                <div>
                  <p className="font-medium text-sm">{patientName}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{patient?.gender === 'F' ? 'Femenino' : patient?.gender === 'M' ? 'Masculino' : 'Paciente'} · {patient?.city ?? '—'}</p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-[var(--color-text-muted)]">Motivo</span><span className="font-medium">{apt.chiefComplaintShort}</span></div>
                <Separator />
                {patient?.allergiesSummary ? <div className="p-2 bg-red-50 rounded-xl border border-red-200"><p className="text-red-700 font-medium">⚠ Alergias: {patient.allergiesSummary}</p></div> : <p className="text-[var(--color-text-muted)]">Sin alergias registradas.</p>}
                {patient?.chronicConditionsSummary && <div className="p-2 bg-amber-50 rounded-xl border border-amber-200"><p className="text-amber-700">Crónicas: {patient.chronicConditionsSummary}</p></div>}
              </div>
            </CardContent>
          </Card>

          {intake ? (
            <Card className="border-[var(--color-border)]">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Pre-registro</CardTitle></CardHeader>
              <CardContent className="p-4 pt-0 space-y-2 text-xs">
                <div><span className="text-[var(--color-text-muted)]">Síntomas:</span><p>{intake.symptoms}</p></div>
                <div><span className="text-[var(--color-text-muted)]">Medicamentos:</span><p>{intake.currentMedications}</p></div>
                <div><span className="text-[var(--color-text-muted)]">Antecedentes:</span><p>{intake.familyHistory}</p></div>
              </CardContent>
            </Card>
          ) : <Card><CardContent className="p-4 text-xs text-[var(--color-text-muted)]">No hay pre-registro para esta cita.</CardContent></Card>}
        </div>

        <div className="space-y-4">
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Activity className="h-4 w-4 text-[var(--color-primary)]" /> Signos Vitales</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Peso', value: '—', unit: 'kg' },
                  { label: 'Talla', value: '—', unit: 'cm' },
                  { label: 'Temp', value: '—', unit: '°C' },
                  { label: 'PA', value: '—', unit: 'mmHg' },
                  { label: 'FC', value: '—', unit: 'lpm' },
                  { label: 'FR', value: '—', unit: 'rpm' },
                  { label: 'SpO2', value: '—', unit: '%' },
                ].map((v, i) => (
                  <div key={i} className="text-center">
                    <Label className="text-[10px] text-[var(--color-text-muted)]">{v.label}</Label>
                    <Input className="mt-1 h-8 text-center text-xs" placeholder={v.value} aria-label={`${v.label} ${v.unit}`} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Nota Clínica SOAP</CardTitle>
                <Button size="sm" variant={isRecording ? 'destructive' : 'outline'} className="rounded-xl text-xs h-7" onClick={() => { setIsRecording(!isRecording); setAiDraft(isRecording ? aiDraft : 'Dictado en curso...'); }}>
                  {isRecording ? <><MicOff className="h-3 w-3 mr-1" /> Detener</> : <><Mic className="h-3 w-3 mr-1" /> Dictar</>}
                </Button>
              </div>
              {isRecording && <div className="flex items-center gap-2 text-xs text-red-600"><span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" /> Grabando audio...</div>}
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-4">
              <div><Label className="text-xs font-medium text-blue-600">S — Subjetivo</Label><Textarea className="mt-1 text-sm min-h-[80px]" placeholder="Lo que el paciente refiere..." value={note.subjective} onChange={e => setNote({ ...note, subjective: e.target.value })} /></div>
              <div><Label className="text-xs font-medium text-green-600">O — Objetivo</Label><Textarea className="mt-1 text-sm min-h-[80px]" placeholder="Hallazgos del examen físico..." value={note.objective} onChange={e => setNote({ ...note, objective: e.target.value })} /></div>
              <div><Label className="text-xs font-medium text-amber-600">A — Evaluación</Label><Textarea className="mt-1 text-sm min-h-[60px]" placeholder="Diagnóstico o impresión clínica..." value={note.assessment} onChange={e => setNote({ ...note, assessment: e.target.value })} /></div>
              <div><Label className="text-xs font-medium text-purple-600">P — Plan</Label><Textarea className="mt-1 text-sm min-h-[80px]" placeholder="Plan de tratamiento, indicaciones..." value={note.plan} onChange={e => setNote({ ...note, plan: e.target.value })} /></div>

              <Separator />
              <div><Label className="text-xs font-medium">Diagnóstico</Label><Input className="mt-1 text-sm" placeholder="Diagnóstico textual" value={note.diagnosisText} onChange={e => setNote({ ...note, diagnosisText: e.target.value })} /></div>
              <div><Label className="text-xs font-medium">Plan de tratamiento</Label><Textarea className="mt-1 text-sm" placeholder="Tratamiento indicado..." value={note.treatmentPlan} onChange={e => setNote({ ...note, treatmentPlan: e.target.value })} /></div>
              <div><Label className="text-xs font-medium">Instrucciones de seguimiento</Label><Textarea className="mt-1 text-sm" placeholder="Próxima cita, cuidados..." value={note.followUpInstructions} onChange={e => setNote({ ...note, followUpInstructions: e.target.value })} /></div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-[var(--color-primary)] text-white rounded-xl" disabled={saveNote.loading} onClick={() => handleSaveNote(false)}><Save className="h-4 w-4 mr-2" />Guardar borrador</Button>
                <Button className="flex-1 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700" disabled={saveNote.loading} onClick={() => handleSaveNote(true)}><CheckCircle2 className="h-4 w-4 mr-2" />Aprobar nota</Button>
              </div>
              <p className="text-[10px] text-center text-[var(--color-text-muted)]">Las notas aprobadas no pueden editarse. Correcciones crean una nueva versión.</p>
            </CardContent>
          </Card>

          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Receta / Indicaciones</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
              <div className="p-3 bg-[var(--color-background)] rounded-xl space-y-2">
                <div className="grid grid-cols-5 gap-2 text-[10px] font-medium text-[var(--color-text-muted)]">
                  <span>Medicamento</span><span>Dosis</span><span>Frecuencia</span><span>Duración</span><span>Vía</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  <Input className="h-8 text-xs" placeholder="Nombre" />
                  <Input className="h-8 text-xs" placeholder="Dosis" />
                  <Input className="h-8 text-xs" placeholder="Cada 8h" />
                  <Input className="h-8 text-xs" placeholder="7 días" />
                  <Input className="h-8 text-xs" placeholder="Oral" />
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full rounded-xl text-xs"><Plus className="h-3 w-3 mr-1" />Agregar medicamento</Button>
              <div><Label className="text-xs">Indicaciones generales</Label><Textarea className="mt-1 text-sm" placeholder="Instrucciones adicionales..." /></div>
              <Button className="w-full bg-[var(--color-primary)] text-white rounded-xl"><Printer className="h-4 w-4 mr-2" />Imprimir receta</Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Historial</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
              {clinicalNotes.length === 0 ? <p className="text-xs text-[var(--color-text-muted)]">Sin notas clínicas previas.</p> : clinicalNotes.map(note => (
                <div key={note.id} className="p-3 rounded-xl bg-[var(--color-background)] hover:bg-gray-100 cursor-pointer transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="outline" className="text-[10px]">{note.noteType === 'initial' ? 'Primera consulta' : 'Seguimiento'}</Badge>
                    <span className="text-[10px] text-[var(--color-text-muted)]">{formatDate(note.createdAt)}</span>
                  </div>
                  <p className="text-xs font-medium">{note.diagnosisText}</p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1 line-clamp-2">{note.assessment}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Documentos</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="p-4 border-2 border-dashed border-[var(--color-border)] rounded-xl text-center">
                <FileText className="h-6 w-6 text-[var(--color-text-muted)] mx-auto mb-2" />
                <p className="text-xs text-[var(--color-text-muted)]">Arrastrar archivos</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
