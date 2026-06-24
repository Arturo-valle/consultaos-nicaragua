import { Hono } from "hono";
import { eq, and, desc, sql, or } from "drizzle-orm";
import { getDb } from "../db";
import {
  appointments, doctorProfiles, doctorServices, availabilityRules,
  clinicalNotes, vitalSigns, prescriptions, prescriptionItems,
  payments, users, patientProfiles, contentPosts
} from "../schema";
import type { HonoEnv } from "../middleware/auth";
import { authMiddleware, requireRoles } from "../middleware/auth";

export const doctorRouter = new Hono<HonoEnv>();

doctorRouter.use("*", authMiddleware());
doctorRouter.use("*", requireRoles(["doctor", "admin", "super_admin"]));

// Utilidad para buscar el perfil de médico del usuario actual
async function getDoctorProfileId(db: any, userId: string): Promise<string> {
  const [profile] = await db.select().from(doctorProfiles).where(eq(doctorProfiles.userId, userId));
  if (!profile) {
    throw new Error("Perfil de médico no encontrado.");
  }
  return profile.id;
}

// ─── DASHBOARD DEL MÉDICO ──────────────────────────────────
doctorRouter.get("/dashboard", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    
    // Citas de hoy
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const todayApts = await db
      .select({
        id: appointments.id,
        patientName: patientProfiles.fullName,
        serviceName: doctorServices.name,
        startAt: appointments.startAt,
        status: appointments.status,
        modality: appointments.modality,
        chiefComplaintShort: appointments.chiefComplaintShort
      })
      .from(appointments)
      .innerJoin(patientProfiles, eq(appointments.patientId, patientProfiles.id))
      .innerJoin(doctorServices, eq(appointments.serviceId, doctorServices.id))
      .where(
        and(
          eq(appointments.doctorId, doctorId),
          sql`${appointments.startAt} >= ${today} AND ${appointments.startAt} < ${tomorrow}`
        )
      )
      .orderBy(appointments.startAt);

    // Conteo de pacientes únicos
    const [{ count }] = await db
      .select({ count: sql<number>`count(distinct ${appointments.patientId})` })
      .from(appointments)
      .where(eq(appointments.doctorId, doctorId));

    // Pagos pendientes
    const [pendingPaymentsCount] = await db
      .select({ count: sql<number>`count(${payments.id})` })
      .from(payments)
      .where(and(eq(payments.doctorId, doctorId), eq(payments.paymentStatus, "pending")));

    return c.json({
      success: true,
      data: {
        todayAppointments: todayApts,
        pendingPayments: pendingPaymentsCount?.count || 0,
        monthlyRevenue: 0, // Se calcula con la caja en finanzas
        totalPatients: count || 0,
        recentNotifications: []
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── PERFIL DEL MÉDICO ──────────────────────────────────────
doctorRouter.get("/profile", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  try {
    const [profile] = await db.select().from(doctorProfiles).where(eq(doctorProfiles.userId, session.id));
    return c.json({ success: true, data: profile });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

doctorRouter.patch("/profile", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  try {
    const [profile] = await db.select().from(doctorProfiles).where(eq(doctorProfiles.userId, session.id));
    if (!profile) {
      return c.json({ success: false, error: "Perfil no encontrado." }, 404);
    }

    const [updated] = await db.update(doctorProfiles)
      .set({
        ...body,
        updatedAt: new Date()
      })
      .where(eq(doctorProfiles.id, profile.id))
      .returning();

    return c.json({ success: true, data: updated });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── AGENDA / CITAS DEL MÉDICO ──────────────────────────────
doctorRouter.get("/appointments", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  const status = c.req.query("status");
  
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    let conditions = [eq(appointments.doctorId, doctorId)];
    if (status) {
      conditions.push(eq(appointments.status, status));
    }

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
        patientName: patientProfiles.fullName,
        serviceName: doctorServices.name
      })
      .from(appointments)
      .innerJoin(patientProfiles, eq(appointments.patientId, patientProfiles.id))
      .innerJoin(doctorServices, eq(appointments.serviceId, doctorServices.id))
      .where(and(...conditions))
      .orderBy(desc(appointments.startAt));

    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// Agendar cita manual
doctorRouter.post("/appointments", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  
  const { patientId, serviceId, locationId, dateTime, modality, chiefComplaintShort } = body;
  
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const [service] = await db.select().from(doctorServices).where(eq(doctorServices.id, serviceId));
    
    if (!service) {
      return c.json({ success: false, error: "Servicio no válido." }, 400);
    }
    
    const startAt = new Date(dateTime);
    const endAt = new Date(startAt.getTime() + service.durationMinutes * 60 * 1000);
    
    const [newAppointment] = await db.insert(appointments).values({
      doctorId,
      patientId,
      serviceId,
      locationId,
      startAt,
      endAt,
      timezone: "America/Managua",
      status: "confirmed", // citas creadas por el médico inician confirmadas
      modality,
      chiefComplaintShort: chiefComplaintShort || "Consulta manual",
      priceSnapshot: service.price,
      currency: service.currency,
      createdByUserId: session.id,
      source: "doctor_manual"
    }).returning();
    
    return c.json({ success: true, data: newAppointment });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// Cambiar estado de cita
doctorRouter.patch("/appointments/:id/status", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const [apt] = await db.select().from(appointments).where(
      and(eq(appointments.id, id), eq(appointments.doctorId, doctorId))
    );
    if (!apt) {
      return c.json({ success: false, error: "Cita no encontrada." }, 404);
    }

    const [updated] = await db.update(appointments)
      .set({
        status: body.status,
        updatedAt: new Date()
      })
      .where(eq(appointments.id, id))
      .returning();

    // Si el estado es "completed", crear un registro de pago pendiente por cobrar automáticamente
    if (body.status === "completed") {
      const existingPayments = await db.select().from(payments).where(eq(payments.appointmentId, id));
      if (existingPayments.length === 0) {
        await db.insert(payments).values({
          appointmentId: apt.id,
          doctorId: apt.doctorId,
          patientId: apt.patientId,
          amount: apt.priceSnapshot,
          currency: apt.currency,
          paymentMethod: "pending",
          paymentStatus: "pending"
        });
      }
    }

    return c.json({ success: true, data: updated });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── PACIENTES ASOCIADOS ───────────────────────────────────
doctorRouter.get("/patients", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    
    // Buscar pacientes que tienen citas con este médico
    const list = await db
      .select({
        id: patientProfiles.id,
        fullName: patientProfiles.fullName,
        gender: patientProfiles.gender,
        dateOfBirth: patientProfiles.dateOfBirth,
        phone: patientProfiles.phone,
        email: patientProfiles.email,
        city: patientProfiles.city
      })
      .from(patientProfiles)
      .innerJoin(appointments, eq(appointments.patientId, patientProfiles.id))
      .where(eq(appointments.doctorId, doctorId))
      .groupBy(patientProfiles.id);

    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── CREAR NOTA CLÍNICA (SOAP & SIGNOS & RECETA) ──────────────
doctorRouter.post("/clinical-notes", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  
  const {
    appointmentId, noteType, subjective, objective, assessment, plan,
    diagnosisText, treatmentPlan, patientEducation, followUpInstructions,
    vitalSigns: vitals, prescriptionItems: rxItems, aiGenerated, aiReviewedByDoctor
  } = body;

  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    
    // Obtener la cita para validar
    const [apt] = await db.select().from(appointments).where(
      and(eq(appointments.id, appointmentId), eq(appointments.doctorId, doctorId))
    );
    if (!apt) {
      return c.json({ success: false, error: "Cita no encontrada." }, 404);
    }

    // 1. Insertar nota clínica
    const [note] = await db.insert(clinicalNotes).values({
      appointmentId,
      doctorId,
      patientId: apt.patientId,
      noteType: noteType || "initial",
      subjective: subjective || "",
      objective: objective || "",
      assessment: assessment || "",
      plan: plan || "",
      diagnosisText: diagnosisText || "",
      treatmentPlan: treatmentPlan || "",
      patientEducation: patientEducation || "",
      followUpInstructions: followUpInstructions || "",
      aiGenerated: Boolean(aiGenerated),
      aiReviewedByDoctor: Boolean(aiReviewedByDoctor),
    }).returning();

    // 2. Insertar signos vitales (si se proporcionaron y tienen al menos un dato)
    if (vitals && Object.values(vitals).some(v => v !== undefined && v !== null && v !== "")) {
      await db.insert(vitalSigns).values({
        appointmentId,
        patientId: apt.patientId,
        doctorId,
        heightCm: vitals.heightCm || null,
        weightKg: vitals.weightKg || null,
        temperatureC: vitals.temperatureC || null,
        bloodPressureSystolic: vitals.bloodPressureSystolic || null,
        bloodPressureDiastolic: vitals.bloodPressureDiastolic || null,
        heartRate: vitals.heartRate || null,
        respiratoryRate: vitals.respiratoryRate || null,
        oxygenSaturation: vitals.oxygenSaturation || null,
        notes: vitals.notes || null
      });
    }

    // 3. Insertar Receta (Prescription) si hay medicamentos
    if (rxItems && rxItems.length > 0) {
      const [rx] = await db.insert(prescriptions).values({
        appointmentId,
        clinicalNoteId: note.id,
        doctorId,
        patientId: apt.patientId,
        instructionsGeneral: treatmentPlan || "",
        status: "signed", // se asume firmada al guardarse en el MVP
        signedAt: new Date()
      }).returning();

      // Insertar los ítems de receta
      for (const item of rxItems) {
        await db.insert(prescriptionItems).values({
          prescriptionId: rx.id,
          medicationName: item.medicationName,
          dosage: item.dosage,
          frequency: item.frequency,
          duration: item.duration,
          route: item.route || "Oral",
          instructions: item.instructions || ""
        });
      }
    }

    return c.json({ success: true, data: note });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── CAJA Y FINANZAS ─────────────────────────────────────────
doctorRouter.get("/finance/summary", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  const period = c.req.query("period") || "today";

  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    
    // Rango de fechas
    let dateLimit = new Date();
    dateLimit.setHours(0,0,0,0);
    if (period === "week") {
      dateLimit = new Date(dateLimit.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === "month") {
      dateLimit = new Date(dateLimit.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Ingresos cobrados en el periodo
    const paidList = await db
      .select().from(payments)
      .where(
        and(
          eq(payments.doctorId, doctorId),
          eq(payments.paymentStatus, "paid"),
          sql`${payments.paidAt} >= ${dateLimit}`
        )
      );

    // Pagos pendientes
    const pendingList = await db
      .select().from(payments)
      .where(
        and(
          eq(payments.doctorId, doctorId),
          eq(payments.paymentStatus, "pending")
        )
      );

    const totalPaid = paidList.reduce((acc, curr) => acc + Number(curr.amount), 0);
    const totalPending = pendingList.reduce((acc, curr) => acc + Number(curr.amount), 0);

    // Agrupación por método de pago
    const byMethodQuery = await db
      .select({
        method: payments.paymentMethod,
        amount: sql<number>`sum(${payments.amount})`,
        count: sql<number>`count(${payments.id})`
      })
      .from(payments)
      .where(and(eq(payments.doctorId, doctorId), eq(payments.paymentStatus, "paid")))
      .groupBy(payments.paymentMethod);

    return c.json({
      success: true,
      data: {
        totalToday: period === "today" ? totalPaid : 0,
        totalWeek: period === "week" ? totalPaid : 0,
        totalMonth: period === "month" ? totalPaid : 0,
        consultationsToday: paidList.length,
        newPatientsToday: 0,
        pendingPayments: totalPending,
        noShows: 0,
        cancelledToday: 0,
        byMethod: byMethodQuery.map(m => ({ method: m.method, amount: Number(m.amount), count: m.count })),
        dailyRevenue: [],
        averageTicket: paidList.length > 0 ? totalPaid / paidList.length : 0,
        platformCommission: 0
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// Registrar pago manual
doctorRouter.post("/payments", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { appointmentId, amount, currency, paymentMethod, notes } = body;

  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const [apt] = await db.select().from(appointments).where(eq(appointments.id, appointmentId));
    
    // Buscar si ya existe un registro de pago y actualizarlo, o crear uno nuevo
    const existing = await db.select().from(payments).where(eq(payments.appointmentId, appointmentId));
    
    let payment;
    if (existing.length > 0) {
      const [updated] = await db.update(payments)
        .set({
          amount: amount || existing[0].amount,
          currency: currency || existing[0].currency,
          paymentMethod: paymentMethod || "cash",
          paymentStatus: "paid",
          paidAt: new Date(),
          notes: notes || null
        })
        .where(eq(payments.id, existing[0].id))
        .returning();
      payment = updated;
    } else {
      const [created] = await db.insert(payments).values({
        appointmentId,
        doctorId,
        patientId: apt.patientId,
        amount: amount || apt.priceSnapshot,
        currency: currency || apt.currency,
        paymentMethod: paymentMethod || "cash",
        paymentStatus: "paid",
        paidAt: new Date(),
        notes: notes || null
      }).returning();
      payment = created;
    }

    return c.json({ success: true, data: payment });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── SERVICIOS DEL MÉDICO ──────────────────────────────────
doctorRouter.get("/services", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const list = await db.select().from(doctorServices).where(
      and(eq(doctorServices.doctorId, doctorId), eq(doctorServices.isActive, true))
    );
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

doctorRouter.post("/services", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { name, description, durationMinutes, price, currency, modality } = body;

  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const [service] = await db.insert(doctorServices).values({
      doctorId,
      name,
      description: description || "",
      durationMinutes: durationMinutes || 20,
      price: price.toString(),
      currency: currency || "NIO",
      modality: modality || "in_person",
      isActive: true
    }).returning();

    return c.json({ success: true, data: service });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── DISPONIBILIDAD DEL MÉDICO ──────────────────────────────
doctorRouter.get("/availability", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const list = await db.select().from(availabilityRules).where(eq(availabilityRules.doctorId, doctorId));
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

doctorRouter.post("/availability", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { locationId, dayOfWeek, startTime, endTime, slotDurationMinutes } = body;

  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const [rule] = await db.insert(availabilityRules).values({
      doctorId,
      locationId,
      dayOfWeek,
      startTime,
      endTime,
      slotDurationMinutes: slotDurationMinutes || 20,
      isActive: true
    }).returning();

    return c.json({ success: true, data: rule });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── CONTENIDO / ARTÍCULOS ──────────────────────────────────
doctorRouter.get("/content", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const list = await db.select().from(contentPosts).where(eq(contentPosts.doctorId, doctorId));
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

doctorRouter.post("/content", async (c) => {
  const session = c.get("user");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { title, excerpt, body: postBody, specialtyId, status } = body;

  try {
    const doctorId = await getDoctorProfileId(db, session.id);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Math.floor(100 + Math.random() * 900);
    
    const [post] = await db.insert(contentPosts).values({
      doctorId,
      title,
      slug,
      excerpt: excerpt || "",
      body: postBody,
      specialtyId: specialtyId || null,
      status: status || "draft"
    }).returning();

    return c.json({ success: true, data: post });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── NOTIFICACIONES ─────────────────────────────────────────
doctorRouter.get("/notifications", async (c) => {
  return c.json({ success: true, data: [] });
});
