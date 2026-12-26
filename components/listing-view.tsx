"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import type { Property } from "@/db/schema";
import { describeProperty } from "@/lib/deal-card";
import {
  applyAssumptions,
  applyEstimates,
  ASSUMPTION_RANGES,
  editAssumption,
  editEstimate,
  ESTIMATE_RANGE,
  type EstimateField,
  isListingEdited,
  resetAssumptions,
  resetListing,
} from "@/lib/flip-edits";
import {
  type FlipAssumptions,
  type FlipScore,
  isPending,
  rankFlips,
  scoreFlip,
} from "@/lib/flip-ranking";
import {
  ASSUMPTION_GROUPS,
  DAYS_TEXT,
  flipReason,
  formatMonths,
  GAP_LABELS,
  unscoredReason,
  VERIFY_WARNING,
} from "@/lib/flip-text";
import { formatFigure, formatNumber } from "@/lib/format";
import { NumberField } from "./number-field";
import { updateFlipEdits, useFlipEdits } from "./use-flip-edits";

const usd = (value: number | null) => formatFigure({ value, format: "usd" });
const percent = (value: number) => formatFigure({ value, format: "percent" });

/** `original` and `listings` hold the stored values, without Maya's edits. */
export function ListingView({
  original,
  listings,
}: {
  original: Property;
  listings: Property[];
}) {
  const edits = useFlipEdits();
  const assumptions = applyAssumptions(edits);
  const listing = applyEstimates(original, edits);
  const result = scoreFlip(listing, assumptions);
  const { address, location, facts, status, daysListed } = describeProperty(listing);

  const ranked = rankFlips(
    listings.map((row) => applyEstimates(row, edits)),
    { assumptions },
  );
  const rank = ranked.findIndex((row) => row.listing.id === listing.id) + 1;
  const rankText = isPending(listing)
    ? "Pending, not ranked"
    : result.scored
      ? `#${rank} of ${ranked.length} available listings`
      : "Not ranked";

  return (
    <>
      <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-accent">
        ← Back to picks
      </Link>
      <header className="mt-2">
        <p className="text-sm font-semibold text-accent">
          {rankText}
          {isListingEdited(edits, listing.id) && " · Edited"}
        </p>
        <h2 className="text-xl font-semibold break-words">{address}</h2>
        <p className="text-muted">{location}</p>
        <p className="mt-1 text-sm text-muted">
          {[...facts, status, `Listed ${daysListed} ${daysListed === 1 ? "day" : "days"}`].join(
            " · ",
          )}
        </p>
      </header>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 gap-4">
          {result.scored ? (
            <Breakdown listing={listing} score={result} assumptions={assumptions} />
          ) : (
            <Panel title="Can’t score">
              <p className="text-muted">{unscoredReason(result)}</p>
            </Panel>
          )}
        </div>
        <div className="grid min-w-0 gap-4">
          <EstimateEditor original={original} listing={listing} />
          <AssumptionEditor assumptions={assumptions} />
        </div>
      </div>
    </>
  );
}

function Breakdown({
  listing,
  score,
  assumptions,
}: {
  listing: Property;
  score: FlipScore;
  assumptions: FlipAssumptions;
}) {
  const days = DAYS_TEXT[score.daysLabel];
  const share = (value: number) => `${formatNumber(value)}%`;

  return (
    <>
      <Panel>
        <dl className="flex items-end justify-between gap-4">
          <Headline label="Room under max offer" value={percent(score.gapPercent)} />
          <Headline label="Profit (est.)" value={usd(score.profit)} />
        </dl>
        <p className="mt-1 text-sm font-semibold text-accent">{GAP_LABELS[score.gapLabel]}</p>
        <p className="mt-3">{flipReason(score)}</p>
        {score.verifyEstimates && (
          <p className="mt-4 rounded-lg border border-caution-line bg-caution-surface p-3 font-medium text-caution">
            <span className="sr-only">Warning: </span>
            {VERIFY_WARNING}
          </p>
        )}
        <p className="mt-4 text-sm text-muted">
          <span className="font-semibold text-ink">Time listed: {days.label}.</span>{" "}
          {days.message}
        </p>
      </Panel>

      <Panel title="Max offer" note="The most you should pay.">
        <dl className="space-y-2">
          <Row
            label={`${share(assumptions.maxOfferPercent)} of ARV (est.)`}
            value={usd(score.arvShare)}
          />
          <Row label="Repairs (est.)" value={usd(listing.repairEstimate)} minus />
          <Row label="Max offer" value={usd(score.maxOffer)} total />
          <Row label="List price" value={usd(listing.listPrice)} minus />
          <Row
            label={score.gapDollars < 0 ? "Over your max offer by" : "Under your max offer by"}
            value={usd(Math.abs(score.gapDollars))}
            total
          />
        </dl>
      </Panel>

      <Panel title="Profit, line by line">
        <dl className="space-y-2">
          <Row label="List price" value={usd(listing.listPrice)} />
          <Row label="Repairs (est.)" value={usd(listing.repairEstimate)} />
          <Row
            label={`Buying costs, ${share(assumptions.buyingCostPercent)} of price`}
            value={usd(score.buyingCosts)}
          />
          <Row
            label={`Holding costs, ${share(assumptions.holdingCostPercentPerMonth)} of price a month for ${formatMonths(assumptions.holdingMonths)}`}
            value={usd(score.holdingCosts)}
          />
          <Row label="Total cost (est.)" value={usd(score.totalCost)} total />
        </dl>
        <dl className="mt-6 space-y-2">
          <Row label="Resale price, ARV (est.)" value={usd(listing.arvEstimate)} />
          <Row
            label={`Selling costs, ${share(assumptions.sellingCostPercent)} of ARV`}
            value={usd(score.sellingCosts)}
            minus
          />
          <Row label="Total cost (est.)" value={usd(score.totalCost)} minus />
          <Row label="Profit (est.)" value={usd(score.profit)} total />
        </dl>
      </Panel>

      <Panel title="Other measures" note="These don’t affect the ranking.">
        <dl className="space-y-2">
          <Row
            label="Return on cost (assumes all cash)"
            value={percent(score.returnOnCostPercent)}
          />
          <Row label="Likely price (estimate)" value={usd(score.likelyPrice)} />
        </dl>
        <p className="mt-3 text-sm text-muted">
          Return on cost is profit divided by total cost. Likely price is a negotiating hint
          based on how long the house has been listed.
        </p>
      </Panel>
    </>
  );
}

