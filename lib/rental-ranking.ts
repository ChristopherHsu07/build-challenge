import type { Property } from "../db/schema";
import {
  type DaysLabel,
  getDaysLabel,
  isPending,
  isUsable,
  numberRanks,
  percentOf,
} from "./flip-ranking";

// Formulas, defaults and cutoffs come from specs/rental-ranking-spec.md.

export type StateCosts = {
  vacancyPercent: number;
  /** Share of the list price, per year. */
  propertyTaxPercent: number;
  /** Dollars per year. */
  insurance: number;
};

/** Percent values are whole percentages: 10 means 10%. */
export type RentalAssumptions = {
  managementPercent: number;
  maintenancePercent: number;
  downPaymentPercent: number;
  loanRatePercent: number;
  loanYears: number;
  closingCostPercent: number;
  /** Keyed by two-letter state code. */
  states: Readonly<Record<string, StateCosts | undefined>>;
};

export const DEFAULT_RENTAL_ASSUMPTIONS: Readonly<RentalAssumptions> = {
  managementPercent: 10,
  maintenancePercent: 15,
  downPaymentPercent: 25,
  loanRatePercent: 7.75,
  loanYears: 30,
  closingCostPercent: 3,
  states: {
    TX: { vacancyPercent: 9.2, propertyTaxPercent: 2.04, insurance: 4582 },
    GA: { vacancyPercent: 9.2, propertyTaxPercent: 1.61, insurance: 2301 },
    TN: { vacancyPercent: 9.2, propertyTaxPercent: 1.11, insurance: 3198 },
    IN: { vacancyPercent: 7.1, propertyTaxPercent: 2.19, insurance: 2869 },
    MO: { vacancyPercent: 7.1, propertyTaxPercent: 1.52, insurance: 3783 },
  },
};

const HIGH_RENT_PERCENT = 14.5;

export type RentalListing = Pick<
  Property,
  "id" | "state" | "repairEstimate" | "rentEstimateMonthly" | "daysListed" | "status"
> & { listPrice: number | null };

export type RentalInput = "listPrice" | "repairEstimate" | "rentEstimateMonthly";
export type LoanLabel = "comfortable" | "barely" | "loses-money";

/** Dollar and percent figures are unrounded. Round only for display. */
export type RentalScore = {
  scored: true;
  /** Price and repairs. Closing costs count only toward cash invested. */
  totalCost: number;
  yearlyRent: number;
  vacancy: number;
  management: number;
  maintenance: number;
  propertyTax: number;
  insurance: number;
  /** Net operating income: yearly rent left after running costs. */
  noi: number;
  capRatePercent: number;
  loan: number;
  /** Principal and interest, per month. */
  loanPayment: number;
  /** Per month, before income tax. */
  cashFlow: number;
  cashInvested: number;
  cashOnCashPercent: number;
  /** Debt service coverage ratio: how many times NOI covers the loan. */
  dscr: number;
  loanLabel: LoanLabel;
  daysLabel: DaysLabel;
  /** Rent is unusually high for the cost, so it needs checking. */
  highRent: boolean;
  /** Looks good but hasn't sold. Shown instead of the high-rent warning. */
  verifyEstimates: boolean;
};

export type RentalUnscored = {
  scored: false;
  /** Inputs that are missing, zero or negative. */
  invalidInputs: RentalInput[];
  /** Set when there are no default costs for the listing's state. */
  unknownState?: string;
};

export type RentalResult = RentalScore | RentalUnscored;

export function scoreRental(
  listing: RentalListing,
  assumptions: RentalAssumptions = DEFAULT_RENTAL_ASSUMPTIONS,
): RentalResult {
  const { listPrice, repairEstimate, rentEstimateMonthly, state } = listing;
  const stateCosts = assumptions.states[stateCode(state)];

  if (
    !isUsable(listPrice) ||
    !isUsable(repairEstimate) ||
    !isUsable(rentEstimateMonthly) ||
    !stateCosts
  ) {
    const inputs = { listPrice, repairEstimate, rentEstimateMonthly };
    return {
      scored: false,
      invalidInputs: (Object.keys(inputs) as RentalInput[]).filter(
        (input) => !isUsable(inputs[input]),
      ),
      ...(!stateCosts && { unknownState: state }),
    };
  }

  const totalCost = listPrice + repairEstimate;
  const yearlyRent = rentEstimateMonthly * 12;
  const vacancy = percentOf(yearlyRent, stateCosts.vacancyPercent);
  const management = percentOf(yearlyRent - vacancy, assumptions.managementPercent);
  const maintenance = percentOf(yearlyRent, assumptions.maintenancePercent);
  const propertyTax = percentOf(listPrice, stateCosts.propertyTaxPercent);
  const { insurance } = stateCosts;
  const noi = yearlyRent - vacancy - management - maintenance - propertyTax - insurance;

  const downPayment = percentOf(listPrice, assumptions.downPaymentPercent);
  const loan = listPrice - downPayment;
  const loanPayment = getLoanPayment(loan, assumptions);
  const cashFlow = noi / 12 - loanPayment;
  const cashInvested =
    downPayment + repairEstimate + percentOf(listPrice, assumptions.closingCostPercent);

  const dscr = noi / (loanPayment * 12);
  const loanLabel = getLoanLabel(dscr);
  const daysLabel = getDaysLabel(listing.daysListed);

  return {
    scored: true,
    totalCost,
    yearlyRent,
    vacancy,
    management,
    maintenance,
    propertyTax,
    insurance,
    noi,
    capRatePercent: (noi * 100) / totalCost,
    loan,
    loanPayment,
    cashFlow,
    cashInvested,
    cashOnCashPercent: (cashFlow * 12 * 100) / cashInvested,
    dscr,
    loanLabel,
    daysLabel,
    highRent: (yearlyRent * 100) / totalCost > HIGH_RENT_PERCENT,
    verifyEstimates: daysLabel === "stale" && loanLabel === "comfortable",
  };
}

/**
 * Best rental first: cap rate, then cash flow, then ID to keep the order stable.
 * Listings that can't be scored go last. They and pending listings get no rank.
 */
export function rankRentals<T extends RentalListing>(
  listings: readonly T[],
  {
    assumptions = DEFAULT_RENTAL_ASSUMPTIONS,
    includePending = false,
  }: { assumptions?: RentalAssumptions; includePending?: boolean } = {},
): { listing: T; result: RentalResult; rank: number | null }[] {
  const sorted = listings
    .filter((listing) => includePending || !isPending(listing))
    .map((listing) => ({ listing, result: scoreRental(listing, assumptions) }))
    .sort(
      (a, b) =>
        compareResults(a.result, b.result) ||
        a.listing.id.localeCompare(b.listing.id),
    );
  return numberRanks(sorted);
}

/** The key used for state costs: " tx" becomes "TX". */
export function stateCode(state: string): string {
  return state.trim().toUpperCase();
}

function compareResults(a: RentalResult, b: RentalResult): number {
  if (a.scored && b.scored) {
    return b.capRatePercent - a.capRatePercent || b.cashFlow - a.cashFlow;
  }
  return Number(b.scored) - Number(a.scored);
}

function getLoanPayment(
  loan: number,
  { loanRatePercent, loanYears }: RentalAssumptions,
): number {
  const months = loanYears * 12;
  if (loanRatePercent === 0) return loan / months;
  const rate = loanRatePercent / 100 / 12;
  return (loan * rate) / (1 - (1 + rate) ** -months);
}

function getLoanLabel(dscr: number): LoanLabel {
  if (dscr >= 1.25) return "comfortable";
  return dscr >= 1 ? "barely" : "loses-money";
}
