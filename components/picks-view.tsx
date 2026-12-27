"use client";

import { useState } from "react";
import type { Property } from "@/db/schema";
import { buildFlipCards, buildRentCards } from "@/lib/deal-card";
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
import { DEFAULT_RENTAL_ASSUMPTIONS, rankRentals } from "@/lib/rental-ranking";
import { rentalExplanation } from "@/lib/rental-text";
import { DealCard } from "./deal-card";
import { ModeSwitch } from "./mode-switch";
import { updateFlipEdits, useFlipEdits } from "./use-flip-edits";

/** Ranks in the browser, because Maya's edits are saved there. */
export function PicksView({ listings }: { listings: Property[] }) {
  const [mode, setMode] = useState<Mode>("flip");
  const edits = useFlipEdits();
  const assumptions = applyAssumptions(edits);
  const edited = listings.map((listing) => applyEstimates(listing, edits));

  const cards =
    mode === "flip"
      ? buildFlipCards(
          rankFlips(edited, { assumptions }).slice(0, 3),
          (id) => isListingEdited(edits, id),
        )
      : buildRentCards(
          rankRentals(edited).slice(0, 3),
          (id) => isRepairEdited(edits, id),
        );

  return (
    <>
      <ModeSwitch mode={mode} onChange={setMode} />
      <p className="mt-4 text-sm text-muted">
        {mode === "flip"
          ? flipExplanation(assumptions)
          : rentalExplanation(DEFAULT_RENTAL_ASSUMPTIONS)}
      </p>
      {mode === "flip" && hasEdits(edits) && (
        <EditNotice
          text="Using your edits."
          action="Reset all edits"
          onReset={() => updateFlipEdits(() => NO_EDITS)}
        />
      )}
      {mode === "rent" && hasRepairEdits(edits) && (
        <EditNotice
          text="Using your repair edits."
          action="Reset repair edits"
          onReset={() => updateFlipEdits(resetRepairs)}
        />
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
