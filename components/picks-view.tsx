"use client";

import { useState } from "react";
import type { Property } from "@/db/schema";
import { buildFlipCards, buildRentCards } from "@/lib/deal-card";
import {
  applyAssumptions,
  applyEstimates,
  hasEdits,
  isListingEdited,
  NO_EDITS,
} from "@/lib/flip-edits";
import { rankFlips } from "@/lib/flip-ranking";
import { flipExplanation } from "@/lib/flip-text";
import { type Mode, SAMPLE_RENT_PICKS } from "@/lib/picks";
import { DealCard } from "./deal-card";
import { ModeSwitch } from "./mode-switch";
import { updateFlipEdits, useFlipEdits } from "./use-flip-edits";

/** Ranks in the browser, because Maya's edits are saved there. */
export function PicksView({ listings }: { listings: Property[] }) {
  const [mode, setMode] = useState<Mode>("flip");
  const edits = useFlipEdits();
  const assumptions = applyAssumptions(edits);

  const cards =
    mode === "flip"
      ? buildFlipCards(
          rankFlips(
            listings.map((listing) => applyEstimates(listing, edits)),
            { assumptions },
          ).slice(0, 3),
          (id) => isListingEdited(edits, id),
        )
      : buildRentCards(SAMPLE_RENT_PICKS, listings);

  return (
    <>
      <ModeSwitch mode={mode} onChange={setMode} />
      <p className="mt-4 text-sm text-muted">
        {mode === "flip"
          ? flipExplanation(assumptions)
          : "Sample picks. Rental ranking isn’t live yet."}
      </p>
      {mode === "flip" && hasEdits(edits) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm">
          <p className="font-medium">Using your edits.</p>
          <button
            type="button"
            onClick={() => updateFlipEdits(() => NO_EDITS)}
            className="min-h-11 cursor-pointer font-semibold text-accent underline"
          >
            Reset all edits
          </button>
        </div>
      )}
      {cards.length > 0 ? (
        <ol className="mt-6 grid gap-4 lg:grid-cols-3">
          {cards.map((card) => (
            <li key={card.propertyId}>
              <DealCard card={card} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-6">No listings have been loaded yet.</p>
      )}
    </>
  );
}
