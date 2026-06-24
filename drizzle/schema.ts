import { pgTable, uuid, text, timestamp, boolean, integer, numeric, index } from "drizzle-orm/pg-core";

// ─── 1. Autenticación y Usuarios ─────────────────────────────────
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull(), // patient, doctor, assistant, admin, super_admin
  status: text("status").notNull().default("active"), // active, pending, suspended
  passwordHash: text("password_hash"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at")
});

export const userProfiles = pgTable("user_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  avatarFileId: uuid("avatar_file_id"),
  nationalIdOptional: text("national_id_optional"),
  dateOfBirth: text("date_of_birth"),
  gender: text("gender"),
  address: text("address"),
  city: text("city"),
  emergencyContactName: text("emergency_contact_name"),
  emergencyContactPhone: text("emergency_contact_phone"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

// ─── 2. Médicos ──────────────────────────────────────────────────
export const doctorProfiles = pgTable("doctor_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  publicSlug: text("public_slug").notNull().unique(),
  displayName: text("display_name").notNull(),
  professionalTitle: text("professional_title").notNull(),
  bio: text("bio").notNull(),
  yearsExperience: integer("years_experience").notNull(),
  minsaCode: text("minsa_code").notNull(),
  verificationStatus: text("verification_status").notNull().default("pending"), // pending, verified, rejected, suspended
  profilePhotoFileId: uuid("profile_photo_file_id"),
  coverImageFileId: uuid("cover_image_file_id"),
  defaultConsultationPrice: numeric("default_consultation_price").notNull(),
  currency: text("currency").notNull().default("NIO"), // NIO, USD
  acceptsOnlineBooking: boolean("accepts_online_booking").notNull().default(true),
  acceptsInPerson: boolean("accepts_in_person").notNull().default(true),
  acceptsVirtual: boolean("accepts_virtual").notNull().default(false),
  publicPhoneVisible: boolean("public_phone_visible").notNull().default(false),
  whatsappNumber: text("whatsapp_number").notNull(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (table) => [
  index("doctor_profiles_slug_idx").on(table.publicSlug)
]);

export const doctorCredentials = pgTable("doctor_credentials", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  credentialType: text("credential_type").notNull(), // minsa_code, degree, specialty, hospital_accreditation, license, other
  credentialName: text("credential_name").notNull(),
  issuingInstitution: text("issuing_institution").notNull(),
  credentialNumber: text("credential_number").notNull(),
  fileId: uuid("file_id"),
  verificationStatus: text("verification_status").notNull().default("pending"),
  verifiedByAdminId: uuid("verified_by_admin_id"),
  verifiedAt: timestamp("verified_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const specialties = pgTable("specialties", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  doctorCount: integer("doctor_count").notNull().default(0)
});

export const doctorSpecialties = pgTable("doctor_specialties", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  specialtyId: uuid("specialty_id").notNull().references(() => specialties.id, { onDelete: "cascade" }),
  isPrimary: boolean("is_primary").notNull().default(false)
});

export const clinics = pgTable("clinics", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  googleMapsUrl: text("google_maps_url").notNull(),
  phone: text("phone").notNull(),
  isActive: boolean("is_active").notNull().default(true)
});

export const doctorLocations = pgTable("doctor_locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  clinicId: uuid("clinic_id").notNull().references(() => clinics.id, { onDelete: "cascade" }),
  roomOrFloor: text("room_or_floor").notNull(),
  customAddress: text("custom_address"),
  isPrimary: boolean("is_primary").notNull().default(false),
  instructions: text("instructions").notNull()
});

export const doctorServices = pgTable("doctor_services", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  price: numeric("price").notNull(),
  currency: text("currency").notNull().default("NIO"),
  modality: text("modality").notNull().default("in_person"), // in_person, virtual, both
  requiresPrepayment: boolean("requires_prepayment").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true)
});

export const availabilityRules = pgTable("availability_rules", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  locationId: uuid("location_id").notNull().references(() => doctorLocations.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Domingo, 1 = Lunes, etc.
  startTime: text("start_time").notNull(), // "HH:MM"
  endTime: text("end_time").notNull(), // "HH:MM"
  slotDurationMinutes: integer("slot_duration_minutes").notNull().default(20),
  isActive: boolean("is_active").notNull().default(true)
});

