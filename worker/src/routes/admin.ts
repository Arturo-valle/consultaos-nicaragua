import { Hono } from "hono";
import { eq, desc, and } from "drizzle-orm";
import { getDb } from "../db";
import {
  users, doctorProfiles, specialties, reviews, contentPosts,
  auditLogs, doctorPlans, appointments, patientProfiles
} from "../schema";
import type { HonoEnv } from "../middleware/auth";
import { authMiddleware, requireRoles } from "../middleware/auth";

export const adminRouter = new Hono<HonoEnv>();

adminRouter.use("*", authMiddleware());
adminRouter.use("*", requireRoles(["admin", "super_admin"]));

// ─── DASHBOARD ADMINISTRATIVO ──────────────────────────────
adminRouter.get("/dashboard", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const doctorsCount = await db.select().from(doctorProfiles);
    const appointmentsCount = await db.select().from(appointments);
    const patientsCount = await db.select().from(patientProfiles);

    const pendingDocs = doctorsCount.filter(d => d.verificationStatus === "pending").length;

    return c.json({
      success: true,
      data: {
        doctorsTotal: doctorsCount.length,
        doctorsPending: pendingDocs,
        appointmentsTotal: appointmentsCount.length,
        patientsTotal: patientsCount.length,
        platformRevenue: 0
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── VERIFICACIÓN DE MÉDICOS ───────────────────────────────
adminRouter.get("/doctors", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const list = await db
      .select({
        id: doctorProfiles.id,
        displayName: doctorProfiles.displayName,
        professionalTitle: doctorProfiles.professionalTitle,
        minsaCode: doctorProfiles.minsaCode,
        verificationStatus: doctorProfiles.verificationStatus,
        createdAt: doctorProfiles.createdAt,
        email: users.email
      })
      .from(doctorProfiles)
      .innerJoin(users, eq(doctorProfiles.userId, users.id))
      .orderBy(desc(doctorProfiles.createdAt));

    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

adminRouter.patch("/doctors/:id/verification", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  const { status, reason } = body; // verified, rejected, suspended

  try {
    const [doc] = await db.select().from(doctorProfiles).where(eq(doctorProfiles.id, id));
    if (!doc) {
      return c.json({ success: false, error: "Médico no encontrado." }, 404);
    }

    const [updated] = await db.update(doctorProfiles)
      .set({
        verificationStatus: status,
        updatedAt: new Date()
      })
      .where(eq(doctorProfiles.id, id))
      .returning();

    // Actualizar el estado del usuario también
    await db.update(users)
      .set({ status: status === "verified" ? "active" : status === "suspended" ? "suspended" : "active" })
      .where(eq(users.id, doc.userId));

    // Registrar en auditoría
    await db.insert(auditLogs).values({
      actorUserId: session.id,
      targetUserIdNullable: doc.userId,
      entityType: "doctor_profile",
      entityId: doc.id,
      action: `verify_${status}`,
      reasonNullable: reason || "Verificación de credenciales por el administrador",
    });

    return c.json({ success: true, data: updated });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── GESTIÓN DE ESPECIALIDADES ─────────────────────────────
adminRouter.get("/specialties", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const list = await db.select().from(specialties).orderBy(specialties.name);
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

adminRouter.post("/specialties", async (c) => {
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { name, description, icon } = body;

  if (!name || !description || !icon) {
    return c.json({ success: false, error: "Datos incompletos." }, 400);
  }

  try {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const [specialty] = await db.insert(specialties).values({
      name,
      slug,
      description,
      icon,
      isActive: true
    }).returning();

    return c.json({ success: true, data: specialty });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── MODERACIÓN DE RESEÑAS ─────────────────────────────────
adminRouter.get("/reviews", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const list = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        status: reviews.status,
        createdAt: reviews.createdAt,
        doctorName: doctorProfiles.displayName,
        patientName: patientProfiles.fullName
      })
      .from(reviews)
      .innerJoin(doctorProfiles, eq(reviews.doctorId, doctorProfiles.id))
      .innerJoin(patientProfiles, eq(reviews.patientId, patientProfiles.id))
      .orderBy(desc(reviews.createdAt));

    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

adminRouter.patch("/reviews/:id/moderation", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { status } = body; // published, rejected

  try {
    const [updated] = await db.update(reviews)
      .set({ status })
      .where(eq(reviews.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── LOGS DE AUDITORÍA ──────────────────────────────────────
adminRouter.get("/audit-logs", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const logs = await db
      .select({
        id: auditLogs.id,
        action: auditLogs.action,
        reason: auditLogs.reasonNullable,
        createdAt: auditLogs.createdAt,
        actorName: users.fullName
      })
      .from(auditLogs)
      .innerJoin(users, eq(auditLogs.actorUserId, users.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(100);

    return c.json({ success: true, data: logs });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── PLANES DE SUSCRIPCIÓN ──────────────────────────────────
adminRouter.get("/plans", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const list = await db.select().from(doctorPlans);
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

adminRouter.post("/plans", async (c) => {
  const body = await c.req.json();
  const db = getDb(c.env.DATABASE_URL);
  const { name, price, cycle, features } = body;

  try {
    const [plan] = await db.insert(doctorPlans).values({
      name,
      monthlyPrice: price.toString(),
      annualPrice: (price * 10).toString(), // descuento de 2 meses gratis
      currency: "NIO",
      featuresJson: Array.isArray(features) ? JSON.stringify(features) : JSON.stringify(features.split(",")),
      isActive: true
    }).returning();

    return c.json({ success: true, data: plan });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});
