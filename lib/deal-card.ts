import type { Property } from "../db/schema";
import type { FlipResult } from "./flip-ranking";
import {
  DAYS_TEXT,
  flipReason,
  GAP_LABELS,
  unscoredReason,
  VERIFY_WARNING,
} from "./flip-text";
import { formatNumber } from "./format";

export type Figure = {
  id: string;
  label: string;
  value: number | null;
  format: "usd" | "usdPerMonth" | "percent" | "number";
  kind: "listed" | "estimate" | "calculated";
};

/** Extra card content, such as a score breakdown, reasons or warnings. */
export type CardSection = {
  id: string;
  title: string;
  text?: string;
  figures?: Figure[];
};

export type DealCardData = {
  propertyId: string;
  rank: number;
  address: string;
  location: string;
  status: string;
  daysListed: number;
  facts: string[];
  /** Null when the listing can't be scored. */
  headline: Figure | null;
  badge?: string;
  /** A caution shown prominently, above the figures. */
  warning?: string;
  figures: Figure[];
  sections: CardSection[];
};

/** Builds cards from ranked listings, best first. */
export function buildFlipCards(
  ranked: { listing: Property; result: FlipResult }[],
): DealCardData[] {
  return ranked.map(({ listing, result }, index) =>
    buildFlipCard(listing, result, index + 1),
  );
}

function buildFlipCard(
  property: Property,
  result: FlipResult,
  rank: number,
): DealCardData {
  const base = { ...describeProperty(property, rank), figures: [listPrice(property)] };

  if (!result.scored) {
    return {
      ...base,
      headline: null,
      sections: [{ id: "why", title: "Why", text: unscoredReason(result) }],
    };
  }

  const days = DAYS_TEXT[result.daysLabel];
  return {
    ...base,
    headline: {
      id: "gap",
      label: "Room under max offer",
      value: result.gapPercent,
      format: "percent",
      kind: "calculated",
    },
    badge: GAP_LABELS[result.gapLabel],
    warning: result.verifyEstimates ? VERIFY_WARNING : undefined,
    figures: [
      ...base.figures,
      {
        id: "profit",
        label: "Profit",
        value: result.profit,
        format: "usd",
        kind: "estimate",
      },
    ],
    sections: [
      { id: "why", title: "Why", text: flipReason(result) },
      // The warning already covers how long the house has been listed.
      ...(result.verifyEstimates
        ? []
        : [{ id: "days", title: `Time listed: ${days.label}`, text: days.message }]),
    ],
  };
}

/** Builds cards in pick order, skipping picks that aren't in the database. */
export function buildRentCards(
  pickIds: string[],
  properties: Property[],
): DealCardData[] {
  const byId = new Map(properties.map((property) => [property.id, property]));
  return pickIds
    .flatMap((id) => byId.get(id) ?? [])
    .map((property, index) => ({
      ...describeProperty(property, index + 1),
      headline: {
        id: "rent",
        label: "Rent",
        value: property.rentEstimateMonthly,
        format: "usdPerMonth",
        kind: "estimate",
      },
      figures: [
        listPrice(property),
        {
          id: "repairs",
          label: "Repairs",
          value: property.repairEstimate,
          format: "usd",
          kind: "estimate",
        },
      ],
      sections: [],
    }));
}

function describeProperty(property: Property, rank: number) {
  return {
    propertyId: property.id,
    rank,
    address: property.address,
    location: `${property.city}, ${property.state}`,
    status: property.status,
    daysListed: property.daysListed,
    facts: [
      fact(property.beds, "bd", "Beds"),
      fact(property.baths, "ba", "Baths"),
      fact(property.sqft, "sqft", "Sqft"),
    ],
  };
}

function listPrice(property: Property): Figure {
  return {
    id: "list-price",
    label: "List price",
    value: property.listPrice,
    format: "usd",
    kind: "listed",
  };
}

function fact(value: number | null, unit: string, name: string): string {
  return value === null
    ? `${name} not provided`
    : `${formatNumber(value)} ${unit}`;
}
