import { readFileSync } from "node:fs";
import { getTableColumns, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { properties } from "../db/schema";
import { parseListings } from "../lib/parse-listings";
import { loadEnvFile } from "./load-env";

async function main() {
  loadEnvFile();
  const connectionString = process.env.DATABASE_URL_UNPOOLED;
  if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is not set.");

  const file = new URL("../data/properties.json", import.meta.url);
  const listings = parseListings(JSON.parse(readFileSync(file, "utf8")));

  // On conflict, overwrite every column except the key and creation time.
  const updates = Object.fromEntries(
    Object.entries(getTableColumns(properties))
      .filter(([key]) => !["id", "createdAt", "updatedAt"].includes(key))
      .map(([key, column]) => [key, sql.raw(`excluded."${column.name}"`)]),
  );

  const client = new Client({ connectionString });
  await client.connect();
  try {
    await drizzle(client)
      .insert(properties)
      .values(listings)
      .onConflictDoUpdate({
        target: properties.id,
        set: { ...updates, updatedAt: sql`now()` },
      });
    console.log(`Seeded ${listings.length} listings into ${client.host}.`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
