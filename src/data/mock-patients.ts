import type { Patient, Appointment, Payment, ClinicalNote, Prescription, IntakeForm, VitalSigns, Notification, FinanceSummary, AuditLog } from './types';

// ============================================================
// PATIENTS
// ============================================================
export const patients: Patient[] = [
  {
    id: 'p1', userId: 'up1', fullName: 'María Concepción López', dateOfBirth: '1985-03-15',
    gender: 'F', phone: '50588112233', email: 'maria.lopez@email.com',
    address: 'Residencial Las Colinas, Casa 25', city: 'Managua',
    bloodType: 'O+', allergiesSummary: 'Penicilina', chronicConditionsSummary: 'Hipertensión controlada',
    familyMembers: [
      { id: 'fm1', fullName: 'Sofía López Martínez', relationship: 'Hija', dateOfBirth: '2018-07-20', gender: 'F' },
      { id: 'fm2', fullName: 'Carlos López Martínez', relationship: 'Hijo', dateOfBirth: '2020-11-05', gender: 'M' },
    ],
  },
  {
    id: 'p2', userId: 'up2', fullName: 'Carolina Reyes Solano', dateOfBirth: '1990-08-22',
    gender: 'F', phone: '50588223344', email: 'carolina.reyes@email.com',
    address: 'Barrio San Juan, 3c al este', city: 'Managua',
    bloodType: 'A+', allergiesSummary: 'Ninguna conocida', chronicConditionsSummary: 'Ninguna',
    familyMembers: [],
  },
  {
    id: 'p3', userId: 'up3', fullName: 'Laura Montoya Gutiérrez', dateOfBirth: '1978-12-01',
    gender: 'F', phone: '50588334455', email: 'laura.montoya@email.com',
    address: 'Villa Fontana, Etapa III', city: 'Managua',
    bloodType: 'B-', allergiesSummary: 'Sulfas, Ibuprofeno', chronicConditionsSummary: 'Diabetes tipo 2',
    familyMembers: [
      { id: 'fm3', fullName: 'Roberto Montoya', relationship: 'Esposo', dateOfBirth: '1975-05-10', gender: 'M' },
    ],
  },
  {
    id: 'p4', userId: 'up4', fullName: 'Jorge Iván Pérez Campos', dateOfBirth: '1965-06-18',
    gender: 'M', phone: '50588445566', email: 'jorge.perez@email.com',
    address: 'Altamira, 10 al sur del Semáforo', city: 'Managua',
    bloodType: 'AB+', allergiesSummary: 'Mariscos', chronicConditionsSummary: 'Hipertensión, Diabetes tipo 2',
    familyMembers: [],
  },
];

