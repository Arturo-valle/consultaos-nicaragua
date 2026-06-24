import { useToast } from '@/components/ui/toast';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Check, Upload, AlertCircle, Loader2, FileText, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { useApi, useMutation } from '@/lib/hooks';
import type { Appointment, IntakeForm } from '@/data/types';

const steps = [
  { id: 1, label: 'Motivo', description: '¿Por qué necesitás la consulta?' },
  { id: 2, label: 'Antecedentes', description: 'Tu historial médico' },
  { id: 3, label: 'Medicamentos', description: 'Medicación actual y alergias' },
  { id: 4, label: 'Archivos', description: 'Documentos médicos adjuntos' },
  { id: 5, label: 'Consentimiento', description: 'Autorización y confirmación' },
];

type IntakePayload = Omit<IntakeForm, 'id' | 'appointmentId' | 'completedAt'>;

export default function PatientPreRegistration() {
  const { appointmentId } = useParams();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(appointmentId ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  
  const [form, setForm] = useState<IntakePayload>({
    reasonForVisit: '',
    symptoms: '',
    symptomStartedAt: '',
    currentMedications: '',
    allergies: '',
    chronicConditions: '',
    pastSurgeries: '',
    familyHistory: '',
    pregnancyStatus: '',
    consentAccepted: false,
  });

  const { data: appointments, loading, error, refetch } = useApi<Appointment[]>(() => api.getPatientAppointments(), []);
  const submitMutation = useMutation<{ appointmentId: string; data: IntakePayload }, any>(({ appointmentId, data }) => api.submitIntake(appointmentId, data));

  const eligibleAppointments = (appointments ?? []).filter(a => ['confirmed', 'requested'].includes(a.status));
  const activeAppointmentId = selectedAppointmentId || appointmentId || eligibleAppointments[0]?.id || '';

  const updateForm = (field: keyof IntakePayload, value: string | boolean | number) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadFile(file, 'medical_document', 'doctor_patient_shared');
      if (res.success && res.data) {
        setUploadedFiles(prev => [...prev, res.data]);
        toast({ type: 'success', title: 'Archivo subido', message: `Se cargó ${file.name} correctamente.` });
      }
    } catch (err: any) {
      toast({ type: 'error', title: 'Error al subir', message: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = async (id: string) => {
    try {
      const res = await api.request<any>('DELETE', `/files/${id}`);
      if (res.success) {
        setUploadedFiles(prev => prev.filter(f => f.id !== id));
        toast({ type: 'success', title: 'Archivo eliminado', message: 'El archivo se eliminó de R2.' });
      }
    } catch (err: any) {
      toast({ type: 'error', title: 'Error al eliminar', message: err.message });
    }
  };

  const handleSubmit = async () => {
    if (!activeAppointmentId || !form.consentAccepted) return;
    const result = await submitMutation.execute({
      appointmentId: activeAppointmentId,
      data: {
        ...form,
        attachedFilesCount: uploadedFiles.length
      }
    });
    if (result) setSubmitted(true);
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-heading text-2xl font-bold">Pre-registro</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Completá tus datos antes de la consulta</p>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-heading text-2xl font-bold">Pre-registro</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Completá tus datos antes de la consulta</p>
        </div>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center text-red-700">
            <AlertCircle className="h-6 w-6 mx-auto mb-3" />
            <p className="text-sm font-medium">No pudimos cargar tus citas</p>
            <p className="text-xs mt-1">{error}</p>
            <Button variant="outline" size="sm" className="mt-2 rounded-xl text-xs" onClick={refetch}>Intentar de nuevo</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!appointmentId && eligibleAppointments.length === 0) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-heading text-2xl font-bold">Pre-registro</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Completá tus datos antes de la consulta</p>
        </div>
        <Card className="border-[var(--color-border)]">
          <CardContent className="p-12 text-center text-[var(--color-text-muted)]">No tenés citas próximas disponibles para pre-registro</CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-heading text-2xl font-bold">Pre-registro</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Completá tus datos antes de la consulta</p>
        </div>
        <Card className="border-[var(--color-primary)]/30 bg-[var(--color-primary)]/5">
          <CardContent className="p-12 text-center">
            <Check className="h-10 w-10 text-[var(--color-primary)] mx-auto mb-3" />
            <p className="text-sm font-medium">Pre-registro enviado correctamente</p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">Tu médico recibirá esta información antes de la consulta.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-heading text-2xl font-bold">Pre-registro</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">Completá tus datos antes de la consulta</p>
      </div>

      {!appointmentId && eligibleAppointments.length > 0 && (
        <Card className="border-[var(--color-border)]">
          <CardContent className="p-4">
            <Label>Cita para pre-registro</Label>
            <SelectTrigger
              className="mt-1.5"
              value={activeAppointmentId}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedAppointmentId(e.target.value)}
            >
              <option value="">Seleccionar cita</option>
              {eligibleAppointments.map(apt => (
                <option key={apt.id} value={apt.id}>
                  {apt.doctorName} — {apt.serviceName}
                </option>
              ))}
            </SelectTrigger>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shrink-0 ${currentStep > s.id ? 'bg-[var(--color-primary)] text-white' : currentStep === s.id ? 'bg-[var(--color-primary)] text-white' : 'bg-gray-200 text-gray-500'}`}>
              {currentStep > s.id ? <Check className="h-4 w-4" /> : s.id}
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${currentStep > s.id ? 'bg-[var(--color-primary)]' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>
      <p className="text-sm font-medium text-[var(--color-primary)]">{steps[currentStep - 1].label}: {steps[currentStep - 1].description}</p>

      <Card className="border-[var(--color-border)]">
        <CardContent className="p-6">
          {currentStep === 1 && (
            <div className="space-y-4">
              <div><Label>Motivo de consulta *</Label><Textarea value={form.reasonForVisit} onChange={e => updateForm('reasonForVisit', e.target.value)} placeholder="Describí brevemente el motivo de tu visita..." className="mt-1.5 min-h-[100px]" /></div>
              <div><Label>Síntomas actuales</Label><Textarea value={form.symptoms} onChange={e => updateForm('symptoms', e.target.value)} placeholder="Describí los síntomas que estás experimentando..." className="mt-1.5" /></div>
              <div><Label>¿Desde cuándo tenés los síntomas?</Label><Input value={form.symptomStartedAt} onChange={e => updateForm('symptomStartedAt', e.target.value)} type="date" className="mt-1.5" /></div>
            </div>
          )}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div><Label>Condiciones médicas crónicas</Label><Textarea value={form.chronicConditions} onChange={e => updateForm('chronicConditions', e.target.value)} placeholder="Diabetes, hipertensión, asma, etc." className="mt-1.5" /></div>
              <div><Label>Cirugías previas</Label><Textarea value={form.pastSurgeries} onChange={e => updateForm('pastSurgeries', e.target.value)} placeholder="Listá cirugías anteriores y fechas aproximadas" className="mt-1.5" /></div>
              <div><Label>Historial familiar</Label><Textarea value={form.familyHistory} onChange={e => updateForm('familyHistory', e.target.value)} placeholder="Enfermedades relevantes en tu familia" className="mt-1.5" /></div>
            </div>
          )}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div><Label>Medicamentos actuales</Label><Textarea value={form.currentMedications} onChange={e => updateForm('currentMedications', e.target.value)} placeholder="Nombre, dosis y frecuencia de cada medicamento" className="mt-1.5" /></div>
              <div><Label>Alergias conocidas</Label><Textarea value={form.allergies} onChange={e => updateForm('allergies', e.target.value)} placeholder="Medicamentos, alimentos u otras sustancias" className="mt-1.5" /></div>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800">Si tenés alergias a medicamentos, asegurate de mencionarlas claramente.</p>
              </div>
            </div>
          )}
          {currentStep === 4 && (
            <div className="space-y-4">
              <input type="file" id="file-upload-input" className="hidden" onChange={handleFileChange} />
              <div
                onClick={() => document.getElementById('file-upload-input')?.click()}
                className="border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-primary)] rounded-xl p-8 text-center cursor-pointer transition-colors"
              >
                {uploading ? (
                  <Loader2 className="h-8 w-8 text-[var(--color-primary)] mx-auto mb-3 animate-spin" />
                ) : (
                  <Upload className="h-8 w-8 text-[var(--color-text-muted)] mx-auto mb-3" />
                )}
                <p className="text-sm font-medium">Arrastrá archivos aquí o hacé click</p>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">Resultados de laboratorio, imágenes, recetas previas</p>
                <Button variant="outline" size="sm" className="mt-4 rounded-xl" onClick={e => e.stopPropagation()}>Seleccionar archivos</Button>
              </div>
              <p className="text-xs text-[var(--color-text-muted)]">Formatos: PDF, JPG, PNG. Máximo 10MB por archivo.</p>

              {/* Lista de archivos subidos */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2 mt-4">
                  <Label className="text-xs font-semibold">Archivos cargados ({uploadedFiles.length})</Label>
                  {uploadedFiles.map(file => (
                    <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-[var(--color-border)]">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[var(--color-primary)]" />
                        <span className="text-xs font-medium truncate max-w-[200px]">{file.fileName}</span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => handleRemoveFile(file.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="p-4 bg-[var(--color-background)] rounded-xl">
                <h4 className="font-medium text-sm mb-2">Consentimiento de tratamiento de datos</h4>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  Autorizo el tratamiento de mis datos médicos y personales para la prestación de servicios de salud a través de la plataforma ConsultaOS. Mis datos serán tratados con confidencialidad según la legislación vigente.
                </p>
              </div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={form.consentAccepted} onChange={e => updateForm('consentAccepted', e.target.checked)} className="mt-1 rounded border-gray-300" />
                <span className="text-sm">Acepto el consentimiento de tratamiento de datos médicos *</span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" className="mt-1 rounded border-gray-300" />
                <span className="text-sm">Acepto los términos y condiciones de uso de la plataforma</span>
              </label>
              {submitMutation.error && <p className="text-sm text-red-600">{submitMutation.error}</p>}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => setCurrentStep(s => Math.max(1, s - 1))} disabled={currentStep === 1} className="rounded-xl">
          <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
        </Button>
        {currentStep < 5 ? (
          <Button onClick={() => setCurrentStep(s => Math.min(5, s + 1))} className="bg-[var(--color-primary)] text-white rounded-xl">
            Siguiente <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <Button className="bg-[var(--color-primary)] text-white rounded-xl px-8" disabled={!form.consentAccepted || submitMutation.loading || !activeAppointmentId} onClick={handleSubmit}>
            {submitMutation.loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />} Enviar Pre-registro
          </Button>
        )}
      </div>
    </div>
  );
}
