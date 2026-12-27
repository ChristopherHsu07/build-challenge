import {
  DEFAULT_FLIP_ASSUMPTIONS,
  type FlipAssumptions,
  type FlipListing,
} from "./flip-ranking";

export type EstimateField = "arvEstimate" | "repairEstimate";
export type AssumptionField = keyof FlipAssumptions;

/** Only values that differ from the listing or the defaults are kept. */
export type FlipEdits = {
  assumptions: Partial<FlipAssumptions>;
  listings: Record<string, Partial<Record<EstimateField, number>>>;
};

export type Range = { min: number; max: number };

export const NO_EDITS: FlipEdits = { assumptions: {}, listings: {} };

export const ESTIMATE_RANGE: Range = { min: 1, max: 100_000_000 };

export const ASSUMPTION_RANGES: Record<AssumptionField, Range> = {
  maxOfferPercent: { min: 1, max: 100 },
  buyingCostPercent: { min: 0, max: 100 },
  holdingCostPercentPerMonth: { min: 0, max: 100 },
  holdingMonths: { min: 0, max: 60 },
  sellingCostPercent: { min: 0, max: 100 },
  discountPercentPer30Days: { min: 0, max: 100 },
  discountCapPercent: { min: 0, max: 100 },
};

const ESTIMATE_FIELDS: EstimateField[] = ["arvEstimate", "repairEstimate"];
const ASSUMPTION_FIELDS = Object.keys(ASSUMPTION_RANGES) as AssumptionField[];

export function isInRange(value: unknown, { min, max }: Range): value is number {
  return typeof value === "number" && value >= min && value <= max;
}

/** Reads typed text such as "$27,000". Returns null unless it is in range. */
export function parseInput(text: string, range: Range): number | null {
  const cleaned = text.replace(/[$,%\s]/g, "");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return isInRange(value, range) ? value : null;
}

/** Keeps the valid parts of saved edits and ignores anything else. */
export function readEdits(raw: unknown): FlipEdits {
  const saved = asRecord(raw);
  const listings: FlipEdits["listings"] = {};
  for (const [id, value] of Object.entries(asRecord(saved.listings))) {
    const edit = pickValid(asRecord(value), ESTIMATE_FIELDS, () => ESTIMATE_RANGE);
    if (Object.keys(edit).length > 0) listings[id] = edit;
  }
  return {
    assumptions: pickValid(
      asRecord(saved.assumptions),
      ASSUMPTION_FIELDS,
      (field) => ASSUMPTION_RANGES[field],
    ),
    listings,
  };
}

export function applyAssumptions(edits: FlipEdits): FlipAssumptions {
  return { ...DEFAULT_FLIP_ASSUMPTIONS, ...edits.assumptions };
}

export function applyEstimates<T extends FlipListing>(listing: T, edits: FlipEdits): T {
  return { ...listing, ...edits.listings[listing.id] };
}

/** `listing` must be the original, so setting its own value clears the edit. */
export function editEstimate(
  edits: FlipEdits,
  listing: FlipListing,
  field: EstimateField,
  value: number,
): FlipEdits {
  const edit = { ...edits.listings[listing.id], [field]: value };
  if (value === listing[field]) delete edit[field];
  const rest = resetListing(edits, listing.id);
  return Object.keys(edit).length > 0
    ? { ...rest, listings: { ...rest.listings, [listing.id]: edit } }
    : rest;
}

export function editAssumption(
  edits: FlipEdits,
  field: AssumptionField,
  value: number,
): FlipEdits {
  const assumptions = { ...edits.assumptions, [field]: value };
  if (value === DEFAULT_FLIP_ASSUMPTIONS[field]) delete assumptions[field];
  return { ...edits, assumptions };
}

export function resetListing(edits: FlipEdits, id: string): FlipEdits {
  const listings = { ...edits.listings };
  delete listings[id];
  return { ...edits, listings };
}

export function resetAssumptions(edits: FlipEdits): FlipEdits {
  return { ...edits, assumptions: {} };
}

export function isListingEdited(edits: FlipEdits, id: string): boolean {
  return edits.listings[id] !== undefined;
}

export function isRepairEdited(edits: FlipEdits, id: string): boolean {
  return edits.listings[id]?.repairEstimate !== undefined;
}

export function hasRepairEdits(edits: FlipEdits): boolean {
  return Object.keys(edits.listings).some((id) => isRepairEdited(edits, id));
}

/** Clears repair edits on one listing, or on all. ARV and assumption edits stay. */
export function resetRepairs(edits: FlipEdits, onlyId?: string): FlipEdits {
  const listings: FlipEdits["listings"] = {};
  for (const [id, edit] of Object.entries(edits.listings)) {
    const rest = { ...edit };
    if (onlyId === undefined || id === onlyId) delete rest.repairEstimate;
    if (Object.keys(rest).length > 0) listings[id] = rest;
  }
  return { ...edits, listings };
}

export function areAssumptionsEdited(edits: FlipEdits): boolean {
  return Object.keys(edits.assumptions).length > 0;
}

export function hasEdits(edits: FlipEdits): boolean {
  return areAssumptionsEdited(edits) || Object.keys(edits.listings).length > 0;
}

export function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

export function pickValid<K extends string>(
  source: Record<string, unknown>,
  fields: K[],
  rangeOf: (field: K) => Range,
): Partial<Record<K, number>> {
  const valid: Partial<Record<K, number>> = {};
  for (const field of fields) {
    const value = source[field];
    if (isInRange(value, rangeOf(field))) valid[field] = value;
  }
  return valid;
}
