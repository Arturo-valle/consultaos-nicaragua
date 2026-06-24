import { Hono } from "hono";
import { eq, and, desc, or } from "drizzle-orm";
import { getDb } from "../db";
import { appointments, patientProfiles, patientFamilyMembers, intakeForms, doctorProfiles, doctorServices, clinics, doctorLocations } from "../schema";
import type { HonoEnv } from "../middleware/auth";
import { authMiddleware, requireRoles } from "../middleware/auth";

export const patientRouter = new Hono<HonoEnv>();

// Proteger todas las rutas del paciente
patientRouter.use("*", authMiddleware());
patientRouter.use("*", requireRoles(["patient", "doctor", "admin", "super_admin"]));

// Utilidad para buscar el perfil del paciente del usuario actual
async function getPatientProfileId(db: any, userId: string): Promise<string> {
  const [profile] = await db.select().from(patientProfiles).where(eq(patientProfiles.userId, userId));
  if (!profile) {
    throw new Error("Perfil de paciente no encontrado.");
  }
  return profile.id;
}

// ─── DASHBOARD DEL PACIENTE ──────────────────────────────
patientRouter.get("/dashboard", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const patientId = await getPatientProfileId(db, session.id);
    
    // Citas próximas (status confirmed o requested)
    const upcoming = await db
      .select({
        id: appointments.id,
        doctorId: appointments.doctorId,
        patientId: appointments.patientId,
        serviceId: appointments.serviceId,
        startAt: appointments.startAt,
        endAt: appointments.endAt,
        status: appointments.status,
        modality: appointments.modality,
        chiefComplaintShort: appointments.chiefComplaintShort,
        priceSnapshot: appointments.priceSnapshot,
        currency: appointments.currency,
        createdAt: appointments.createdAt,
        doctorName: doctorProfiles.displayName,
        doctorSpecialty: doctorProfiles.professionalTitle,
        serviceName: doctorServices.name
      })
      .from(appointments)
      .innerJoin(doctorProfiles, eq(appointments.doctorId, doctorProfiles.id))
      .innerJoin(doctorServices, eq(appointments.serviceId, doctorServices.id))
      .where(
        and(
          eq(appointments.patientId, patientId),
          or(eq(appointments.status, "confirmed"), eq(appointments.status, "requested"))
        )
      )
      .orderBy(appointments.startAt)
      .limit(3);

    return c.json({
      success: true,
      data: {
        upcomingAppointments: upcoming,
        recentDocuments: [], // Se implementaría con adjuntos de R2 en el futuro
        notificationCount: 0
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── LISTAR CITAS ──────────────────────────────────────────
patientRouter.get("/appointments", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const patientId = await getPatientProfileId(db, session.id);
    const list = await db
      .select({
        id: appointments.id,
        doctorId: appointments.doctorId,
        patientId: appointments.patientId,
        serviceId: appointments.serviceId,
        startAt: appointments.startAt,
        endAt: appointments.endAt,
        status: appointments.status,
        modality: appointments.modality,
        chiefComplaintShort: appointments.chiefComplaintShort,
        priceSnapshot: appointments.priceSnapshot,
        currency: appointments.currency,
        createdAt: appointments.createdAt,
        doctorName: doctorProfiles.displayName,
        doctorSpecialty: doctorProfiles.professionalTitle,
        serviceName: doctorServices.name
      })
      .from(appointments)
      .innerJoin(doctorProfiles, eq(appointments.doctorId, doctorProfiles.id))
      .innerJoin(doctorServices, eq(appointments.serviceId, doctorServices.id))
      .where(eq(appointments.patientId, patientId))
      .orderBy(desc(appointments.startAt));

    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── AGENDAR CITA ──────────────────────────────────────────
patientRouter.post("/appointments", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  
  const { doctorId, serviceId, locationId, dateTime, modality, familyMemberId, chiefComplaintShort } = body;
  
  if (!doctorId || !serviceId || !locationId || !dateTime || !modality) {
    return c.json({ success: false, error: "Datos de reserva incompletos." }, 400);
  }

  try {
    const patientId = await getPatientProfileId(db, session.id);
    
    // Obtener detalles del servicio para congelar el precio
    const [service] = await db.select().from(doctorServices).where(eq(doctorServices.id, serviceId));
    if (!service) {
      return c.json({ success: false, error: "Servicio no válido." }, 400);
    }

    const startAt = new Date(dateTime);
    const endAt = new Date(startAt.getTime() + service.durationMinutes * 60 * 1000);

    // Insertar cita
    const [newAppointment] = await db.insert(appointments).values({
      doctorId,
      patientId,
      familyMemberIdNullable: familyMemberId || null,
      serviceId,
      locationId,
      startAt,
      endAt,
      timezone: "America/Managua",
      status: "requested", // por defecto inicia como requerida
      modality,
      chiefComplaintShort: chiefComplaintShort || "Consulta médica general",
      priceSnapshot: service.price,
      currency: service.currency,
      createdByUserId: session.id,
      source: "directory",
    }).returning();

    return c.json({ success: true, data: newAppointment });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── CANCELAR CITA ─────────────────────────────────────────
patientRouter.patch("/appointments/:id/cancel", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const patientId = await getPatientProfileId(db, session.id);
    
    // Buscar cita y verificar pertenencia
    const [apt] = await db.select().from(appointments).where(
      and(eq(appointments.id, id), eq(appointments.patientId, patientId))
    );
    
    if (!apt) {
      return c.json({ success: false, error: "Cita no encontrada." }, 404);
    }
    
    const [updated] = await db.update(appointments)
      .set({
        status: "cancelled",
        cancellationReason: body.reason || "Cancelada por el paciente",
        updatedAt: new Date()
      })
      .where(eq(appointments.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── FAMILIARES ────────────────────────────────────────────
patientRouter.get("/family-members", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const patientId = await getPatientProfileId(db, session.id);
    const list = await db.select().from(patientFamilyMembers).where(eq(patientFamilyMembers.ownerPatientId, patientId));
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

patientRouter.post("/family-members", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { full_name, relationship, date_of_birth, gender, phone, notes } = body;

  if (!full_name || !relationship || !date_of_birth || !gender) {
    return c.json({ success: false, error: "Campos obligatorios incompletos." }, 400);
  }

  try {
    const patientId = await getPatientProfileId(db, session.id);
    const [member] = await db.insert(patientFamilyMembers).values({
      ownerPatientId: patientId,
      fullName: full_name,
      relationship,
      dateOfBirth: date_of_birth,
      gender,
      phoneOptional: phone || null,
      notes: notes || null
    }).returning();

    return c.json({ success: true, data: member });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── PRE-REGISTRO / INTAKE ─────────────────────────────────
patientRouter.post("/intake/:appointmentId", async (c) => {
  const appointmentId = c.req.param("appointmentId");
  const body = await c.req.json();
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);

  try {
    const patientId = await getPatientProfileId(db, session.id);

    // Validar propiedad de la cita
    const [apt] = await db.select().from(appointments).where(
      and(eq(appointments.id, appointmentId), eq(appointments.patientId, patientId))
    );

    if (!apt) {
      return c.json({ success: false, error: "Cita no encontrada." }, 404);
    }

    // Insertar o actualizar formulario de pre-registro (Intake)
    // Usamos unique index en appointment_id
    const [intake] = await db.insert(intakeForms).values({
      appointmentId,
      patientId,
      reasonForVisit: body.reasonForVisit || "",
      symptoms: body.symptoms || "",
      symptomStartedAtOptional: body.symptomStartedAt || null,
      currentMedications: body.currentMedications || "Ninguno",
      allergies: body.allergies || "Ninguno",
      chronicConditions: body.chronicConditions || "Ninguno",
      pastSurgeries: body.pastSurgeries || "Ninguno",
      familyHistory: body.familyHistory || "Ninguno",
      pregnancyStatusOptional: body.pregnancyStatus || null,
      attachedFilesCount: body.attachedFilesCount || 0,
      consentAccepted: body.consentAccepted || false,
    })
    .onConflictDoUpdate({
      target: intakeForms.appointmentId,
      set: {
        reasonForVisit: body.reasonForVisit || "",
        symptoms: body.symptoms || "",
        symptomStartedAtOptional: body.symptomStartedAt || null,
        currentMedications: body.currentMedications || "Ninguno",
        allergies: body.allergies || "Ninguno",
        chronicConditions: body.chronicConditions || "Ninguno",
        pastSurgeries: body.pastSurgeries || "Ninguno",
        familyHistory: body.familyHistory || "Ninguno",
        pregnancyStatusOptional: body.pregnancyStatus || null,
        consentAccepted: body.consentAccepted || false,
      }
    })
    .returning();

    return c.json({ success: true, data: intake });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── DOCUMENTOS DEL PACIENTE ────────────────────────────────
patientRouter.get("/documents", async (c) => {
  // Retorna una lista vacía para cumplir con el contrato del frontend
  return c.json({ success: true, data: [] });
});
