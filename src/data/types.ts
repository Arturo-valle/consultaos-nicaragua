// ============================================================
// ConsultaOS Nicaragua — Mock Data
// ============================================================

export interface Doctor {
  id: string;
  userId: string;
  publicSlug: string;
  displayName: string;
  professionalTitle: string;
  bio: string;
  yearsExperience: number;
  minsaCode: string;
  verificationStatus: 'pending' | 'verified' | 'rejected' | 'suspended';
  avatarUrl: string;
  coverImageUrl: string;
  defaultConsultationPrice: number;
  currency: 'NIO' | 'USD';
  acceptsOnlineBooking: boolean;
  acceptsInPerson: boolean;
  acceptsVirtual: boolean;
  whatsappNumber: string;
  rating: number;
  reviewCount: number;
  specialties: string[];
  locations: Location[];
  services: Service[];
  articles: ContentPost[];
}

export interface Location {
  id: string;
  clinicName: string;
  address: string;
  city: string;
  googleMapsUrl: string;
  phone: string;
  roomOrFloor: string;
  isPrimary: boolean;
  instructions: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  currency: 'NIO' | 'USD';
  modality: 'in_person' | 'virtual' | 'both';
  isActive: boolean;
}

export interface Patient {
  id: string;
  userId: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'M' | 'F' | 'Otro';
  phone: string;
  email: string;
  address: string;
  city: string;
  bloodType?: string;
  allergiesSummary?: string;
  chronicConditionsSummary?: string;
  familyMembers: FamilyMember[];
}

export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: string;
  dateOfBirth: string;
  gender: 'M' | 'F' | 'Otro';
  phone?: string;
  notes?: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientId: string;
  familyMemberId?: string;
  serviceId: string;
  locationId: string;
  startAt: string;
  endAt: string;
  timezone: string;
  status: 'requested' | 'confirmed' | 'checked_in' | 'in_consultation' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';
  modality: 'in_person' | 'virtual';
  chiefComplaintShort: string;
  priceSnapshot: number;
  currency: 'NIO' | 'USD';
  source: 'directory' | 'doctor_manual' | 'admin' | 'referral';
  cancellationReason?: string;
  rescheduledFromId?: string;
  createdAt: string;
  // Joined data
  doctorName?: string;
  doctorAvatar?: string;
  doctorSpecialty?: string;
  serviceName?: string;
  locationName?: string;
  patientName?: string;
}

export interface ClinicalNote {
  id: string;
  appointmentId: string;
  noteType: 'initial' | 'follow_up' | 'procedure' | 'evolution' | 'other';
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  diagnosisText: string;
  treatmentPlan: string;
  patientEducation: string;
  followUpInstructions: string;
  aiGenerated: boolean;
  aiReviewedByDoctor: boolean;
  doctorApprovedAt?: string;
  lockedAt?: string;
  createdAt: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  instructionsGeneral: string;
  status: 'draft' | 'signed' | 'cancelled';
  signedAt?: string;
  items: PrescriptionItem[];
}

export interface PrescriptionItem {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
  instructions: string;
}

export interface Payment {
  id: string;
  appointmentId: string;
  doctorId: string;
  patientId: string;
  amount: number;
  currency: 'NIO' | 'USD';
  paymentMethod: 'cash' | 'transfer' | 'card_external' | 'pending' | 'courtesy' | 'other';
  paymentStatus: 'pending' | 'paid' | 'partial' | 'refunded' | 'cancelled';
  paidAt?: string;
  notes?: string;
  createdAt: string;
  patientName?: string;
  serviceName?: string;
}

export interface IntakeForm {
  id: string;
  appointmentId: string;
  reasonForVisit: string;
  symptoms: string;
  symptomStartedAt?: string;
  currentMedications: string;
  allergies: string;
  chronicConditions: string;
  pastSurgeries: string;
  familyHistory: string;
  pregnancyStatus?: string;
  consentAccepted: boolean;
  completedAt?: string;
  attachedFilesCount?: number;
}

export interface VitalSigns {
  id: string;
  heightCm?: number;
  weightKg?: number;
  temperatureC?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  notes?: string;
}

export interface Review {
  id: string;
  doctorId: string;
  patientId: string;
  rating: number;
  comment: string;
  status: 'pending' | 'published' | 'rejected';
  createdAt: string;
  patientName?: string;
}

export interface ContentPost {
  id: string;
  doctorId: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverFileId?: string;
  specialtyId?: string;
  status: 'draft' | 'published' | 'archived';
  publishedAt?: string;
  createdAt: string;
  doctorName?: string;
  doctorAvatar?: string;
}

export interface Specialty {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
  doctorCount: number;
}

export interface AuditLog {
  id: string;
  actorUserId: string;
  actorName?: string;
  targetUserId?: string;
  entityType: string;
  entityId: string;
  action: string;
  reason?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  dataJson?: string;
  readAt?: string;
  createdAt: string;
}

export interface FinanceSummary {
  totalToday: number;
  totalWeek: number;
  totalMonth: number;
  consultationsToday: number;
  newPatientsToday: number;
  pendingPayments: number;
  noShows: number;
  cancelledToday: number;
  byMethod: { method: string; amount: number; count: number }[];
  dailyRevenue: { date: string; amount: number }[];
  averageTicket: number;
  platformCommission: number;
}

// ─── API payload types ──────────────────────────────────────
export interface PatientDashboardData {
  upcomingAppointments: Appointment[];
  recentDocuments: any[];
  notificationCount: number;
}

export interface DoctorDashboardData {
  todayAppointments: Appointment[];
  pendingPayments: number;
  monthlyRevenue: number;
  totalPatients: number;
  recentNotifications: Notification[];
}

export interface CreateAppointmentPayload {
  doctorId: string;
  serviceId: string;
  dateTime: string;
  modality: 'in_person' | 'virtual';
  familyMemberId?: string;
}

export interface AvailabilitySlot {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}
