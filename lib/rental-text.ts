import { formatNumber } from "./format";
import type {
  LoanLabel,
  RentalAssumptions,
  RentalInput,
  RentalUnscored,
} from "./rental-ranking";

export const LOAN_LABELS: Record<LoanLabel, string> = {
  comfortable: "Covers the loan comfortably",
  barely: "Barely covers the loan",
  "loses-money": "Loses money each month",
};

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
    `Cash flow assumes you put ${formatNumber(downPaymentPercent)}% down on a ${formatNumber(loanYears)}-year loan ` +
    // formatNumber keeps one decimal, which would show 7.75% as 7.8%.
    `at ${loanRatePercent}% and pay for repairs in cash.`
  );
}
