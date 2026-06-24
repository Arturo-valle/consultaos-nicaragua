import { useToast } from '@/components/ui/toast';
import { useState, useRef } from 'react';
import { FileText, Mic, MicOff, Save, CheckCircle2, Printer, Activity, Plus, Trash2, Loader2 } from 'lucide-react';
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
import { formatDate, getInitials, formatCurrency } from '@/lib/utils';
import type { Appointment, ClinicalNote } from '@/data/types';

type ConsultationAppointment = Appointment & {
  patient?: {
    fullName?: string;
    gender?: string;
    city?: string;
    allergiesSummary?: string;
    chronicConditionsSummary?: string;
    dateOfBirth?: string;
  };
  intake?: {
    symptoms?: string;
    currentMedications?: string;
    familyHistory?: string;
  };
  clinicalNotes?: ClinicalNote[];
};

export default function DoctorConsultation() {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [structuring, setStructuring] = useState(false);
  const [aiDraft, setAiDraft] = useState('');
  
  // MediaRecorder states
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Estados de formularios controlados
  const [note, setNote] = useState({
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
    diagnosisText: '',
    treatmentPlan: '',
    followUpInstructions: ''
  });

  const [vitals, setVitals] = useState({
    heightCm: '',
    weightKg: '',
    temperatureC: '',
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    heartRate: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    notes: ''
  });

  const [prescriptionItems, setPrescriptionItems] = useState<any[]>([
    { medicationName: '', dosage: '', frequency: '', duration: '', route: 'Oral', instructions: '' }
  ]);

  const { data: appointments, loading, error, refetch } = useApi<ConsultationAppointment[]>(
    () => api.getDoctorAppointments({ status: 'in_consultation' }), []
  );
  
  const saveNote = useMutation<any, any>((data) => api.createClinicalNote(data));
  const updateStatus = useMutation<{ id: string; status: string }, any>(({ id, status }) => api.updateAppointmentStatus(id, status));

  const apt = (appointments ?? []).find(a => a.status === 'in_consultation') ?? (appointments ?? [])[0];
  const patientName = apt?.patient?.fullName ?? apt?.patientName ?? 'Paciente';
  const patient = apt?.patient;
  const intake = apt?.intake;
  const clinicalNotes = apt?.clinicalNotes ?? [];

  // ─── LÓGICA DE GRABACIÓN DE AUDIO E IA ──────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        await handleAudioUploadAndTranscription(audioBlob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      toast({ type: "info", title: "Grabando consulta...", message: "Hable con claridad hacia el micrófono." });
    } catch (err: any) {
      toast({ type: "error", title: "Error de micrófono", message: err.message });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop()); // apagar stream del micrófono
      setIsRecording(false);
    }
  };

  const handleAudioUploadAndTranscription = async (blob: Blob) => {
    setTranscribing(true);
    try {
      // 1. Subir audio y obtener transcripción (Workers AI Whisper)
      // El backend autodestruirá el audio de R2 al terminar para privacidad
      const file = new File([blob], "dictation.wav", { type: "audio/wav" });
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await api.uploadFile(file, "audio_note", "private");
      // En este flujo MVP asumimos que el backend procesa el Job de forma integrada.
      // O podemos simular la llamada directa a /api/ai/transcription-jobs:
      const aiRes = await api.uploadFile(file, "audio_note", "private"); // o endpoint directo
      
      // Dado que el endpoint del worker de transcripción recibe el file:
      const transcriptionHeaders: Record<string, string> = {};
      const token = api.getToken();
      if (token) transcriptionHeaders["Authorization"] = `Bearer ${token}`;

      const aiResponse = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8787/api"}/ai/transcription-jobs`, {
        method: "POST",
        headers: transcriptionHeaders,
        body: formData,
        credentials: "include"
      });

      if (!aiResponse.ok) throw new Error("Fallo en la transcripción");
      
      const aiData = await aiResponse.json();
      const text = aiData.data?.transcription || "";
      setAiDraft(text);

      toast({ type: "success", title: "Audio Transcrito", message: "Procediendo a estructurar la nota SOAP..." });
      
      // 2. Estructurar la nota SOAP usando Workers AI Llama
      setStructuring(true);
      const structRes = await api.request<any>("POST", "/ai/clinical-note-draft", { text });
      if (structRes.success && structRes.data) {
        setNote({
          subjective: structRes.data.subjetivo || '',
          objective: structRes.data.objetivo || '',
          assessment: structRes.data.evaluacion || '',
          plan: structRes.data.plan || '',
          diagnosisText: structRes.data.diagnosticoText || '',
          treatmentPlan: structRes.data.tratamientoPlan || '',
          followUpInstructions: structRes.data.followUpInstructions || ''
        });
        toast({ type: "success", title: "Borrador IA Listo", message: "Examine la nota SOAP estructurada antes de aprobar." });
      }
    } catch (err: any) {
      toast({ type: "error", title: "Error en IA", message: err.message });
    } finally {
      setTranscribing(false);
      setStructuring(false);
    }
  };

  // ─── RECETAS MÉDICAS ───────────────────────────────────────
  const handleAddMedication = () => {
    setPrescriptionItems(prev => [...prev, { medicationName: '', dosage: '', frequency: '', duration: '', route: 'Oral', instructions: '' }]);
  };

  const handleRemoveMedication = (index: number) => {
    setPrescriptionItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleMedicationChange = (index: number, field: string, value: string) => {
    setPrescriptionItems(prev => {
      const next = [...prev];
      next[index][field] = value;
      return next;
    });
  };

  // ─── GUARDADO Y APROBACIÓN ─────────────────────────────────
  const handleSaveNote = async (approve = false) => {
    if (!apt) return;

    // Convertir signos vitales a tipos numéricos
    const vitalsPayload = {
      heightCm: vitals.heightCm ? Number(vitals.heightCm) : undefined,
      weightKg: vitals.weightKg ? Number(vitals.weightKg) : undefined,
      temperatureC: vitals.temperatureC ? Number(vitals.temperatureC) : undefined,
      bloodPressureSystolic: vitals.bloodPressureSystolic ? Number(vitals.bloodPressureSystolic) : undefined,
      bloodPressureDiastolic: vitals.bloodPressureDiastolic ? Number(vitals.bloodPressureDiastolic) : undefined,
      heartRate: vitals.heartRate ? Number(vitals.heartRate) : undefined,
      respiratoryRate: vitals.respiratoryRate ? Number(vitals.respiratoryRate) : undefined,
      oxygenSaturation: vitals.oxygenSaturation ? Number(vitals.oxygenSaturation) : undefined,
      notes: vitals.notes || undefined
    };

    // Validar receta
    const activeRxItems = prescriptionItems.filter(item => item.medicationName.trim() !== '');

    const result = await saveNote.execute({
      appointmentId: apt.id,
      noteType: 'initial',
      ...note,
      vitalSigns: vitalsPayload,
      prescriptionItems: activeRxItems,
      aiGenerated: Boolean(aiDraft),
      aiReviewedByDoctor: approve
    });

    if (result) {
      toast({ type: "success", title: approve ? "Nota Aprobada & Cerrada" : "Borrador Guardado" });
      if (approve) {
        await updateStatus.execute({ id: apt.id, status: 'completed' });
      }
      refetch();
    }
  };

  // Imprimir receta e indicaciones clínicas
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-6 flex items-center justify-between">
          <p className="text-sm text-red-700">No se pudo cargar la consulta: {error}</p>
          <Button variant="outline" className="rounded-xl" onClick={refetch}>Reintentar</Button>
        </CardContent>
      </Card>
    );
  }

  if (!apt) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-[var(--color-text-muted)]">
          No hay consultas en curso.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Estilos CSS específicos para la impresión en tamaño carta médica */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            font-family: 'Inter', sans-serif;
            color: #000;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* ─── CONTENEDOR OCULTO DE IMPRESIÓN ─── */}
      <div id="print-area" className="hidden">
        <div className="border-b-2 border-gray-300 pb-4 mb-6">
          <h1 className="text-2xl font-bold text-center">CONSULTAOS NICARAGUA</h1>
          <p className="text-sm text-center text-gray-500">Expediente Médico y Recetario Clínico</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <p className="font-semibold">Médico Responsable:</p>
            <p className="text-gray-700">Dr./Dra. {apt.doctorName || 'Profesional de la Salud'}</p>
            <p className="text-gray-500">Código MINSA: {apt.doctorSpecialty || '—'}</p>
          </div>
          <div>
            <p className="font-semibold">Paciente:</p>
            <p className="text-gray-700">{patientName}</p>
            <p className="text-gray-500">Fecha de Nacimiento: {patient?.dateOfBirth || '—'}</p>
            <p className="text-gray-500">Fecha de Consulta: {formatDate(apt.startAt)}</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Signos Vitales */}
          {Object.values(vitals).some(v => v !== '') && (
            <div className="p-4 bg-gray-50 rounded-lg border">
              <h2 className="text-md font-bold mb-2 flex items-center gap-1.5"><Activity className="h-4 w-4" /> Signos Vitales</h2>
              <div className="grid grid-cols-4 gap-3 text-xs">
                {vitals.weightKg && <p><strong>Peso:</strong> {vitals.weightKg} kg</p>}
                {vitals.heightCm && <p><strong>Talla:</strong> {vitals.heightCm} cm</p>}
                {vitals.temperatureC && <p><strong>Temperatura:</strong> {vitals.temperatureC} °C</p>}
                {vitals.bloodPressureSystolic && <p><strong>PA:</strong> {vitals.bloodPressureSystolic}/{vitals.bloodPressureDiastolic} mmHg</p>}
                {vitals.heartRate && <p><strong>Frecuencia Cardíaca:</strong> {vitals.heartRate} lpm</p>}
                {vitals.oxygenSaturation && <p><strong>SpO2:</strong> {vitals.oxygenSaturation} %</p>}
              </div>
            </div>
          )}

          {/* Nota SOAP */}
          <div className="space-y-4">
            <h2 className="text-md font-bold border-b pb-1">Evaluación Médica (SOAP)</h2>
            {note.subjective && <div><strong className="text-xs text-blue-600 block">S — Subjetivo:</strong><p className="text-sm">{note.subjective}</p></div>}
            {note.objective && <div><strong className="text-xs text-green-600 block">O — Objetivo:</strong><p className="text-sm">{note.objective}</p></div>}
            {note.assessment && <div><strong className="text-xs text-amber-600 block">A — Evaluación:</strong><p className="text-sm">{note.assessment}</p></div>}
            {note.plan && <div><strong className="text-xs text-purple-600 block">P — Plan:</strong><p className="text-sm">{note.plan}</p></div>}
          </div>

          {/* Receta */}
          {prescriptionItems.some(i => i.medicationName !== '') && (
            <div className="border-t pt-4">
              <h2 className="text-md font-bold mb-3">Receta Médica / Indicaciones de Tratamiento</h2>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="py-2">Medicamento</th>
                    <th className="py-2">Dosis</th>
                    <th className="py-2">Frecuencia</th>
                    <th className="py-2">Duración</th>
                    <th className="py-2">Instrucciones</th>
                  </tr>
                </thead>
                <tbody>
                  {prescriptionItems.filter(i => i.medicationName !== '').map((item, idx) => (
                    <tr key={idx} className="border-b">
                      <td className="py-2 font-medium">{item.medicationName}</td>
                      <td className="py-2">{item.dosage}</td>
                      <td className="py-2">{item.frequency}</td>
                      <td className="py-2">{item.duration}</td>
                      <td className="py-2 text-xs text-gray-500">{item.instructions || 'Tomar según indicación.'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {note.followUpInstructions && (
            <div className="p-4 bg-gray-50 rounded-lg border">
              <h3 className="font-semibold text-xs text-gray-700">Instrucciones de Seguimiento:</h3>
              <p className="text-sm mt-1">{note.followUpInstructions}</p>
            </div>
          )}

          <div className="pt-16 mt-20 flex justify-around text-center text-sm border-t-2 border-dashed">
            <div>
              <div className="w-48 border-b mx-auto mb-2"></div>
              <p className="font-medium">Firma y Sello del Médico</p>
              <p className="text-xs text-gray-500">Dr./Dra. {apt.doctorName}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── INTERFAZ DE PANTALLA (NO-PRINT) ─── */}
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="font-heading text-xl font-bold">Consulta en curso</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">{apt.serviceName} — {patientName}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl" onClick={handlePrint}><Printer className="h-4 w-4 mr-1" />Imprimir</Button>
          <Button variant="outline" size="sm" className="rounded-xl text-red-600 border-red-200" disabled={updateStatus.loading} onClick={() => updateStatus.execute({ id: apt.id, status: 'cancelled' })}>Cancelar</Button>
          <Button size="sm" className="bg-[var(--color-primary)] text-white rounded-xl" disabled={updateStatus.loading} onClick={() => handleSaveNote(true)}><CheckCircle2 className="h-4 w-4 mr-1" />Finalizar</Button>
        </div>
      </div>
      {(saveNote.error || updateStatus.error) && <p className="text-sm text-red-600 no-print">{saveNote.error || updateStatus.error}</p>}

      <div className="grid lg:grid-cols-[280px_1fr_280px] gap-4 no-print">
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
          {/* Formulario de Signos Vitales Controlado */}
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Activity className="h-4 w-4 text-[var(--color-primary)]" /> Signos Vitales</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Peso', key: 'weightKg', unit: 'kg' },
                  { label: 'Talla', key: 'heightCm', unit: 'cm' },
                  { label: 'Temp', key: 'temperatureC', unit: '°C' },
                  { label: 'PA Sistólica', key: 'bloodPressureSystolic', unit: 'mmHg' },
                  { label: 'PA Diastólica', key: 'bloodPressureDiastolic', unit: 'mmHg' },
                  { label: 'FC', key: 'heartRate', unit: 'lpm' },
                  { label: 'FR', key: 'respiratoryRate', unit: 'rpm' },
                  { label: 'SpO2', key: 'oxygenSaturation', unit: '%' },
                ].map((v, i) => (
                  <div key={i} className="text-center">
                    <Label className="text-[10px] text-[var(--color-text-muted)]">{v.label}</Label>
                    <Input
                      className="mt-1 h-8 text-center text-xs"
                      placeholder="—"
                      value={(vitals as any)[v.key]}
                      onChange={e => setVitals(prev => ({ ...prev, [v.key]: e.target.value }))}
                      aria-label={`${v.label} ${v.unit}`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* SOAP Note Form */}
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Nota SOAP & Diagnóstico</CardTitle>
                <div className="flex gap-2">
                  {(transcribing || structuring) && <Loader2 className="h-4 w-4 text-[var(--color-primary)] animate-spin" />}
                  <Button
                    size="sm"
                    variant={isRecording ? 'destructive' : 'outline'}
                    className="rounded-xl text-xs h-7"
                    onClick={isRecording ? stopRecording : startRecording}
                  >
                    {isRecording ? <><MicOff className="h-3 w-3 mr-1" /> Detener</> : <><Mic className="h-3 w-3 mr-1" /> Dictar</>}
                  </Button>
                </div>
              </div>
              {isRecording && <div className="flex items-center gap-2 text-xs text-red-600 animate-pulse"><span className="h-2 w-2 rounded-full bg-red-500" /> Grabando audio...</div>}
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-4">
              <div><Label className="text-xs font-medium text-blue-600">S — Subjetivo</Label><Textarea className="mt-1 text-sm min-h-[80px]" placeholder="Lo que el paciente refiere..." value={note.subjective} onChange={e => setNote({ ...note, subjective: e.target.value })} /></div>
              <div><Label className="text-xs font-medium text-green-600">O — Objetivo</Label><Textarea className="mt-1 text-sm min-h-[80px]" placeholder="Hallazgos del examen físico..." value={note.objective} onChange={e => setNote({ ...note, objective: e.target.value })} /></div>
              <div><Label className="text-xs font-medium text-amber-600">A — Evaluación</Label><Textarea className="mt-1 text-sm min-h-[60px]" placeholder="Diagnóstico o impresión clínica..." value={note.assessment} onChange={e => setNote({ ...note, assessment: e.target.value })} /></div>
              <div><Label className="text-xs font-medium text-purple-600">P — Plan</Label><Textarea className="mt-1 text-sm min-h-[80px]" placeholder="Plan de tratamiento, indicaciones..." value={note.plan} onChange={e => setNote({ ...note, plan: e.target.value })} /></div>

              <Separator />
              <div><Label className="text-xs font-medium">Diagnóstico Principal</Label><Input className="mt-1 text-sm" placeholder="Diagnóstico textual" value={note.diagnosisText} onChange={e => setNote({ ...note, diagnosisText: e.target.value })} /></div>
              <div><Label className="text-xs font-medium">Plan de tratamiento</Label><Textarea className="mt-1 text-sm" placeholder="Tratamiento indicado..." value={note.treatmentPlan} onChange={e => setNote({ ...note, treatmentPlan: e.target.value })} /></div>
              <div><Label className="text-xs font-medium">Instrucciones de seguimiento</Label><Textarea className="mt-1 text-sm" placeholder="Próxima cita, cuidados..." value={note.followUpInstructions} onChange={e => setNote({ ...note, followUpInstructions: e.target.value })} /></div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-[var(--color-primary)] text-white rounded-xl" disabled={saveNote.loading} onClick={() => handleSaveNote(false)}><Save className="h-4 w-4 mr-2" />Guardar borrador</Button>
                <Button className="flex-1 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700" disabled={saveNote.loading} onClick={() => handleSaveNote(true)}><CheckCircle2 className="h-4 w-4 mr-2" />Aprobar nota</Button>
              </div>
              <p className="text-[10px] text-center text-[var(--color-text-muted)]">Las notas aprobadas no pueden editarse. Correcciones crean una nueva versión.</p>
            </CardContent>
          </Card>

          {/* Formulario de Receta Controlado */}
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Receta / Indicaciones</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
              <div className="p-3 bg-[var(--color-background)] rounded-xl space-y-2">
                <div className="grid grid-cols-5 gap-2 text-[10px] font-medium text-[var(--color-text-muted)]">
                  <span>Medicamento</span><span>Dosis</span><span>Frecuencia</span><span>Duración</span><span>Acción</span>
                </div>
                {prescriptionItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-5 gap-2 items-center">
                    <Input className="h-8 text-xs" placeholder="Nombre" value={item.medicationName} onChange={e => handleMedicationChange(index, 'medicationName', e.target.value)} />
                    <Input className="h-8 text-xs" placeholder="Dosis" value={item.dosage} onChange={e => handleMedicationChange(index, 'dosage', e.target.value)} />
                    <Input className="h-8 text-xs" placeholder="Cada 8h" value={item.frequency} onChange={e => handleMedicationChange(index, 'frequency', e.target.value)} />
                    <Input className="h-8 text-xs" placeholder="7 días" value={item.duration} onChange={e => handleMedicationChange(index, 'duration', e.target.value)} />
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleRemoveMedication(index)} disabled={prescriptionItems.length === 1}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" className="w-full rounded-xl text-xs" onClick={handleAddMedication}><Plus className="h-3 w-3 mr-1" />Agregar medicamento</Button>
              <Button className="w-full bg-[var(--color-primary)] text-white rounded-xl" onClick={handlePrint}><Printer className="h-4 w-4 mr-2" />Imprimir Receta</Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="border-[var(--color-border)]">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Historial</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
              {clinicalNotes.length === 0 ? <p className="text-xs text-[var(--color-text-muted)]">Sin notas clínicas previas.</p> : clinicalNotes.map(n => (
                <div key={n.id} className="p-3 rounded-xl bg-[var(--color-background)] hover:bg-gray-100 cursor-pointer transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="outline" className="text-[10px]">{n.noteType === 'initial' ? 'Primera consulta' : 'Seguimiento'}</Badge>
                    <span className="text-[10px] text-[var(--color-text-muted)]">{formatDate(n.createdAt)}</span>
                  </div>
                  <p className="text-xs font-medium">{n.diagnosisText}</p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1 line-clamp-2">{n.assessment}</p>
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
