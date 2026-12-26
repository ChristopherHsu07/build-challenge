import type {
  DaysLabel,
  FlipAssumptions,
  FlipInput,
  FlipScore,
  FlipUnscored,
  GapLabel,
} from "./flip-ranking";
import { formatFigure, formatNumber } from "./format";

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

export const VERIFY_WARNING =
  "Looks great on paper, but hasn’t sold. Check the ARV and repairs first.";

/** `basis` says where each default comes from. See the spec's sources table. */
export const ASSUMPTION_GROUPS: {
  title: string;
  note: string;
  fields: {
    field: keyof FlipAssumptions;
    label: string;
    unit: "%" | "months";
    basis: string;
  }[];
}[] = [
  {
    title: "Max offer",
    note: "Changes the ranking.",
    fields: [
      {
        field: "maxOfferPercent",
        label: "Share of ARV",
        unit: "%",
        basis: "Default 70%: a published industry rule of thumb.",
      },
    ],
  },
  {
    title: "Costs",
    note: "Change profit and return on cost only. The order stays the same.",
    fields: [
      {
        field: "buyingCostPercent",
        label: "Buying costs, share of price",
        unit: "%",
        basis: "Default 2%: the middle of a published 1–3% range.",
      },
      {
        field: "holdingCostPercentPerMonth",
        label: "Holding costs a month, share of price",
        unit: "%",
        basis: "Default 1%: our own cautious assumption.",
      },
      {
        field: "holdingMonths",
        label: "Holding time",
        unit: "months",
        basis: "Default 6: rounded up from a published 151-day average.",
      },
      {
        field: "sellingCostPercent",
        label: "Selling costs, share of ARV",
        unit: "%",
        basis: "Default 8%: within published ranges.",
      },
    ],
  },
  {
    title: "Expected discount",
    note: "Changes the likely price only.",
    fields: [
      {
        field: "discountPercentPer30Days",
        label: "Discount per 30 days listed",
        unit: "%",
        basis: "Default 1%: our estimate from published sales data.",
      },
      {
        field: "discountCapPercent",
        label: "Largest discount",
        unit: "%",
        basis: "Default 6%: our own assumption.",
      },
    ],
  },
];

const INPUT_NAMES: Record<FlipInput, string> = {
  listPrice: "list price",
  arvEstimate: "ARV",
  repairEstimate: "repairs",
};

export function formatMonths(months: number): string {
  return `${formatNumber(months)} ${months === 1 ? "month" : "months"}`;
}

export function flipReason({ gapPercent, profit }: FlipScore): string {
  const size = formatFigure({ value: Math.abs(gapPercent), format: "percent" });
  const position =
    size === "0.0%"
      ? "Listed at about your max offer."
      : `Listed ${size} ${gapPercent > 0 ? "under" : "over"} your max offer.`;
  const amount = formatFigure({ value: Math.abs(profit), format: "usd" });
  return `${position} Estimated ${profit < 0 ? "loss" : "profit"} ${amount}.`;
}

export function unscoredReason({ invalidInputs }: FlipUnscored): string {
  const names = invalidInputs.map((input) => INPUT_NAMES[input]).join(", ");
  return `Missing or not above $0: ${names}.`;
}

export function flipExplanation(assumptions: FlipAssumptions): string {
  const { maxOfferPercent, holdingMonths } = assumptions;
  return (
    `Ranked by room under your max offer: ${formatNumber(maxOfferPercent)}% of after-repair value (ARV), minus repairs. ` +
    `ARV and repairs are estimates. Profit assumes you pay all cash and hold for ${formatMonths(holdingMonths)}.`
  );
}
