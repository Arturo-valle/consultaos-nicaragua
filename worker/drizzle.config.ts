import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "../drizzle/schema.ts",
  out: "../drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: "postgresql://neondb_owner:npg_tcdyW2mev9oj@ep-twilight-dew-ajqvtbsa-pooler.c-3.us-east-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
  }
});
