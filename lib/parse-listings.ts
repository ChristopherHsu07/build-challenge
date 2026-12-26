import type { NewProperty } from "../db/schema";

/** Validates raw seed records and maps them to database rows. */
export function parseListings(raw: unknown): NewProperty[] {
  if (!Array.isArray(raw)) throw new Error("Expected a list of listings.");
  const listings = raw.map(parseListing);
  const ids = new Set(listings.map((listing) => listing.id));
  if (ids.size !== listings.length) throw new Error("Duplicate listing IDs.");
  return listings;
}

function parseListing(raw: unknown, index: number): NewProperty {
  const record = (raw ?? {}) as Record<string, unknown>;

  const fail = (field: string): never => {
    throw new Error(
      `Listing ${record.id ?? `at index ${index}`}: invalid "${field}".`,
    );
  };
  const text = (field: string): string => {
    const value = record[field];
    return typeof value === "string" && value.trim() ? value : fail(field);
  };
  const optionalNumber = (field: string): number | null => {
    const value = record[field];
    if (value === null || value === undefined) return null;
    return typeof value === "number" && Number.isFinite(value) && value >= 0
      ? value
      : fail(field);
  };
  const optionalInteger = (field: string): number | null => {
    const value = optionalNumber(field);
    return value === null || Number.isInteger(value) ? value : fail(field);
  };
  const integer = (field: string): number =>
    optionalInteger(field) ?? fail(field);

  return {
    id: text("id"),
    address: text("address"),
    city: text("city"),
    state: text("state"),
    zip: text("zip"),
    propertyType: text("property_type"),
    beds: optionalInteger("beds"),
    baths: optionalNumber("baths"),
    sqft: optionalInteger("sqft"),
    yearBuilt: optionalInteger("year_built"),
    lotSqft: optionalInteger("lot_sqft"),
    listPrice: integer("list_price"),
    arvEstimate: optionalInteger("arv_estimate"),
    repairEstimate: optionalInteger("repair_estimate"),
    rentEstimateMonthly: optionalInteger("rent_estimate_monthly"),
    daysListed: integer("days_listed"),
    status: text("status"),
    source: text("source"),
  };
}
