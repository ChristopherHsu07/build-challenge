"use client";

import { useState } from "react";
import type { DealCardData } from "@/lib/deal-card";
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
        Sample picks. Ranking isn&apos;t live yet.
        {mode === "flip" && " ARV is after-repair value."}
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
