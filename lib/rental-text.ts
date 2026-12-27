import { formatFigure, formatNumber, formatRate } from "./format";
import type { SharedField, StateField } from "./rental-edits";
import type {
  LoanLabel,
  RentalAssumptions,
  RentalInput,
  RentalScore,
  RentalUnscored,
} from "./rental-ranking";

export const LOAN_LABELS: Record<LoanLabel, string> = {
  comfortable: "Covers the loan comfortably",
  barely: "Barely covers the loan",
  "loses-money": "Loses money each month",
};

export const HIGH_RENT_WARNING =
  "Rent looks high for the price. Check local rents first.";

export const VERIFY_RENT_WARNING =
  "Looks great on paper, but hasn’t sold. Check the rent and repairs first.";

type AssumptionField<F> = {
  field: F;
  label: string;
  unit: "$" | "%" | "years";
  /** Where the default comes from. See the spec's sources table. */
  basis: string;
};

export const STATE_FIELDS: AssumptionField<StateField>[] = [
  {
    field: "vacancyPercent",
    label: "Vacancy, share of rent",
    unit: "%",
    basis: "Census Bureau regional rate, not a city rate.",
  },
  {
    field: "propertyTaxPercent",
    label: "Property tax a year, share of price",
    unit: "%",
    basis: "Published rate modeled on the state’s largest city.",
  },
  {
    field: "insurance",
    label: "Insurance a year",
    unit: "$",
    basis: "Published state average for homeowners. Landlord policies may differ.",
  },
];

export const SHARED_GROUPS: {
  title: string;
  note: string;
  fields: AssumptionField<SharedField>[];
}[] = [
  {
    title: "Running costs",
    note: "Change the ranking.",
    fields: [
      {
        field: "managementPercent",
        label: "Management, share of rent after vacancy",
        unit: "%",
        basis: "Default 10%: the middle of a published 8–12% range.",
      },
      {
        field: "maintenancePercent",
        label: "Maintenance and replacements, share of rent",
        unit: "%",
        basis: "Default 15%: partly from landlords’ advice, partly our own assumption.",
      },
    ],
  },
  {
    title: "Loan",
    note: "Changes the loan payment, cash flow, cash-on-cash return and loan label only. The order stays the same.",
    fields: [
      {
        field: "downPaymentPercent",
        label: "Down payment, share of price",
        unit: "%",
        basis: "Default 25%: within a published 20–25% range.",
      },
      {
        field: "loanRatePercent",
        label: "Loan rate a year, fixed",
        unit: "%",
        basis: "Default 7.75%: our estimate from published mortgage rates.",
      },
      {
        field: "loanYears",
        label: "Loan length",
        unit: "years",
        basis: "Default 30: our own assumption.",
      },
    ],
  },
  {
    title: "Closing costs",
    note: "Change cash-on-cash return only.",
    fields: [
      {
        field: "closingCostPercent",
        label: "Closing costs, share of price",
        unit: "%",
        basis: "Default 3%: within a published 2–5% range.",
      },
    ],
  },
];

const INPUT_NAMES: Record<RentalInput, string> = {
  listPrice: "list price",
  repairEstimate: "repairs",
  rentEstimateMonthly: "rent",
};

export function rentalUnscoredReason({
  invalidInputs,
  unknownState,
}: RentalUnscored): string {
  const reasons: string[] = [];
  if (invalidInputs.length > 0) {
    const names = invalidInputs.map((input) => INPUT_NAMES[input]).join(", ");
    reasons.push(`Missing or not above $0: ${names}.`);
  }
  if (unknownState !== undefined) {
    reasons.push(`No tax, insurance or vacancy figures for state: ${unknownState || "not provided"}.`);
  }
  return reasons.join(" ");
}

export function rentalExplanation({
  downPaymentPercent,
  loanRatePercent,
  loanYears,
}: RentalAssumptions): string {
  return (
    "Ranked by yearly return before loan: a year’s rent minus running costs, as a percent of price plus repairs. " +
    "Rent and repairs are estimates. " +
    `Cash flow assumes you put ${formatRate(downPaymentPercent)} down on a ${formatNumber(loanYears)}-year loan ` +
    `at ${formatRate(loanRatePercent)} and pay for repairs in cash.`
  );
}

export function rentalReason({ capRatePercent, cashFlow }: RentalScore): string {
  const size = formatFigure({ value: Math.abs(capRatePercent), format: "percent" });
  const amount = formatFigure({ value: Math.abs(cashFlow), format: "usd" });
  return (
    `${capRatePercent < 0 ? "Loses" : "Earns"} ${size} a year before the loan. ` +
    `Estimated ${Math.round(cashFlow) < 0 ? "loss" : "cash flow"} ${amount} a month.`
  );
}
