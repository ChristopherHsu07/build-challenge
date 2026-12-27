import type { Property } from "../db/schema";

// Formulas, defaults and cutoffs come from specs/flip-ranking-spec.md.

/** Percent values are whole percentages: 70 means 70%. */
export type FlipAssumptions = {
  maxOfferPercent: number;
  buyingCostPercent: number;
  holdingCostPercentPerMonth: number;
  holdingMonths: number;
  sellingCostPercent: number;
  discountPercentPer30Days: number;
  discountCapPercent: number;
};

export const DEFAULT_FLIP_ASSUMPTIONS: Readonly<FlipAssumptions> = {
  maxOfferPercent: 70,
  buyingCostPercent: 2,
  holdingCostPercentPerMonth: 1,
  holdingMonths: 6,
  sellingCostPercent: 8,
  discountPercentPer30Days: 1,
  discountCapPercent: 6,
};

export type FlipListing = Pick<
  Property,
  "id" | "arvEstimate" | "repairEstimate" | "daysListed" | "status"
> & { listPrice: number | null };

export type FlipInput = "listPrice" | "arvEstimate" | "repairEstimate";
export type GapLabel = "under-limit" | "negotiable" | "too-expensive";
export type DaysLabel = "new" | "normal" | "stale";

/** Dollar and percent figures are unrounded. Round only for display. */
export type FlipScore = {
  scored: true;
  /** The part of the ARV that covers the offer and repairs. */
  arvShare: number;
  maxOffer: number;
  gapDollars: number;
  gapPercent: number;
  gapLabel: GapLabel;
  buyingCosts: number;
  holdingCosts: number;
  sellingCosts: number;
  /** Price, repairs, buying and holding. Selling costs come out of the ARV. */
  totalCost: number;
  profit: number;
  returnOnCostPercent: number;
  likelyPrice: number;
  daysLabel: DaysLabel;
  /** Looks good but hasn't sold, so the ARV and repairs need checking. */
  verifyEstimates: boolean;
};

export type FlipUnscored = {
  scored: false;
  /** Inputs that are missing, zero or negative. */
  invalidInputs: FlipInput[];
};

export type FlipResult = FlipScore | FlipUnscored;

export function scoreFlip(
  listing: FlipListing,
  assumptions: FlipAssumptions = DEFAULT_FLIP_ASSUMPTIONS,
): FlipResult {
  const { listPrice, arvEstimate, repairEstimate, daysListed } = listing;

  if (!isUsable(listPrice) || !isUsable(arvEstimate) || !isUsable(repairEstimate)) {
    const inputs = { listPrice, arvEstimate, repairEstimate };
    return {
      scored: false,
      invalidInputs: (Object.keys(inputs) as FlipInput[]).filter(
        (input) => !isUsable(inputs[input]),
      ),
    };
  }

  const arvShare = percentOf(arvEstimate, assumptions.maxOfferPercent);
  const maxOffer = arvShare - repairEstimate;
  const gapDollars = maxOffer - listPrice;
  // Multiply first: dividing first can push an exact -5% past its cutoff.
  const gapPercent = (gapDollars * 100) / listPrice;
  const gapLabel = getGapLabel(gapPercent);

  const buyingCosts = percentOf(listPrice, assumptions.buyingCostPercent);
  const holdingCosts = percentOf(
    listPrice,
    assumptions.holdingCostPercentPerMonth * assumptions.holdingMonths,
  );
  const sellingCosts = percentOf(arvEstimate, assumptions.sellingCostPercent);
  const totalCost = listPrice + repairEstimate + buyingCosts + holdingCosts;
  const profit = arvEstimate - sellingCosts - totalCost;

  const discountPercent = Math.min(
    assumptions.discountCapPercent,
    (assumptions.discountPercentPer30Days * daysListed) / 30,
  );
  const daysLabel = getDaysLabel(daysListed);

  return {
    scored: true,
    arvShare,
    maxOffer,
    gapDollars,
    gapPercent,
    gapLabel,
    buyingCosts,
    holdingCosts,
    sellingCosts,
    totalCost,
    profit,
    returnOnCostPercent: (profit * 100) / totalCost,
    likelyPrice: listPrice - percentOf(listPrice, discountPercent),
    daysLabel,
    verifyEstimates: daysLabel === "stale" && gapLabel === "under-limit",
  };
}

/**
 * Best deal first: gap %, then profit, then ID to keep the order stable.
 * Listings that can't be scored go last. They and pending listings get no rank.
 */
export function rankFlips<T extends FlipListing>(
  listings: readonly T[],
  {
    assumptions = DEFAULT_FLIP_ASSUMPTIONS,
    includePending = false,
  }: { assumptions?: FlipAssumptions; includePending?: boolean } = {},
): { listing: T; result: FlipResult; rank: number | null }[] {
  const sorted = listings
    .filter((listing) => includePending || !isPending(listing))
    .map((listing) => ({ listing, result: scoreFlip(listing, assumptions) }))
    .sort(
      (a, b) =>
        compareResults(a.result, b.result) ||
        a.listing.id.localeCompare(b.listing.id),
    );
  return numberRanks(sorted);
}

/** Skips pending listings, so showing them doesn't shift the other ranks. */
export function numberRanks<
  T extends { listing: Pick<FlipListing, "status">; result: { scored: boolean } },
>(sorted: T[]): (T & { rank: number | null })[] {
  let last = 0;
  return sorted.map((row) => ({
    ...row,
    rank: row.result.scored && !isPending(row.listing) ? ++last : null,
  }));
}

function compareResults(a: FlipResult, b: FlipResult): number {
  if (a.scored && b.scored) {
    return b.gapPercent - a.gapPercent || b.profit - a.profit;
  }
  return Number(b.scored) - Number(a.scored);
}

export function isPending({ status }: Pick<FlipListing, "status">): boolean {
  return status.trim().toLowerCase() === "pending";
}

export function isUsable(value: number | null): value is number {
  return value !== null && Number.isFinite(value) && value > 0;
}

export function percentOf(amount: number, percent: number): number {
  return (amount * percent) / 100;
}

function getGapLabel(gapPercent: number): GapLabel {
  if (gapPercent >= 0) return "under-limit";
  return gapPercent >= -5 ? "negotiable" : "too-expensive";
}

export function getDaysLabel(daysListed: number): DaysLabel {
  if (daysListed < 15) return "new";
  return daysListed < 60 ? "normal" : "stale";
}
