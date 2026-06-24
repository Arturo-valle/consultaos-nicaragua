import { Hono } from "hono";
import { cors } from "hono/cors";
import { authRouter } from "./routes/auth";
import { publicRouter } from "./routes/public";
import { patientRouter } from "./routes/patient";
import { doctorRouter } from "./routes/doctor";
import { adminRouter } from "./routes/admin";
import { filesRouter } from "./routes/files";
import { aiRouter } from "./routes/ai";
import type { HonoEnv } from "./middleware/auth";

const app = new Hono<HonoEnv>();

// Configuración global de CORS para permitir solicitudes del frontend en desarrollo y producción
app.use(
  "/api/*",
  cors({
    origin: (origin) => {
      // Permitirlocalhost, localhost:5173, y el dominio de Cloudflare Pages
      if (!origin) return "*";
      if (origin.startsWith("http://localhost") || origin.includes("consultaos-nicaragua.pages.dev")) {
        return origin;
      }
      return "*";
    },
    credentials: true, // Permitir cookies seguras cruzadas
    allowMethods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    exposeHeaders: ["Content-Length", "X-Kuma-Revision"],
    maxAge: 600,
  })
);

// Ruta base del API
app.get("/api", (c) => {
  return c.json({
    success: true,
    message: "ConsultaOS Nicaragua API — Activa y Conectada",
    version: "1.0.0",
    timezone: "America/Managua"
  });
});

// Registrar módulos de rutas
app.route("/api/auth", authRouter);
app.route("/api/public", publicRouter);
app.route("/api/patient", patientRouter);
app.route("/api/doctor", doctorRouter);
app.route("/api/admin", adminRouter);
app.route("/api/files", filesRouter);
app.route("/api/ai", aiRouter);

// Manejo global de errores 404
app.notFound((c) => {
  return c.json({ success: false, error: "Endpoint no encontrado." }, 404);
});

// Manejo global de excepciones
app.onError((err, c) => {
  console.error("Excepción atrapada en Worker:", err);
  return c.json(
    {
      success: false,
      error: err.message || "Ocurrió un error interno en el servidor."
    },
    500
  );
});

export default app;
