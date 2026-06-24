import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: "postgresql://neondb_owner:npg_tcdyW2mev9oj@ep-twilight-dew-ajqvtbsa.c-3.us-east-2.aws.neon.tech/neondb?sslmode=require"
  }
});
