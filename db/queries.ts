import "server-only";
import { getDb } from ".";
import { properties, type Property } from "./schema";

export async function getProperties(): Promise<Property[]> {
  return getDb().select().from(properties);
}
