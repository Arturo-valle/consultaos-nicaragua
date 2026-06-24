import { Hono } from "hono";
import { eq, and, like, or, inArray } from "drizzle-orm";
import { getDb } from "../db";
import { specialties, doctorProfiles, contentPosts, doctorServices, doctorLocations, clinics, availabilityRules, doctorSpecialties } from "../schema";
import type { HonoEnv } from "../middleware/auth";


export const publicRouter = new Hono<HonoEnv>();

// ─── ESPECIALIDADES ─────────────────────────────────────────
publicRouter.get("/specialties", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const list = await db.select().from(specialties).where(eq(specialties.isActive, true));
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── MÉDICOS (DIRECTORIO CON FILTROS) ──────────────────────
publicRouter.get("/doctors", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const q = c.req.query("q") || "";

  try {
    let conditions = [eq(doctorProfiles.verificationStatus, "verified")];
    
    // Si hay búsqueda textual (por nombre o título)
    if (q) {
      conditions.push(
        or(
          like(doctorProfiles.displayName, `%${q}%`),
          like(doctorProfiles.professionalTitle, `%${q}%`)
        ) as any
      );
    }
    
    const list = await db.select().from(doctorProfiles).where(and(...conditions));
    
    if (list.length === 0) {
      return c.json({ success: true, data: [] });
    }

    const doctorIds = list.map(d => d.id);

    // Cargar especialidades para estos médicos
    const allDocSpecialties = await db
      .select({
        doctorId: doctorSpecialties.doctorId,
        specialtyName: specialties.name
      })
      .from(doctorSpecialties)
      .innerJoin(specialties, eq(doctorSpecialties.specialtyId, specialties.id))
      .where(inArray(doctorSpecialties.doctorId, doctorIds));

    // Cargar ubicaciones para estos médicos
    const allDocLocations = await db
      .select({
        doctorId: doctorLocations.doctorId,
        id: doctorLocations.id,
        clinicName: clinics.name,
        address: clinics.address,
        city: clinics.city,
        googleMapsUrl: clinics.googleMapsUrl,
        phone: clinics.phone,
        roomOrFloor: doctorLocations.roomOrFloor,
        isPrimary: doctorLocations.isPrimary,
        instructions: doctorLocations.instructions
      })
      .from(doctorLocations)
      .innerJoin(clinics, eq(doctorLocations.clinicId, clinics.id))
      .where(inArray(doctorLocations.doctorId, doctorIds));

    // Agrupar
    const specialtiesMap: Record<string, string[]> = {};
    const locationsMap: Record<string, any[]> = {};

    allDocSpecialties.forEach(ds => {
      if (!specialtiesMap[ds.doctorId]) {
        specialtiesMap[ds.doctorId] = [];
      }
      specialtiesMap[ds.doctorId].push(ds.specialtyName);
    });

    allDocLocations.forEach(dl => {
      if (!locationsMap[dl.doctorId]) {
        locationsMap[dl.doctorId] = [];
      }
      const { doctorId, ...locData } = dl;
      locationsMap[dl.doctorId].push(locData);
    });

    // Mapear los datos de retorno
    const result = list.map(d => ({
      ...d,
      specialties: specialtiesMap[d.id] || [],
      locations: locationsMap[d.id] || [],
      services: []
    }));
    
    return c.json({ success: true, data: result });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── PERFIL DE MÉDICO DETALLADO ─────────────────────────────
publicRouter.get("/doctors/:slug", async (c) => {
  const slug = c.req.param("slug");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const [doctor] = await db.select().from(doctorProfiles).where(eq(doctorProfiles.publicSlug, slug));
    if (!doctor) {
      return c.json({ success: false, error: "Médico no encontrado." }, 404);
    }

    // Cargar especialidades del médico
    const docSpecialties = await db
      .select({
        name: specialties.name
      })
      .from(doctorSpecialties)
      .innerJoin(specialties, eq(doctorSpecialties.specialtyId, specialties.id))
      .where(eq(doctorSpecialties.doctorId, doctor.id));

    const specialtiesList = docSpecialties.map(s => s.name);

    // Cargar servicios del médico
    const services = await db.select().from(doctorServices).where(
      and(eq(doctorServices.doctorId, doctor.id), eq(doctorServices.isActive, true))
    );

    // Cargar ubicaciones/clínicas
    // JOIN entre doctorLocations y clinics
    const locations = await db
      .select({
        id: doctorLocations.id,
        clinicName: clinics.name,
        address: clinics.address,
        city: clinics.city,
        googleMapsUrl: clinics.googleMapsUrl,
        phone: clinics.phone,
        roomOrFloor: doctorLocations.roomOrFloor,
        isPrimary: doctorLocations.isPrimary,
        instructions: doctorLocations.instructions
      })
      .from(doctorLocations)
      .innerJoin(clinics, eq(doctorLocations.clinicId, clinics.id))
      .where(eq(doctorLocations.doctorId, doctor.id));

    // Cargar artículos recientes del médico
    const articles = await db.select().from(contentPosts).where(
      and(eq(contentPosts.doctorId, doctor.id), eq(contentPosts.status, "published"))
    );

    return c.json({
      success: true,
      data: {
        ...doctor,
        specialties: specialtiesList,
        services,
        locations,
        articles
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── DISPONIBILIDAD DE UN MÉDICO ───────────────────────────
publicRouter.get("/doctors/:doctorId/availability", async (c) => {
  const doctorId = c.req.param("doctorId");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const rules = await db.select().from(availabilityRules).where(
      and(eq(availabilityRules.doctorId, doctorId), eq(availabilityRules.isActive, true))
    );
    
    // Formatear disponibilidad para consumo de la UI
    return c.json({ success: true, data: rules });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── ARTÍCULOS EDUCATIVOS ──────────────────────────────────
publicRouter.get("/articles", async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  try {
    const list = await db.select().from(contentPosts).where(eq(contentPosts.status, "published"));
    return c.json({ success: true, data: list });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── ARTÍCULO INDIVIDUAL ───────────────────────────────────
publicRouter.get("/articles/:slug", async (c) => {
  const slug = c.req.param("slug");
  const db = getDb(c.env.DATABASE_URL);
  try {
    const [article] = await db.select().from(contentPosts).where(eq(contentPosts.slug, slug));
    if (!article) {
      return c.json({ success: false, error: "Artículo no encontrado." }, 404);
    }
    return c.json({ success: true, data: article });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});
