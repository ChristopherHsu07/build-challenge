"use client";

import { useState } from "react";
import type { Property } from "@/db/schema";
import {
  applyEstimates,
  editEstimate,
  ESTIMATE_RANGE,
  isRepairEdited,
  resetRepairs,
} from "@/lib/flip-edits";
import { DAYS_TEXT } from "@/lib/flip-text";
import { formatFigure, formatNumber, formatRate } from "@/lib/format";
import {
  applyRent,
  applyRentalAssumptions,
  editRent,
  editShared,
  editStateCost,
  isRentEdited,
  resetRent,
  resetRentalAssumptions,
  SHARED_RANGES,
  STATE_RANGES,
} from "@/lib/rental-edits";
import {
  rankRentals,
  type RentalAssumptions,
  type RentalScore,
  scoreRental,
  stateCode,
} from "@/lib/rental-ranking";
import {
  HIGH_RENT_WARNING,
  LOAN_LABELS,
  rentalReason,
  rentalUnscoredReason,
  SHARED_GROUPS,
  STATE_FIELDS,
  VERIFY_RENT_WARNING,
} from "@/lib/rental-text";
import {
  describeRank,
  Headline,
  ListingHeader,
  Panel,
  ResetButton,
  Row,
  Warning,
} from "./listing-parts";
import { NumberField } from "./number-field";
import { updateFlipEdits, useFlipEdits } from "./use-flip-edits";
import { updateRentalEdits, useRentalEdits } from "./use-rental-edits";

const usd = (value: number | null) => formatFigure({ value, format: "usd" });
const usdPerMonth = (value: number | null) => formatFigure({ value, format: "usdPerMonth" });
const percent = (value: number) => formatFigure({ value, format: "percent" });

/** `original` and `listings` hold the stored values, without Maya's edits. */
export function RentalListingView({
  original,
  listings,
  savedIds,
  backHref,
}: {
  original: Property;
  listings: Property[];
  savedIds: string[];
  backHref: string;
}) {
  const flipEdits = useFlipEdits(); // Repair edits are shared with flips.
  const rentalEdits = useRentalEdits();
  const assumptions = applyRentalAssumptions(rentalEdits);
  const applyEdits = (row: Property) => applyRent(applyEstimates(row, flipEdits), rentalEdits);

  const listing = applyEdits(original);
  const result = scoreRental(listing, assumptions);
  const ranked = rankRentals(listings.map(applyEdits), { assumptions });

  return (
    <>
      <ListingHeader
        listing={listing}
        rankText={describeRank(listing, ranked)}
        edited={isRepairEdited(flipEdits, listing.id) || isRentEdited(rentalEdits, listing.id)}
        backHref={backHref}
        savedIds={savedIds}
      />

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 gap-4">
          {result.scored ? (
            <Breakdown listing={listing} score={result} assumptions={assumptions} />
          ) : (
            <Panel title="Can’t score">
              <p className="text-muted">{rentalUnscoredReason(result)}</p>
            </Panel>
          )}
        </div>
        <div className="grid min-w-0 gap-4">
          <EstimateEditor original={original} listing={listing} />
          <AssumptionEditor assumptions={assumptions} state={listing.state} />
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
  score: RentalScore;
  assumptions: RentalAssumptions;
}) {
  const days = DAYS_TEXT[score.daysLabel];
  const stateCosts = assumptions.states[stateCode(listing.state)];

  return (
    <>
      <Panel>
        <dl className="flex items-end justify-between gap-4">
          <Headline label="Yearly return before loan" value={percent(score.capRatePercent)} />
          <Headline label="Cash flow (est.)" value={usdPerMonth(score.cashFlow)} />
        </dl>
        <p className="mt-1 text-sm font-semibold text-accent">{LOAN_LABELS[score.loanLabel]}</p>
        <p className="mt-3">{rentalReason(score)}</p>
        {score.verifyEstimates ? (
          <Warning>{VERIFY_RENT_WARNING}</Warning>
        ) : (
          score.highRent && <Warning>{HIGH_RENT_WARNING}</Warning>
        )}
        <p className="mt-4 text-sm text-muted">
          <span className="font-semibold text-ink">Time listed: {days.label}.</span>{" "}
          {days.message}
        </p>
      </Panel>

      <Panel
        title="Yearly return, line by line"
        note="What the house earns in a year if you pay all cash."
      >
        <dl className="space-y-2">
          <Row label="Yearly rent (est.)" value={usd(score.yearlyRent)} />
          <Row
            label={`Vacancy, ${formatRate(stateCosts?.vacancyPercent ?? 0)} of rent`}
            value={usd(score.vacancy)}
            minus
          />
          <Row
            label={`Management, ${formatRate(assumptions.managementPercent)} of rent after vacancy`}
            value={usd(score.management)}
            minus
          />
          <Row
            label={`Maintenance and replacements, ${formatRate(assumptions.maintenancePercent)} of rent`}
            value={usd(score.maintenance)}
            minus
          />
          <Row
            label={`Property tax, ${formatRate(stateCosts?.propertyTaxPercent ?? 0)} of price`}
            value={usd(score.propertyTax)}
            minus
          />
          <Row label="Insurance" value={usd(score.insurance)} minus />
          <Row label="Net operating income (est.)" value={usd(score.noi)} total />
        </dl>
        <dl className="mt-6 space-y-2">
          <Row label="List price" value={usd(listing.listPrice)} />
          <Row label="Repairs (est.)" value={usd(listing.repairEstimate)} />
          <Row label="Total cost (est.)" value={usd(score.totalCost)} total />
        </dl>
        <dl className="mt-6">
          <Row
            label="Yearly return: income divided by total cost"
            value={percent(score.capRatePercent)}
            total
          />
        </dl>
      </Panel>

      <Panel title="Monthly cash flow" note="What you keep each month, before income tax.">
        <dl className="space-y-2">
          <Row label="Net operating income a month (est.)" value={usd(score.noi / 12)} />
          <Row label="Loan payment (estimate)" value={usd(score.loanPayment)} minus />
          <Row label="Cash flow (est.)" value={usd(score.cashFlow)} total />
        </dl>
        <p className="mt-3 text-sm text-muted">
          Based on a {usd(score.loan)} loan at {formatRate(assumptions.loanRatePercent)} for{" "}
          {formatNumber(assumptions.loanYears)} years. The payment is principal and interest;
          tax and insurance are already counted above.
        </p>
      </Panel>

      <Panel title="Other measures" note="These don’t affect the ranking.">
        <dl className="space-y-2">
          <Row
            label="Cash-on-cash return (assumes a loan)"
            value={percent(score.cashOnCashPercent)}
          />
          <Row label="Loan coverage (DSCR)" value={score.dscr.toFixed(2)} />
        </dl>
        <p className="mt-3 text-sm text-muted">
          Cash-on-cash is a year’s cash flow divided by the {usd(score.cashInvested)} you put
          in: down payment, repairs and closing costs. Loan coverage is net operating income
          divided by loan payments. 1.25 or higher is comfortable, and below 1.00 loses money.
        </p>
      </Panel>
    </>
  );
}

