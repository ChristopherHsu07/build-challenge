import type {
  DaysLabel,
  FlipAssumptions,
  FlipInput,
  FlipUnscored,
  GapLabel,
} from "./flip-ranking";

export const GAP_LABELS: Record<GapLabel, string> = {
  "under-limit": "Under your limit",
  negotiable: "Worth negotiating",
  "too-expensive": "Too expensive",
};

export const DAYS_TEXT: Record<DaysLabel, { label: string; message: string }> = {
  new: { label: "New", message: "Move quickly if the numbers work." },
  normal: { label: "Normal", message: "Some room to negotiate." },
  stale: {
    label: "Stale",
    message: "More room to negotiate, but ask why it hasn’t sold.",
  },
};

const INPUT_NAMES: Record<FlipInput, string> = {
  listPrice: "list price",
  arvEstimate: "ARV",
  repairEstimate: "repairs",
};

export function unscoredReason({ invalidInputs }: FlipUnscored): string {
  const names = invalidInputs.map((input) => INPUT_NAMES[input]).join(", ");
  return `Missing or not above $0: ${names}.`;
}

export function flipExplanation(assumptions: FlipAssumptions): string {
  const { maxOfferPercent, holdingMonths } = assumptions;
  return (
    `Ranked by room under your max offer: ${maxOfferPercent}% of after-repair value (ARV), minus repairs. ` +
    `ARV and repairs are estimates. Profit assumes you pay all cash and hold for ${holdingMonths} months.`
  );
}