// ─── 3. Pacientes ────────────────────────────────────────────────
export const patientProfiles = pgTable("patient_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  dateOfBirth: timestamp("date_of_birth").notNull(),
  gender: text("gender").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  bloodType: text("blood_type"),
  allergiesSummary: text("allergies_summary"),
  chronicConditionsSummary: text("chronic_conditions_summary"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const patientFamilyMembers = pgTable("patient_family_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerPatientId: uuid("owner_patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  relationship: text("relationship").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  gender: text("gender").notNull(),
  phoneOptional: text("phone_optional"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

// ─── 4. Citas y Consultas ────────────────────────────────────────
export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  familyMemberIdNullable: uuid("family_member_id_nullable").references(() => patientFamilyMembers.id, { onDelete: "set null" }),
  serviceId: uuid("service_id").notNull().references(() => doctorServices.id, { onDelete: "cascade" }),
  locationId: uuid("location_id").notNull().references(() => doctorLocations.id, { onDelete: "cascade" }),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at").notNull(),
  timezone: text("timezone").notNull().default("America/Managua"),
  status: text("status").notNull().default("requested"), // requested, confirmed, checked_in, in_consultation, completed, cancelled, no_show, rescheduled
  modality: text("modality").notNull().default("in_person"), // in_person, virtual
  chiefComplaintShort: text("chief_complaint_short").notNull(),
  priceSnapshot: numeric("price_snapshot").notNull(),
  currency: text("currency").notNull().default("NIO"),
  createdByUserId: uuid("created_by_user_id").notNull().references(() => users.id),
  source: text("source").notNull().default("directory"), // directory, doctor_manual, admin, referral
  cancellationReason: text("cancellation_reason"),
  rescheduledFromAppointmentId: uuid("rescheduled_from_appointment_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (table) => [
  index("appointments_doctor_date_idx").on(table.doctorId, table.startAt)
]);

export const intakeForms = pgTable("intake_forms", {
  id: uuid("id").primaryKey().defaultRandom(),
  appointmentId: uuid("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }).unique(),
  patientId: uuid("patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  reasonForVisit: text("reason_for_visit").notNull(),
  symptoms: text("symptoms").notNull(),
  symptomStartedAtOptional: text("symptom_started_at_optional"),
  currentMedications: text("current_medications").notNull(),
  allergies: text("allergies").notNull(),
  chronicConditions: text("chronic_conditions").notNull(),
  pastSurgeries: text("past_surgeries").notNull(),
  familyHistory: text("family_history").notNull(),
  pregnancyStatusOptional: text("pregnancy_status_optional"),
  attachedFilesCount: integer("attached_files_count").notNull().default(0),
  consentAccepted: boolean("consent_accepted").notNull().default(false),
  completedAt: timestamp("completed_at").defaultNow().notNull()
});

export const clinicalNotes = pgTable("clinical_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  appointmentId: uuid("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  noteType: text("note_type").notNull().default("initial"), // initial, follow_up, procedure, evolution, other
  subjective: text("subjective").notNull(),
  objective: text("objective").notNull(),
  assessment: text("assessment").notNull(),
  plan: text("plan").notNull(),
  diagnosisText: text("diagnosis_text").notNull(),
  treatmentPlan: text("treatment_plan").notNull(),
  patientEducation: text("patient_education").notNull(),
  followUpInstructions: text("follow_up_instructions").notNull(),
  aiGenerated: boolean("ai_generated").notNull().default(false),
  aiReviewedByDoctor: boolean("ai_reviewed_by_doctor").notNull().default(false),
  doctorApprovedAt: timestamp("doctor_approved_at"),
  lockedAt: timestamp("locked_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const vitalSigns = pgTable("vital_signs", {
  id: uuid("id").primaryKey().defaultRandom(),
  appointmentId: uuid("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  heightCm: numeric("height_cm"),
  weightKg: numeric("weight_kg"),
  temperatureC: numeric("temperature_c"),
  bloodPressureSystolic: integer("blood_pressure_systolic"),
  bloodPressureDiastolic: integer("blood_pressure_diastolic"),
  heartRate: integer("heart_rate"),
  respiratoryRate: integer("respiratory_rate"),
  oxygenSaturation: integer("oxygen_saturation"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const prescriptions = pgTable("prescriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  appointmentId: uuid("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }),
  clinicalNoteId: uuid("clinical_note_id").references(() => clinicalNotes.id, { onDelete: "set null" }),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  instructionsGeneral: text("instructions_general").notNull(),
  status: text("status").notNull().default("draft"), // draft, signed, cancelled
  signedAt: timestamp("signed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const prescriptionItems = pgTable("prescription_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  prescriptionId: uuid("prescription_id").notNull().references(() => prescriptions.id, { onDelete: "cascade" }),
  medicationName: text("medication_name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(),
  duration: text("duration").notNull(),
  route: text("route").notNull(),
  instructions: text("instructions").notNull()
});

// ─── 5. Finanzas y Pagos ──────────────────────────────────────────
export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  appointmentId: uuid("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  amount: numeric("amount").notNull(),
  currency: text("currency").notNull().default("NIO"),
  paymentMethod: text("payment_method").notNull().default("cash"), // cash, transfer, card_external, pending, courtesy, other
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, paid, partial, refunded, cancelled
  paidAt: timestamp("paid_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

// ─── 6. Planes de Suscripción ──────────────────────────────────────
export const doctorPlans = pgTable("doctor_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  monthlyPrice: numeric("monthly_price").notNull(),
  annualPrice: numeric("annual_price").notNull(),
  currency: text("currency").notNull().default("NIO"),
  featuresJson: text("features_json").notNull(),
  isActive: boolean("is_active").notNull().default(true)
});

export const doctorSubscriptions = pgTable("doctor_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  planId: uuid("plan_id").notNull().references(() => doctorPlans.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("active"),
  billingCycle: text("billing_cycle").notNull(), // monthly, annual
  startedAt: timestamp("started_at").defaultNow().notNull(),
  endsAt: timestamp("ends_at").notNull()
});

// ─── 7. Reputación, Contenido y Auditoría ─────────────────────────
export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  appointmentId: uuid("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").notNull().references(() => patientProfiles.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  status: text("status").notNull().default("pending"), // pending, published, rejected
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const contentPosts = pgTable("content_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  body: text("body").notNull(),
  coverFileId: uuid("cover_file_id"),
  specialtyId: uuid("specialty_id").references(() => specialties.id, { onDelete: "set null" }),
  status: text("status").notNull().default("draft"), // draft, published, archived
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorUserId: uuid("actor_user_id").notNull().references(() => users.id),
  targetUserIdNullable: uuid("target_user_id_nullable").references(() => users.id),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  action: text("action").notNull(),
  reasonNullable: text("reason_nullable"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  metadataJson: text("metadata_json"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  dataJson: text("data_json"),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const aiJobs = pgTable("ai_jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull().references(() => doctorProfiles.id, { onDelete: "cascade" }),
  jobType: text("job_type").notNull(), // transcription, clinical_note_draft
  status: text("status").notNull().default("queued"), // queued, processing, completed, failed, cancelled
  inputFileIdNullable: uuid("input_file_id_nullable"),
  inputTextNullable: text("input_text_nullable"),
  outputTextNullable: text("output_text_nullable"),
  modelUsed: text("model_used"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at")
});

export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerUserId: uuid("owner_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id").references(() => patientProfiles.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id").references(() => doctorProfiles.id, { onDelete: "cascade" }),
  appointmentId: uuid("appointment_id").references(() => appointments.id, { onDelete: "cascade" }),
  bucket: text("bucket").notNull(),
  r2Key: text("r2_key").notNull(),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type"),
  sizeBytes: integer("size_bytes"),
  fileCategory: text("file_category").notNull(), // profile_photo, credential, lab_result, etc.
  visibility: text("visibility").notNull(), // private, doctor_patient_shared, public
  uploadedByUserId: uuid("uploaded_by_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at")
});

