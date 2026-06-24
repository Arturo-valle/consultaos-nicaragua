import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import * as schema from "./schema";

// Necesario en entornos de Cloudflare Workers para habilitar websockets
// neonConfig.webSocketConstructor = WebSocket; // Opcional, node-postgres lo maneja si es neon-serverless en workers

export function getDb(databaseUrl: string) {
  const pool = new Pool({ connectionString: databaseUrl });
  return drizzle(pool, { schema });
}
