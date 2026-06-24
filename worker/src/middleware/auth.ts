import type { MiddlewareHandler } from "hono";
import { verify } from "hono/jwt";
import { getCookie } from "hono/cookie";

export interface UserSession {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export type HonoEnv = {
  Variables: {
    user: UserSession;
  };
  Bindings: {
    DATABASE_URL: string;
    JWT_SECRET: string;
    BUCKET: any; // R2Bucket
    R2_ACCESS_KEY_ID: string;
    R2_SECRET_ACCESS_KEY: string;
    R2_ENDPOINT: string;
    CLOUDFLARE_ACCOUNT_ID: string;
    AI?: any;
  };
};

/**
 * Middleware para validar el token JWT desde cookies HttpOnly o el encabezado Authorization
 */
export const authMiddleware = (): MiddlewareHandler<HonoEnv> => {
  return async (c, next) => {
    // 1. Intentar leer de cookie HttpOnly primero (Requisito PRD)
    let token = getCookie(c, "auth_token");
    
    // 2. Fallback a encabezado Authorization (para desarrollo/compatibilidad)
    if (!token) {
      const authHeader = c.req.header("Authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return c.json({ success: false, error: "No autenticado. Token ausente." }, 401);
    }

    try {
      const decoded = await verify(token, c.env.JWT_SECRET, "HS256") as any;
      if (!decoded || !decoded.id || !decoded.role) {
        return c.json({ success: false, error: "Sesión inválida." }, 401);
      }

      c.set("user", {
        id: decoded.id,
        email: decoded.email,
        fullName: decoded.fullName,
        role: decoded.role
      });

      await next();
    } catch (err) {
      return c.json({ success: false, error: "Token inválido o expirado." }, 401);
    }
  };
};

/**
 * Middleware para restringir acceso por roles (RBAC)
 */
export const requireRoles = (allowedRoles: string[]): MiddlewareHandler<HonoEnv> => {
  return async (c, next) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ success: false, error: "No autorizado." }, 401);
    }

    if (!allowedRoles.includes(user.role)) {
      return c.json({ success: false, error: "Permisos insuficientes para esta operación." }, 403);
    }

    await next();
  };
};
