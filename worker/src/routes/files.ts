import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { getDb } from "../db";
import { files } from "../schema";
import type { HonoEnv } from "../middleware/auth";
import { authMiddleware } from "../middleware/auth";

export const filesRouter = new Hono<HonoEnv>();

filesRouter.use("*", authMiddleware());

// ─── SUBIR ARCHIVO DIRECTO A R2 ────────────────────────────
filesRouter.post("/upload", async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const body = await c.req.parseBody();
    const file = body.file as File;
    const fileCategory = (body.category as string) || "medical_document"; // profile_photo, credential, lab_result, etc.
    const visibility = (body.visibility as string) || "private"; // private, doctor_patient_shared, public
    
    if (!file) {
      return c.json({ success: false, error: "No se proporcionó ningún archivo." }, 400);
    }

    const fileData = await file.arrayBuffer();
    const fileId = crypto.randomUUID();
    const fileExtension = file.name.split(".").pop();
    const r2Key = `${session.id}/${fileId}.${fileExtension}`;
    const bucketName = "consultaos-files";

    // 1. Guardar archivo binario en R2 usando el binding
    if (!c.env.BUCKET) {
      return c.json({ success: false, error: "Binding de R2 BUCKET no configurado." }, 500);
    }

    await c.env.BUCKET.put(r2Key, fileData, {
      httpMetadata: { contentType: file.type }
    });

    // 2. Registrar metadata en base de datos Neon
    const [newFile] = await db.insert(files).values({
      id: fileId,
      ownerUserId: session.id,
      bucket: bucketName,
      r2Key: r2Key,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      fileCategory: fileCategory,
      visibility: visibility,
      uploadedByUserId: session.id
    }).returning();

    return c.json({ success: true, data: newFile });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── VER / DESCARGAR ARCHIVO DE R2 CON VALIDACIÓN ──────────
filesRouter.get("/:id", async (c) => {
  const id = c.req.param("id");
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);

  try {
    const [fileMeta] = await db.select().from(files).where(eq(files.id, id));
    if (!fileMeta) {
      return c.json({ success: false, error: "Archivo no encontrado en base de datos." }, 404);
    }

    // Validación básica de privacidad del MVP
    // Solo el propietario, el médico o admin con acceso pueden ver archivos privados
    if (fileMeta.visibility === "private" && fileMeta.ownerUserId !== session.id && session.role !== "admin") {
      return c.json({ success: false, error: "No tienes permiso para acceder a este archivo." }, 403);
    }

    // Obtener archivo binario de R2
    if (!c.env.BUCKET) {
      return c.json({ success: false, error: "Binding de R2 BUCKET no configurado." }, 500);
    }

    const r2Object = await c.env.BUCKET.get(fileMeta.r2Key);
    if (!r2Object) {
      return c.json({ success: false, error: "El archivo no existe en el almacenamiento R2." }, 404);
    }

    // Servir el archivo con el MIME type correcto
    c.header("Content-Type", fileMeta.mimeType || "application/octet-stream");
    c.header("Content-Disposition", `inline; filename="${fileMeta.fileName}"`);
    return c.body(r2Object.body);
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// ─── ELIMINAR ARCHIVO ──────────────────────────────────────
filesRouter.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);

  try {
    const [fileMeta] = await db.select().from(files).where(eq(files.id, id));
    if (!fileMeta) {
      return c.json({ success: false, error: "Archivo no encontrado." }, 404);
    }

    if (fileMeta.ownerUserId !== session.id && session.role !== "admin") {
      return c.json({ success: false, error: "No tienes permiso para eliminar este archivo." }, 403);
    }

    // Eliminar de R2
    if (c.env.BUCKET) {
      await c.env.BUCKET.delete(fileMeta.r2Key);
    }

    // Eliminar de base de datos
    await db.delete(files).where(eq(files.id, id));

    return c.json({ success: true, message: "Archivo eliminado correctamente." });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});
