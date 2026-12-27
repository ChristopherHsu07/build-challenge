import type { Property } from "../db/schema";
import { cityName } from "./filters";
import { applyAssumptions, applyEstimates, type FlipEdits, isListingEdited } from "./flip-edits";
import { getDaysLabel, isPending, scoreFlip } from "./flip-ranking";
import { DAYS_TEXT, GAP_LABELS, unscoredReason } from "./flip-text";
import { formatFigure } from "./format";
import {
  applyRent,
  applyRentalAssumptions,
  isRentEdited,
  type RentalEdits,
} from "./rental-edits";
import { scoreRental } from "./rental-ranking";
import { LOAN_LABELS, rentalUnscoredReason } from "./rental-text";

export type ComparisonGroup = {
  title: string;
  rows: { label: string; value: string }[];
};

/** Every house has the same groups and rows, in the same order. */
export type ComparedHouse = {
  id: string;
  address: string;
  location: string;
  pending: boolean;
  edited: boolean;
  groups: ComparisonGroup[];
};

/** `listings` hold the stored values. Houses come back in the order saved. */
export function compareHouses(
  listings: readonly Property[],
  savedIds: readonly string[],
  flipEdits: FlipEdits,
  rentalEdits: RentalEdits,
): ComparedHouse[] {
  const flipAssumptions = applyAssumptions(flipEdits);
  const rentalAssumptions = applyRentalAssumptions(rentalEdits);

  return savedIds.flatMap((id) => {
    const original = listings.find((listing) => listing.id === id);
    if (!original) return [];
    const house = applyRent(applyEstimates(original, flipEdits), rentalEdits);
    const flip = scoreFlip(house, flipAssumptions);
    const rental = scoreRental(house, rentalAssumptions);

    return {
      id,
      address: house.address,
      location: cityName(house),
      pending: isPending(house),
      edited: isListingEdited(flipEdits, id) || isRentEdited(rentalEdits, id),
      groups: [
        group(
          "House",
          ["List price", "Repairs (est.)", "Days listed"],
          [
            usd(house.listPrice),
            usd(house.repairEstimate),
            `${house.daysListed} · ${DAYS_TEXT[getDaysLabel(house.daysListed)].label}`,
          ],
        ),
        group(
          "Flip",
          ["Room under max offer", "Profit (est.)", "Deal"],
          flip.scored
            ? [percent(flip.gapPercent), usd(flip.profit), GAP_LABELS[flip.gapLabel]]
            : ["Can’t score", "—", unscoredReason(flip)],
        ),
        group(
          "Rent",
          ["Yearly return before loan", "Cash flow (est.)", "Loan"],
          rental.scored
            ? [
                percent(rental.capRatePercent),
                formatFigure({ value: rental.cashFlow, format: "usdPerMonth" }),
                LOAN_LABELS[rental.loanLabel],
              ]
            : ["Can’t score", "—", rentalUnscoredReason(rental)],
        ),
      ],
    };
  });
}

export function shortlistSummary(count: number): string {
  return count === 3 ? "3 saved." : `${count} saved. Aim for 3.`;
}

function group(title: string, labels: string[], values: string[]): ComparisonGroup {
  return { title, rows: labels.map((label, index) => ({ label, value: values[index] })) };
}

function usd(value: number | null): string {
  return formatFigure({ value, format: "usd" });
}

function percent(value: number): string {
  return formatFigure({ value, format: "percent" });
}