// ============================================================
// APPOINTMENTS — today is 2026-06-16
// ============================================================
export const appointments: Appointment[] = [
  // Today's appointments for Dr. García (d1)
  { id: 'apt1', doctorId: 'd1', patientId: 'p1', serviceId: 'sv3', locationId: 'l1', startAt: '2026-06-16T08:00:00', endAt: '2026-06-16T08:30:00', timezone: 'America/Managua', status: 'completed', modality: 'in_person', chiefComplaintShort: 'Control de crecimiento', priceSnapshot: 600, currency: 'NIO', source: 'directory', createdAt: '2026-06-14T10:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta Pediátrica', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Sofía López Martínez' },
  { id: 'apt2', doctorId: 'd1', patientId: 'p2', serviceId: 'sv1', locationId: 'l1', startAt: '2026-06-16T09:00:00', endAt: '2026-06-16T09:30:00', timezone: 'America/Managua', status: 'in_consultation', modality: 'in_person', chiefComplaintShort: 'Fiebre y tos desde hace 3 días', priceSnapshot: 500, currency: 'NIO', source: 'directory', createdAt: '2026-06-15T08:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta General', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Carolina Reyes Solano' },
  { id: 'apt3', doctorId: 'd1', patientId: 'p3', serviceId: 'sv2', locationId: 'l1', startAt: '2026-06-16T10:00:00', endAt: '2026-06-16T10:20:00', timezone: 'America/Managua', status: 'confirmed', modality: 'in_person', chiefComplaintShort: 'Revisión de resultados de laboratorio', priceSnapshot: 350, currency: 'NIO', source: 'directory', createdAt: '2026-06-14T15:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta de Seguimiento', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Laura Montoya Gutiérrez' },
  { id: 'apt4', doctorId: 'd1', patientId: 'p4', serviceId: 'sv4', locationId: 'l1', startAt: '2026-06-16T11:00:00', endAt: '2026-06-16T11:20:00', timezone: 'America/Managua', status: 'confirmed', modality: 'virtual', chiefComplaintShort: 'Dolor de cabeza recurrente', priceSnapshot: 400, currency: 'NIO', source: 'directory', createdAt: '2026-06-15T12:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta Virtual', locationName: 'Virtual', patientName: 'Jorge Iván Pérez Campos' },
  { id: 'apt5', doctorId: 'd1', patientId: 'p1', serviceId: 'sv3', locationId: 'l1', startAt: '2026-06-16T14:00:00', endAt: '2026-06-16T14:30:00', timezone: 'America/Managua', status: 'requested', modality: 'in_person', chiefComplaintShort: 'Vacunación pendiente', priceSnapshot: 600, currency: 'NIO', source: 'directory', createdAt: '2026-06-16T06:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta Pediátrica', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Carlos López Martínez' },
  { id: 'apt6', doctorId: 'd1', patientId: 'p2', serviceId: 'sv1', locationId: 'l1', startAt: '2026-06-16T15:00:00', endAt: '2026-06-16T15:30:00', timezone: 'America/Managua', status: 'confirmed', modality: 'in_person', chiefComplaintShort: 'Dolor abdominal', priceSnapshot: 500, currency: 'NIO', source: 'directory', createdAt: '2026-06-15T20:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta General', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Carolina Reyes Solano' },
  // Past appointments
  { id: 'apt7', doctorId: 'd1', patientId: 'p1', serviceId: 'sv3', locationId: 'l1', startAt: '2026-06-09T08:00:00', endAt: '2026-06-09T08:30:00', timezone: 'America/Managua', status: 'completed', modality: 'in_person', chiefComplaintShort: 'Control de peso y talla', priceSnapshot: 600, currency: 'NIO', source: 'directory', createdAt: '2026-06-07T10:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta Pediátrica', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Sofía López Martínez' },
  { id: 'apt8', doctorId: 'd2', patientId: 'p4', serviceId: 'sv6', locationId: 'l1', startAt: '2026-06-10T10:00:00', endAt: '2026-06-10T10:45:00', timezone: 'America/Managua', status: 'completed', modality: 'in_person', chiefComplaintShort: 'Revisión cardiovascular anual', priceSnapshot: 1000, currency: 'NIO', source: 'directory', createdAt: '2026-06-08T09:00:00Z', doctorName: 'Dr. Carlos Alberto Martínez Rivera', doctorAvatar: '', doctorSpecialty: 'Cardiología', serviceName: 'Valoración Cardiológica', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Jorge Iván Pérez Campos' },
  // Tomorrow
  { id: 'apt9', doctorId: 'd1', patientId: 'p3', serviceId: 'sv1', locationId: 'l1', startAt: '2026-06-17T09:00:00', endAt: '2026-06-17T09:30:00', timezone: 'America/Managua', status: 'confirmed', modality: 'in_person', chiefComplaintShort: 'Revisión general', priceSnapshot: 500, currency: 'NIO', source: 'directory', createdAt: '2026-06-15T10:00:00Z', doctorName: 'Dra. María Elena García López', doctorAvatar: '', doctorSpecialty: 'Pediatría', serviceName: 'Consulta General', locationName: 'Consultorio Centro Médico Vivian Pellas', patientName: 'Laura Montoya Gutiérrez' },
];

// ============================================================
// PAYMENTS
// ============================================================
export const payments: Payment[] = [
  { id: 'pay1', appointmentId: 'apt1', doctorId: 'd1', patientId: 'p1', amount: 600, currency: 'NIO', paymentMethod: 'cash', paymentStatus: 'paid', paidAt: '2026-06-16T08:35:00Z', notes: '', createdAt: '2026-06-16T08:35:00Z', patientName: 'Sofía López Martínez', serviceName: 'Consulta Pediátrica' },
  { id: 'pay2', appointmentId: 'apt7', doctorId: 'd1', patientId: 'p1', amount: 600, currency: 'NIO', paymentMethod: 'transfer', paymentStatus: 'paid', paidAt: '2026-06-09T08:40:00Z', notes: '', createdAt: '2026-06-09T08:40:00Z', patientName: 'Sofía López Martínez', serviceName: 'Consulta Pediátrica' },
  { id: 'pay3', appointmentId: 'apt8', doctorId: 'd2', patientId: 'p4', amount: 1000, currency: 'NIO', paymentMethod: 'card_external', paymentStatus: 'paid', paidAt: '2026-06-10T10:50:00Z', notes: 'Tarjeta BAC', createdAt: '2026-06-10T10:50:00Z', patientName: 'Jorge Iván Pérez Campos', serviceName: 'Valoración Cardiológica' },
  { id: 'pay4', appointmentId: 'apt2', doctorId: 'd1', patientId: 'p2', amount: 500, currency: 'NIO', paymentMethod: 'pending', paymentStatus: 'pending', notes: '', createdAt: '2026-06-16T09:00:00Z', patientName: 'Carolina Reyes Solano', serviceName: 'Consulta General' },
  { id: 'pay5', appointmentId: 'apt3', doctorId: 'd1', patientId: 'p3', amount: 350, currency: 'NIO', paymentMethod: 'cash', paymentStatus: 'pending', notes: '', createdAt: '2026-06-16T10:00:00Z', patientName: 'Laura Montoya Gutiérrez', serviceName: 'Consulta de Seguimiento' },
];

// ============================================================
// CLINICAL NOTES
// ============================================================
export const clinicalNotes: ClinicalNote[] = [
  {
    id: 'cn1', appointmentId: 'apt1', noteType: 'initial',
    subjective: 'Madre refiere que la niña come bien, duerme 10 horas. Sin síntomas de alarma.',
    objective: 'Peso: 14.2 kg (percentil 65). Talla: 98 cm (percentil 70). T: 36.5°C. FC: 92 lpm. PA: 90/60 mmHg. Examen físico normal.',
    assessment: 'Niña sana, desarrollo adecuado para la edad.',
    plan: 'Continuar con alimentación balanceada. Próximo control en 3 meses. Vacuna pendiente.',
    diagnosisText: 'Control de crecimiento - paciente sana',
    treatmentPlan: 'Alimentación balanceada, actividad física, control periódico',
    patientEducation: 'Importancia de la alimentación variada y actividad física diaria',
    followUpInstructions: 'Próximo control en 3 meses. Traer carnet de vacunación.',
    aiGenerated: false, aiReviewedByDoctor: false,
    doctorApprovedAt: '2026-06-16T08:45:00Z', lockedAt: '2026-06-16T08:45:00Z',
    createdAt: '2026-06-16T08:30:00Z',
  },
  {
    id: 'cn2', appointmentId: 'apt7', noteType: 'initial',
    subjective: 'Madre consulta por control de peso y talla. Niña activa, sin síntomas.',
    objective: 'Peso: 13.8 kg (percentil 60). Talla: 96 cm (percentil 68). T: 36.4°C. FC: 88 lpm.',
    assessment: 'Crecimiento y desarrollo normales.',
    plan: 'Mantener rutina actual. Agregar suplemento de hierro.',
    diagnosisText: 'Control de crecimiento normal',
    treatmentPlan: 'Suplemento de hierro, alimentación rica en hierro',
    patientEducation: 'Alimentos ricos en hierro: frijoles, carne roja, espinaca',
    followUpInstructions: 'Próximo control en 1 mes para evaluar suplemento.',
    aiGenerated: false, aiReviewedByDoctor: false,
    doctorApprovedAt: '2026-06-09T08:50:00Z', lockedAt: '2026-06-09T08:50:00Z',
    createdAt: '2026-06-09T08:35:00Z',
  },
];

// ============================================================
// PRESCRIPTIONS
// ============================================================
export const prescriptions: Prescription[] = [
  {
    id: 'pr1', appointmentId: 'apt1', instructionsGeneral: 'Tomar según indicaciones. Completar todo el tratamiento.',
    status: 'signed', signedAt: '2026-06-16T08:45:00Z',
    items: [
      { id: 'pi1', medicationName: 'Hierro (Sulfato Ferroso)', dosage: '5 ml', frequency: '1 vez al día', duration: '3 meses', route: 'Oral', instructions: 'Tomar con el estómago vacío o con jugo de naranja' },
    ],
  },
];

// ============================================================
// INTAKE FORMS
// ============================================================
export const intakeForms: IntakeForm[] = [
  {
    id: 'if1', appointmentId: 'apt2', reasonForVisit: 'Fiebre y tos persistente',
    symptoms: 'Fiebre de 38.5°C desde hace 3 días, tos seca, congestión nasal. No dificultad respiratoria.',
    symptomStartedAt: '2026-06-13', currentMedications: 'Ninguno',
    allergies: 'Ninguna conocida', chronicConditions: 'Ninguna',
    pastSurgeries: 'Ninguna', familyHistory: 'Asma paterno',
    consentAccepted: true, completedAt: '2026-06-15T09:00:00Z',
  },
  {
    id: 'if2', appointmentId: 'apt3', reasonForVisit: 'Revisión de resultados de laboratorio',
    symptoms: 'Sin síntomas activos. Laboratorios de control por diabetes.',
    currentMedications: 'Metformina 500mg cada 12 horas',
    allergies: 'Sulfas, Ibuprofeno', chronicConditions: 'Diabetes tipo 2',
    pastSurgeries: 'Cesárea 2018', familyHistory: 'Diabetes materna, hipertensión paterna',
    consentAccepted: true, completedAt: '2026-06-15T16:00:00Z',
  },
];

// ============================================================
// VITAL SIGNS
// ============================================================
export const vitalSigns: VitalSigns[] = [
  { id: 'vs1', heightCm: 98, weightKg: 14.2, temperatureC: 36.5, bloodPressureSystolic: 90, bloodPressureDiastolic: 60, heartRate: 92, respiratoryRate: 22, oxygenSaturation: 98 },
  { id: 'vs2', heightCm: 96, weightKg: 13.8, temperatureC: 36.4, bloodPressureSystolic: 88, bloodPressureDiastolic: 58, heartRate: 88, respiratoryRate: 20, oxygenSaturation: 99 },
];

// ============================================================
// FINANCE SUMMARY
// ============================================================
export const financeSummary: FinanceSummary = {
  totalToday: 1100,
  totalWeek: 4200,
  totalMonth: 18500,
  consultationsToday: 3,
  newPatientsToday: 1,
  pendingPayments: 850,
  noShows: 0,
  cancelledToday: 0,
  byMethod: [
    { method: 'Efectivo', amount: 600, count: 1 },
    { method: 'Transferencia', amount: 600, count: 1 },
    { method: 'Tarjeta', amount: 1000, count: 1 },
    { method: 'Pendiente', amount: 850, count: 2 },
  ],
  dailyRevenue: [
    { date: '2026-06-10', amount: 2200 },
    { date: '2026-06-11', amount: 1800 },
    { date: '2026-06-12', amount: 3100 },
    { date: '2026-06-13', amount: 2500 },
    { date: '2026-06-14', amount: 1900 },
    { date: '2026-06-15', amount: 2800 },
    { date: '2026-06-16', amount: 1100 },
  ],
  averageTicket: 550,
  platformCommission: 0,
};

// ============================================================
// NOTIFICATIONS
// ============================================================
export const notifications: Notification[] = [
  { id: 'n1', type: 'appointment_request', title: 'Nueva solicitud de cita', body: 'Carlos López Martínez solicita cita para hoy a las 2:00 PM', dataJson: '{"appointmentId":"apt5"}', createdAt: '2026-06-16T06:05:00Z' },
  { id: 'n2', type: 'appointment_confirmed', title: 'Cita confirmada', body: 'Laura Montoya confirmó su cita de las 10:00 AM', dataJson: '{"appointmentId":"apt3"}', createdAt: '2026-06-16T07:00:00Z' },
  { id: 'n3', type: 'intake_completed', title: 'Pre-registro completado', body: 'Carolina Reyes completó su pre-registro para la cita de las 9:00 AM', dataJson: '{"appointmentId":"apt2"}', readAt: '2026-06-16T08:00:00Z', createdAt: '2026-06-15T09:30:00Z' },
  { id: 'n4', type: 'payment_received', title: 'Pago recibido', body: 'Pago de C$600 recibido de Sofía López Martínez', dataJson: '{"paymentId":"pay1"}', createdAt: '2026-06-16T08:35:00Z' },
  { id: 'n5', type: 'review_posted', title: 'Nueva reseña', body: 'María C. dejó una reseña de 5 estrellas', dataJson: '{"reviewId":"r1"}', readAt: '2026-06-16T10:00:00Z', createdAt: '2026-06-16T10:00:00Z' },
];

// ============================================================
// AUDIT LOGS
// ============================================================
export const auditLogs: AuditLog[] = [
  { id: 'al1', actorUserId: 'u1', actorName: 'Dra. García', entityType: 'clinical_note', entityId: 'cn1', action: 'approve', reason: 'Nota clínica aprobada', createdAt: '2026-06-16T08:45:00Z' },
  { id: 'al2', actorUserId: 'u1', actorName: 'Dra. García', entityType: 'prescription', entityId: 'pr1', action: 'sign', reason: 'Receta firmada', createdAt: '2026-06-16T08:45:00Z' },
  { id: 'al3', actorUserId: 'admin1', actorName: 'Admin', entityType: 'doctor', entityId: 'd1', action: 'verify', reason: 'Credenciales verificadas', createdAt: '2025-01-15T10:00:00Z' },
  { id: 'al4', actorUserId: 'admin1', actorName: 'Admin', entityType: 'doctor', entityId: 'd2', action: 'verify', reason: 'Credenciales verificadas', createdAt: '2025-01-15T10:30:00Z' },
  { id: 'al5', actorUserId: 'up1', actorName: 'María López', entityType: 'appointment', entityId: 'apt1', action: 'book', reason: 'Cita agendada desde directorio', createdAt: '2026-06-14T10:00:00Z' },
];
