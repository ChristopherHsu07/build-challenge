import { config } from "dotenv";

/** Reads .env.local, or the file named by ENV_FILE. */
export function loadEnvFile() {
  const envFile = process.env.ENV_FILE;
  // A file named explicitly wins over the shell, and must exist, so a typo
  // can't silently send a command to a different database.
  const result = config({
    path: envFile ?? ".env.local",
    override: Boolean(envFile),
    quiet: true,
  });
  if (envFile && result.error) {
    throw new Error(`Could not read ENV_FILE "${envFile}".`);
  }
}
