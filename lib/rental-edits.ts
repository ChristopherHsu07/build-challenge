import { asRecord, ESTIMATE_RANGE, isInRange, pickValid, type Range } from "./flip-edits";
import {
  DEFAULT_RENTAL_ASSUMPTIONS,
  type RentalAssumptions,
  type RentalListing,
  type StateCosts,
  stateCode,
} from "./rental-ranking";

export type SharedField = Exclude<keyof RentalAssumptions, "states">;
export type StateField = keyof StateCosts;

/**
 * Only values that differ from the listing or the defaults are kept. Repair
 * edits are not here: they are shared with flips and live in FlipEdits.
 */
export type RentalEdits = {
  rents: Record<string, number>;
  shared: Partial<Record<SharedField, number>>;
  /** Keyed by two-letter state code. */
  states: Record<string, Partial<StateCosts>>;
};

export const NO_RENTAL_EDITS: RentalEdits = { rents: {}, shared: {}, states: {} };

export const SHARED_RANGES: Record<SharedField, Range> = {
  managementPercent: { min: 0, max: 100 },
  maintenancePercent: { min: 0, max: 100 },
  // Below 100, because the loan label needs a loan to compare with.
  downPaymentPercent: { min: 0, max: 99 },
  loanRatePercent: { min: 0, max: 30 },
  loanYears: { min: 1, max: 40 },
  closingCostPercent: { min: 0, max: 100 },
};

export const STATE_RANGES: Record<StateField, Range> = {
  vacancyPercent: { min: 0, max: 100 },
  propertyTaxPercent: { min: 0, max: 100 },
  insurance: { min: 0, max: 1_000_000 },
};

const SHARED_FIELDS = Object.keys(SHARED_RANGES) as SharedField[];
const STATE_FIELDS = Object.keys(STATE_RANGES) as StateField[];

/** Keeps the valid parts of saved edits and ignores anything else. */
export function readRentalEdits(raw: unknown): RentalEdits {
  const saved = asRecord(raw);

  const rents: RentalEdits["rents"] = {};
  for (const [id, value] of Object.entries(asRecord(saved.rents))) {
    if (isInRange(value, ESTIMATE_RANGE)) rents[id] = value;
  }

  const states: RentalEdits["states"] = {};
  const savedStates = asRecord(saved.states);
  for (const code of Object.keys(DEFAULT_RENTAL_ASSUMPTIONS.states)) {
    const edit = pickValid(
      asRecord(savedStates[code]),
      STATE_FIELDS,
      (field) => STATE_RANGES[field],
    );
    if (Object.keys(edit).length > 0) states[code] = edit;
  }

  return {
    rents,
    shared: pickValid(asRecord(saved.shared), SHARED_FIELDS, (field) => SHARED_RANGES[field]),
    states,
  };
}

export function applyRentalAssumptions(edits: RentalEdits): RentalAssumptions {
  const states: Record<string, StateCosts | undefined> = {};
  for (const [code, costs] of Object.entries(DEFAULT_RENTAL_ASSUMPTIONS.states)) {
    states[code] = costs && { ...costs, ...edits.states[code] };
  }
  return { ...DEFAULT_RENTAL_ASSUMPTIONS, ...edits.shared, states };
}

export function applyRent<T extends RentalListing>(listing: T, edits: RentalEdits): T {
  const rent = edits.rents[listing.id];
  return rent === undefined ? listing : { ...listing, rentEstimateMonthly: rent };
}

/** `listing` must be the original, so setting its own value clears the edit. */
export function editRent(
  edits: RentalEdits,
  listing: RentalListing,
  value: number,
): RentalEdits {
  return value === listing.rentEstimateMonthly
    ? resetRent(edits, listing.id)
    : { ...edits, rents: { ...edits.rents, [listing.id]: value } };
}

export function resetRent(edits: RentalEdits, id: string): RentalEdits {
  const rents = { ...edits.rents };
  delete rents[id];
  return { ...edits, rents };
}

export function editShared(
  edits: RentalEdits,
  field: SharedField,
  value: number,
): RentalEdits {
  const shared = { ...edits.shared, [field]: value };
  if (value === DEFAULT_RENTAL_ASSUMPTIONS[field]) delete shared[field];
  return { ...edits, shared };
}

export function editStateCost(
  edits: RentalEdits,
  state: string,
  field: StateField,
  value: number,
): RentalEdits {
  const code = stateCode(state);
  const edit = { ...edits.states[code], [field]: value };
  if (value === DEFAULT_RENTAL_ASSUMPTIONS.states[code]?.[field]) delete edit[field];
  const states = { ...edits.states, [code]: edit };
  if (Object.keys(edit).length === 0) delete states[code];
  return { ...edits, states };
}

/** Resets the shared assumptions and one state's costs. Other states stay. */
export function resetRentalAssumptions(edits: RentalEdits, state: string): RentalEdits {
  const states = { ...edits.states };
  delete states[stateCode(state)];
  return { ...edits, shared: {}, states };
}

export function isRentEdited(edits: RentalEdits, id: string): boolean {
  return edits.rents[id] !== undefined;
}

export function hasRentalEdits({ rents, shared, states }: RentalEdits): boolean {
  return [rents, shared, states].some((group) => Object.keys(group).length > 0);
}