function EstimateEditor({ original, listing }: { original: Property; listing: Property }) {
  // Remounting the fields on reset also clears any invalid text left in them.
  const [resets, setResets] = useState(0);
  const change = (field: EstimateField) => (value: number) =>
    updateFlipEdits((edits) => editEstimate(edits, original, field, value));
  const sliderMax = Math.max(
    50_000,
    Math.ceil(((original.repairEstimate ?? 0) * 3) / 1000) * 1000,
  );

  return (
    <Panel
      title="Edit this listing"
      note="Both numbers are estimates. Changing them can move this listing up or down."
    >
      <div key={resets} className="space-y-4">
        <NumberField
          label="ARV (after-repair value)"
          unit="$"
          value={listing.arvEstimate}
          range={ESTIMATE_RANGE}
          hint={`Original estimate: ${usd(original.arvEstimate)}`}
          onChange={change("arvEstimate")}
        />
        <NumberField
          label="Repairs"
          unit="$"
          value={listing.repairEstimate}
          range={ESTIMATE_RANGE}
          slider={{ min: 1000, max: sliderMax, step: 1000 }}
          hint={`Original estimate: ${usd(original.repairEstimate)}`}
          onChange={change("repairEstimate")}
        />
      </div>
      <p className="mt-3 text-sm">Planning a bigger renovation? Change the ARV too.</p>
      <ResetButton
        label="Reset this listing"
        onClick={() => {
          updateFlipEdits((edits) => resetListing(edits, original.id));
          setResets((count) => count + 1);
        }}
      />
    </Panel>
  );
}

function AssumptionEditor({ assumptions }: { assumptions: FlipAssumptions }) {
  const [resets, setResets] = useState(0);

  return (
    <Panel
      title="Assumptions for all listings"
      note="Changes here apply to every flip. Loan costs are not included."
    >
      <div key={resets} className="space-y-6">
        {ASSUMPTION_GROUPS.map((group) => (
          <fieldset key={group.title}>
            <legend className="text-sm font-semibold">{group.title}</legend>
            <p className="text-sm text-muted">{group.note}</p>
            <div className="mt-3 space-y-4">
              {group.fields.map(({ field, label, unit, basis }) => (
                <NumberField
                  key={field}
                  label={label}
                  unit={unit}
                  value={assumptions[field]}
                  range={ASSUMPTION_RANGES[field]}
                  hint={basis}
                  onChange={(value) =>
                    updateFlipEdits((edits) => editAssumption(edits, field, value))
                  }
                />
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <ResetButton
        label="Reset assumptions"
        onClick={() => {
          updateFlipEdits(resetAssumptions);
          setResets((count) => count + 1);
        }}
      />
    </Panel>
  );
}

function Panel({
  title,
  note,
  children,
}: {
  title?: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      {title && <h3 className="font-semibold">{title}</h3>}
      {note && <p className="text-sm text-muted">{note}</p>}
      <div className={title && "mt-4"}>{children}</div>
    </section>
  );
}

function Headline({ label, value }: { label: string; value: string }) {
  return (
    <div className="not-first:text-right">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-3xl font-semibold tracking-tight tabular-nums">{value}</dd>
    </div>
  );
}

function Row({
  label,
  value,
  minus = false,
  total = false,
}: {
  label: string;
  value: string;
  minus?: boolean;
  total?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${total ? "border-t border-line pt-2 font-semibold" : ""}`}
    >
      <dt className={total ? undefined : "text-muted"}>{label}</dt>
      <dd className="shrink-0 tabular-nums">
        {minus && "− "}
        {value}
      </dd>
    </div>
  );
}

function ResetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 min-h-11 cursor-pointer rounded-lg border border-line px-4 font-semibold text-accent hover:border-accent"
    >
      {label}
    </button>
  );
}