function EstimateEditor({ original, listing }: { original: Property; listing: Property }) {
  // Remounting the fields on reset also clears any invalid text left in them.
  const [resets, setResets] = useState(0);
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
          label="Monthly rent"
          unit="$"
          value={listing.rentEstimateMonthly}
          range={ESTIMATE_RANGE}
          hint={`Original estimate: ${usd(original.rentEstimateMonthly)}`}
          onChange={(value) => updateRentalEdits((edits) => editRent(edits, original, value))}
        />
        <NumberField
          label="Repairs"
          unit="$"
          value={listing.repairEstimate}
          range={ESTIMATE_RANGE}
          slider={{ min: 1000, max: sliderMax, step: 1000 }}
          hint={`Original estimate: ${usd(original.repairEstimate)}. Also changes the flip numbers.`}
          onChange={(value) =>
            updateFlipEdits((edits) => editEstimate(edits, original, "repairEstimate", value))
          }
        />
      </div>
      <p className="mt-3 text-sm">Planning a bigger renovation? Change the rent too.</p>
      <ResetButton
        label="Reset this listing"
        onClick={() => {
          updateRentalEdits((edits) => resetRent(edits, original.id));
          updateFlipEdits((edits) => resetRepairs(edits, original.id));
          setResets((count) => count + 1);
        }}
      />
    </Panel>
  );
}

function AssumptionEditor({
  assumptions,
  state,
}: {
  assumptions: RentalAssumptions;
  state: string;
}) {
  const [resets, setResets] = useState(0);
  const code = stateCode(state);
  const stateCosts = assumptions.states[code];

  return (
    <Panel title="Rental assumptions" note="These apply to every rental, except state costs.">
      <div key={resets} className="space-y-6">
        {stateCosts && (
          <fieldset>
            <legend className="text-sm font-semibold">{code} costs</legend>
            <p className="text-sm text-muted">
              Apply to every {code} listing. Change the ranking.
            </p>
            <div className="mt-3 space-y-4">
              {STATE_FIELDS.map(({ field, label, unit, basis }) => (
                <NumberField
                  key={field}
                  label={label}
                  unit={unit}
                  value={stateCosts[field]}
                  range={STATE_RANGES[field]}
                  hint={basis}
                  onChange={(value) =>
                    updateRentalEdits((edits) => editStateCost(edits, code, field, value))
                  }
                />
              ))}
            </div>
          </fieldset>
        )}
        {SHARED_GROUPS.map((group) => (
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
                  range={SHARED_RANGES[field]}
                  hint={basis}
                  onChange={(value) =>
                    updateRentalEdits((edits) => editShared(edits, field, value))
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
          updateRentalEdits((edits) => resetRentalAssumptions(edits, code));
          setResets((count) => count + 1);
        }}
      />
    </Panel>
  );
}
