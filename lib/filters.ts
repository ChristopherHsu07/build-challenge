import type { Property } from "../db/schema";
import { parseInput, type Range } from "./flip-edits";
import { type DaysLabel, type FlipResult, getDaysLabel } from "./flip-ranking";
import { DAYS_TEXT, GAP_LABELS } from "./flip-text";
import type { Mode } from "./picks";
import type { RentalResult } from "./rental-ranking";
import { LOAN_LABELS } from "./rental-text";

// Rules come from specs/shortlist-spec.md.

export type DealFilter = "under-limit" | "negotiable" | "comfortable" | "barely";

export type Filters = {
  /** The lowest deal label to include. Its options depend on the mode. */
  deal: DealFilter | null;
  days: DaysLabel | null;
  /** City and state, such as "Dallas, TX". */
  city: string | null;
  maxPrice: number | null;
  pending: boolean;
};

export const NO_FILTERS: Filters = {
  deal: null,
  days: null,
  city: null,
  maxPrice: null,
  pending: false,
};

export const PRICE_RANGE: Range = { min: 1, max: 100_000_000 };

export const DEAL_OPTIONS: Record<Mode, { value: DealFilter; label: string }[]> = {
  flip: [
    { value: "under-limit", label: GAP_LABELS["under-limit"] },
    { value: "negotiable", label: `${GAP_LABELS.negotiable} or better` },
  ],
  rent: [
    { value: "comfortable", label: LOAN_LABELS.comfortable },
    { value: "barely", label: "Covers the loan, even barely" },
  ],
};

export const DAYS_OPTIONS = (Object.keys(DAYS_TEXT) as DaysLabel[]).map((value) => ({
  value,
  label: DAYS_TEXT[value].label,
}));

type Place = Pick<Property, "city" | "state">;

export function cityName({ city, state }: Place): string {
  return `${city}, ${state}`;
}

export function listCities(listings: readonly Place[]): string[] {
  return [...new Set(listings.map(cityName))].sort();
}

/** Reads filters from the URL, ignoring any value that isn't an option. */
export function readFilters(
  params: Pick<URLSearchParams, "get">,
  mode: Mode,
  cities: readonly string[],
): Filters {
  const pick = <T extends string>(key: string, options: readonly T[]): T | null =>
    options.find((option) => option === params.get(key)) ?? null;

  return {
    deal: pick("deal", DEAL_OPTIONS[mode].map((option) => option.value)),
    days: pick("days", DAYS_OPTIONS.map((option) => option.value)),
    city: pick("city", cities),
    maxPrice: parseInput(params.get("max") ?? "", PRICE_RANGE),
    pending: params.get("pending") === "1",
  };
}

/** The query string for these filters, or "" when there are none. */
export function filterQuery(filters: Filters, mode: Mode = "flip"): string {
  const params = new URLSearchParams();
  if (mode === "rent") params.set("mode", mode);
  if (filters.deal) params.set("deal", filters.deal);
  if (filters.days) params.set("days", filters.days);
  if (filters.city) params.set("city", filters.city);
  if (filters.maxPrice !== null) params.set("max", String(filters.maxPrice));
  if (filters.pending) params.set("pending", "1");
  const query = params.toString();
  return query && `?${query}`;
}

export function picksHref(mode: Mode, filters: Filters): string {
  return `/${filterQuery(filters, mode)}`;
}

export function hasFilters(filters: Filters): boolean {
  return filterQuery(filters) !== "";
}

type Row<R> = { listing: Property; result: R };

export function matchesFlip({ listing, result }: Row<FlipResult>, filters: Filters): boolean {
  if (!matchesListing(listing, filters)) return false;
  if (filters.deal === null) return true;
  if (!result.scored) return false;
  return (
    result.gapLabel === "under-limit" ||
    (filters.deal === "negotiable" && result.gapLabel === "negotiable")
  );
}

export function matchesRent({ listing, result }: Row<RentalResult>, filters: Filters): boolean {
  if (!matchesListing(listing, filters)) return false;
  if (filters.deal === null) return true;
  if (!result.scored) return false;
  return (
    result.loanLabel === "comfortable" ||
    (filters.deal === "barely" && result.loanLabel === "barely")
  );
}

/** Pending listings are left out earlier, by the ranking. */
function matchesListing(listing: Property, { days, city, maxPrice }: Filters): boolean {
  return (
    (days === null || getDaysLabel(listing.daysListed) === days) &&
    (city === null || cityName(listing) === city) &&
    (maxPrice === null || listing.listPrice <= maxPrice)
  );
}
