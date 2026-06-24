import { Hono } from "hono";
import { setCookie, deleteCookie } from "hono/cookie";
import { sign } from "hono/jwt";
import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { users, doctorProfiles, patientProfiles } from "../schema";
import type { HonoEnv } from "../middleware/auth";
import { authMiddleware } from "../middleware/auth";

export const authRouter = new Hono<HonoEnv>();

// Utilidad nativa de hashing SHA-256 compatible con Cloudflare Workers
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

// ─── REGISTRO ──────────────────────────────────────────────
authRouter.post("/register", async (c) => {
  const body = await c.req.json();
  const { email, full_name, password, role, phone } = body;

  if (!email || !full_name || !password || !phone) {
    return c.json({ success: false, error: "Faltan campos obligatorios." }, 400);
  }

  const userRole = role || "patient"; // default a paciente

  const db = getDb(c.env.DATABASE_URL);
  
  try {
    // 1. Verificar si el usuario ya existe
    const existingUsers = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    if (existingUsers.length > 0) {
      return c.json({ success: false, error: "El correo electrónico ya está registrado." }, 400);
    }

    // 2. Hash del password
    const hashedPassword = await hashPassword(password);

    // 3. Crear usuario
    const [newUser] = await db.insert(users).values({
      email: email.toLowerCase(),
      fullName: full_name,
      phone: phone,
      role: userRole,
      status: userRole === "doctor" ? "pending" : "active", // médicos requieren verificación
      passwordHash: hashedPassword,
    }).returning();

    // 4. Crear perfil correspondiente
    if (userRole === "doctor") {
      const slug = full_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
      await db.insert(doctorProfiles).values({
        userId: newUser.id,
        publicSlug: slug,
        displayName: `Dr. ${full_name}`,
        professionalTitle: "Médico General",
        bio: "Bio profesional en configuración.",
        yearsExperience: 1,
        minsaCode: "MINSA-0000",
        verificationStatus: "pending",
        defaultConsultationPrice: "500", // NIO por defecto
        currency: "NIO",
        whatsappNumber: phone,
        acceptsOnlineBooking: true,
        acceptsInPerson: true,
        acceptsVirtual: false,
      });
    } else if (userRole === "patient") {
      await db.insert(patientProfiles).values({
        userId: newUser.id,
        fullName: full_name,
        dateOfBirth: new Date("1990-01-01"),
        gender: "M",
        phone: phone,
        email: email.toLowerCase(),
        address: "Dirección",
        city: "Managua"
      });
    }

    // 5. Generar token JWT
    const payload = {
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 // 7 días
    };
    
    const token = await sign(payload, c.env.JWT_SECRET);

    // 6. Establecer cookie HttpOnly segura (PRD)
    setCookie(c, "auth_token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7 // 7 días
    });

    return c.json({
      success: true,
      data: {
        user: {
          id: newUser.id,
          email: newUser.email,
          full_name: newUser.fullName,
          role: newUser.role,
          phone: newUser.phone,
          status: newUser.status
        },
        token
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || "Error al registrar usuario." }, 500);
  }
});

// ─── LOGIN ─────────────────────────────────────────────────
authRouter.post("/login", async (c) => {
  const body = await c.req.json();
  const { email, password } = body;

  if (!email || !password) {
    return c.json({ success: false, error: "Correo y contraseña son requeridos." }, 400);
  }

  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    if (!user) {
      return c.json({ success: false, error: "Credenciales incorrectas." }, 401);
    }

    const hashedPassword = await hashPassword(password);
    if (user.passwordHash !== hashedPassword) {
      return c.json({ success: false, error: "Credenciales incorrectas." }, 401);
    }

    if (user.status === "suspended") {
      return c.json({ success: false, error: "Tu cuenta ha sido suspendida. Contacta soporte." }, 403);
    }

    // Actualizar última fecha de login
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));

    // Generar token JWT
    const payload = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 // 7 días
    };
    
    const token = await sign(payload, c.env.JWT_SECRET);

    // Establecer cookie HttpOnly segura
    setCookie(c, "auth_token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return c.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.fullName,
          role: user.role,
          phone: user.phone,
          status: user.status
        },
        token
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || "Error al iniciar sesión." }, 500);
  }
});

// ─── GET ME ────────────────────────────────────────────────
authRouter.get("/me", authMiddleware(), async (c) => {
  const session = c.get("user");
  const db = getDb(c.env.DATABASE_URL);
  
  try {
    const [user] = await db.select().from(users).where(eq(users.id, session.id));
    if (!user) {
      return c.json({ success: false, error: "Usuario no encontrado." }, 404);
    }
    
    return c.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        full_name: user.fullName,
        role: user.role,
        phone: user.phone,
        status: user.status
      }
    });
  } catch (err: any) {
    return c.json({ success: false, error: "Error de servidor." }, 500);
  }
});

// ─── LOGOUT ────────────────────────────────────────────────
authRouter.post("/logout", async (c) => {
  deleteCookie(c, "auth_token", {
    path: "/",
    secure: true,
    sameSite: "Lax"
  });
  return c.json({ success: true, message: "Sesión cerrada correctamente." });
});
