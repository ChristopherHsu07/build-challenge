import "server-only";
import { connection } from "next/server";
import { getProperties } from "@/db/queries";
import type { Property } from "@/db/schema";
import { listCities, picksHref, readFilters } from "./filters";
import type { Mode } from "./picks";
import { getVisitorSavedIds } from "./visitor";

/** What every page needs: all listings, to work out ranks, and the shortlist. */
export async function loadListings() {
  await connection(); // Read listings on every request, not at build time.
  const [listings, savedIds] = await Promise.all([getProperties(), getVisitorSavedIds()]);
  return { listings, savedIds };
}

/** Links to the picks page with the filters carried in this page's own URL. */
export function backToPicks(
  searchParams: Record<string, string | string[] | undefined>,
  mode: Mode,
  listings: Property[],
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string") params.set(key, value);
  }
  return picksHref(mode, readFilters(params, mode, listCities(listings)));
}
