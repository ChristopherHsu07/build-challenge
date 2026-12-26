import { defineConfig } from "drizzle-kit";
import { loadEnvFile } from "./scripts/load-env";

loadEnvFile();

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? "" },
});
