import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from ".";
import { shortlistItems } from "./schema";

/** Oldest save first. */
export async function getSavedIds(userId: string): Promise<string[]> {
  const rows = await getDb()
    .select({ id: shortlistItems.propertyId })
    .from(shortlistItems)
    .where(eq(shortlistItems.userId, userId))
    .orderBy(asc(shortlistItems.createdAt), asc(shortlistItems.propertyId));
  return rows.map((row) => row.id);
}

export async function addSaved(userId: string, propertyId: string): Promise<void> {
  await getDb().insert(shortlistItems).values({ userId, propertyId }).onConflictDoNothing();
}

export async function removeSaved(userId: string, propertyId: string): Promise<void> {
  await getDb()
    .delete(shortlistItems)
    .where(and(eq(shortlistItems.userId, userId), eq(shortlistItems.propertyId, propertyId)));
}
