import "server-only";
import { inArray } from "drizzle-orm";
import { getDb } from ".";
import { properties, type Property } from "./schema";

export async function getPropertiesByIds(ids: string[]): Promise<Property[]> {
  return getDb().select().from(properties).where(inArray(properties.id, ids));
}
