"use client";

import { useState } from "react";
import type { DealCardData } from "@/lib/deal-card";
import { DEFAULT_FLIP_ASSUMPTIONS } from "@/lib/flip-ranking";
import { flipExplanation } from "@/lib/flip-text";
import type { Mode } from "@/lib/picks";
import { DealCard } from "./deal-card";
import { ModeSwitch } from "./mode-switch";

export function PicksView({ cards }: { cards: Record<Mode, DealCardData[]> }) {
  const [mode, setMode] = useState<Mode>("flip");
  const visible = cards[mode];

  return (
    <>
      <ModeSwitch mode={mode} onChange={setMode} />
      <p className="mt-4 text-sm text-muted">
        {mode === "flip"
          ? flipExplanation(DEFAULT_FLIP_ASSUMPTIONS)
          : "Sample picks. Rental ranking isn’t live yet."}
      </p>
      {visible.length > 0 ? (
        <ol className="mt-6 grid gap-4 lg:grid-cols-3">
          {visible.map((card) => (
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
