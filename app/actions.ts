"use server";

import { refresh } from "next/cache";
import { addSaved, removeSaved } from "@/db/shortlist";
import { getVisitorId, keepVisitorId } from "@/lib/visitor";

/** Returns false if the change wasn't saved. Anyone can call this directly. */
export async function setSaved(propertyId: string, saved: boolean): Promise<boolean> {
  if (typeof propertyId !== "string" || typeof saved !== "boolean") return false;
  try {
    if (saved) {
      await addSaved(await keepVisitorId(), propertyId);
    } else {
      const visitorId = await getVisitorId();
      if (visitorId) await removeSaved(visitorId, propertyId);
    }
  } catch (error) {
    console.error("Shortlist change failed", error);
    return false;
  }
  refresh();
  return true;
}
