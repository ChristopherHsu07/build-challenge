"use client";

import { useSearchParams } from "next/navigation";
import type { Property } from "@/db/schema";
import { buildFlipCards, buildRentCards, type DealCardData } from "@/lib/deal-card";
import {
  type Filters,
  filterQuery,
  listCities,
  matchesFlip,
  matchesRent,
  picksHref,
  readFilters,
} from "@/lib/filters";
import {
  applyAssumptions,
  applyEstimates,
  hasEdits,
  hasRepairEdits,
  isListingEdited,
  isRepairEdited,
  NO_EDITS,
  resetRepairs,
} from "@/lib/flip-edits";
import { rankFlips } from "@/lib/flip-ranking";
import { flipExplanation } from "@/lib/flip-text";
import type { Mode } from "@/lib/picks";
import {
  applyRent,
  applyRentalAssumptions,
  hasRentalEdits,
  isRentEdited,
  NO_RENTAL_EDITS,
} from "@/lib/rental-edits";
import { rankRentals } from "@/lib/rental-ranking";
import { rentalExplanation } from "@/lib/rental-text";
import { DealCard } from "./deal-card";
import { FilterBar } from "./filter-bar";
import { ListingRow } from "./listing-row";
import { ModeSwitch } from "./mode-switch";
import { SaveButton, ShortlistLink } from "./save-button";
import { updateFlipEdits, useFlipEdits } from "./use-flip-edits";
import { updateRentalEdits, useRentalEdits } from "./use-rental-edits";
import { useShortlist } from "./use-shortlist";

/** Ranks in the browser, because Maya's edits are saved there. */
export function PicksView({
  listings,
  savedIds,
}: {
  listings: Property[];
  savedIds: string[];
}) {
  // Kept in the URL, so going back from a listing returns to the same view.
  const params = useSearchParams();
  const mode: Mode = params.get("mode") === "rent" ? "rent" : "flip";
  const cities = listCities(listings);
  const filters = readFilters(params, mode, cities);
  const shortlist = useShortlist(savedIds);
  const edits = useFlipEdits();
  const rentalEdits = useRentalEdits();
  const assumptions = applyAssumptions(edits);
  const rentalAssumptions = applyRentalAssumptions(rentalEdits);
  const edited = listings.map((listing) => applyEstimates(listing, edits));

  const { cards, total } = mode === "flip" ? flipCards() : rentCards();
  // Only ranked houses get a large card. Pending ones go in the rows.
  const top = cards.filter((card) => card.rank !== null).slice(0, 3);
  const rest = cards.filter((card) => !top.includes(card));

  function flipCards() {
    const ranked = rankFlips(edited, { assumptions, includePending: filters.pending });
    const cards = buildFlipCards(
      ranked.filter((row) => matchesFlip(row, filters)),
      (id) => isListingEdited(edits, id),
      filterQuery(filters),
    );
    return { cards, total: ranked.length };
  }

  function rentCards() {
    const ranked = rankRentals(
      edited.map((listing) => applyRent(listing, rentalEdits)),
      { assumptions: rentalAssumptions, includePending: filters.pending },
    );
    const cards = buildRentCards(
      ranked.filter((row) => matchesRent(row, filters)),
      (id) => isRepairEdited(edits, id) || isRentEdited(rentalEdits, id),
      filterQuery(filters),
    );
    return { cards, total: ranked.length };
  }

  const saveButton = (card: DealCardData) => (
    <SaveButton id={card.propertyId} address={card.address} shortlist={shortlist} />
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <ModeSwitch
          mode={mode}
          onChange={(next) => showPicks(next, { ...filters, deal: null })}
        />
        <ShortlistLink count={shortlist.ids.length} query={filterQuery(filters, mode)} />
      </div>
      <p className="mt-4 text-sm text-muted">
        {mode === "flip"
          ? flipExplanation(assumptions)
          : rentalExplanation(rentalAssumptions)}
      </p>
      {mode === "flip" && hasEdits(edits) && (
        <EditNotice
          text="Using your edits."
          action="Reset all edits"
          onReset={() => updateFlipEdits(() => NO_EDITS)}
        />
      )}
      {mode === "rent" && (hasRepairEdits(edits) || hasRentalEdits(rentalEdits)) && (
        <EditNotice
          text={
            hasRepairEdits(edits)
              ? "Using your edits. Repairs are shared with Flip."
              : "Using your edits."
          }
          action="Reset all rental edits"
          onReset={() => {
            updateRentalEdits(() => NO_RENTAL_EDITS);
            updateFlipEdits((current) => resetRepairs(current));
          }}
        />
      )}
      {listings.length === 0 ? (
        <p className="mt-6">No listings have been loaded yet.</p>
      ) : (
        <FilterBar
          mode={mode}
          filters={filters}
          cities={cities}
          shown={cards.length}
          total={total}
          onChange={(next) => showPicks(mode, next)}
        />
      )}
      {listings.length > 0 && cards.length === 0 && (
        <p className="mt-6">No listings match these filters.</p>
      )}
      {top.length > 0 && (
        <ol className="mt-4 grid gap-4 lg:grid-cols-3">
          {top.map((card) => (
            <li key={card.propertyId}>
              <DealCard card={card} action={saveButton(card)} />
            </li>
          ))}
        </ol>
      )}
      {rest.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">{top.length > 0 ? "More matches" : "Matches"}</h2>
          <ol className="mt-3 grid gap-3">
            {rest.map((card) => (
              <li key={card.propertyId}>
                <ListingRow card={card} action={saveButton(card)} />
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}

function showPicks(mode: Mode, filters: Filters): void {
  window.history.replaceState(null, "", picksHref(mode, filters));
}

function EditNotice({
  text,
  action,
  onReset,
}: {
  text: string;
  action: string;
  onReset: () => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm">
      <p className="font-medium">{text}</p>
      <button
        type="button"
        onClick={onReset}
        className="min-h-11 cursor-pointer font-semibold text-accent underline"
      >
        {action}
      </button>
    </div>
  );
}
