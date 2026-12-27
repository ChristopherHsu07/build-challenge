import type { Property } from "../db/schema";
import { type FlipResult, getDaysLabel, isPending } from "./flip-ranking";
import {
  DAYS_TEXT,
  GAP_LABELS,
  unscoredReason,
} from "./flip-text";
import { formatNumber } from "./format";
import type { RentalResult } from "./rental-ranking";
import { rentalUnscoredReason } from "./rental-text";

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
  /** Null when the listing is pending or can't be scored. */
  rank: number | null;
  address: string;
  location: string;
  status: string;
  daysListed: number;
  daysLabel: string;
  facts: string[];
  /** Where the card leads when clicked. */
  href?: string;
  /** True when Maya changed this listing's estimates. */
  edited?: boolean;
  /** Shown large, side by side. Empty when the listing can't be scored. */
  headlines: Figure[];
  badge?: string;
  figures: Figure[];
  sections: CardSection[];
};

export function rankText({ rank, status }: Pick<DealCardData, "rank" | "status">): string {
  if (rank !== null) return `#${rank}`;
  return isPending({ status }) ? "Pending" : "Not ranked";
}

/** Builds cards from ranked listings. `query` keeps the filters in each link. */
export function buildFlipCards(
  ranked: { listing: Property; result: FlipResult; rank: number | null }[],
  isEdited: (id: string) => boolean = () => false,
  query = "",
): DealCardData[] {
  return ranked.map(({ listing, result, rank }) => ({
    ...buildFlipCard(listing, result, rank),
    href: `/listings/${encodeURIComponent(listing.id)}${query}`,
    edited: isEdited(listing.id),
  }));
}

function buildFlipCard(
  property: Property,
  result: FlipResult,
  rank: number | null,
): DealCardData {
  const base = { ...describeProperty(property), rank, figures: [listPrice(property)] };

  if (!result.scored) {
    return {
      ...base,
      headlines: [],
      sections: [{ id: "missing", title: "Missing data", text: unscoredReason(result) }],
    };
  }

  const days = DAYS_TEXT[result.daysLabel];
  return {
    ...base,
    headlines: [
      {
        id: "gap",
        label: "Room under max offer",
        value: result.gapPercent,
        format: "percent",
        kind: "calculated",
      },
      {
        id: "profit",
        label: "Profit",
        value: result.profit,
        format: "usd",
        kind: "estimate",
      },
    ],
    badge: GAP_LABELS[result.gapLabel],
    figures: [
      ...base.figures,
      {
        id: "total-cost",
        label: "Total cost",
        value: result.totalCost,
        format: "usd",
        kind: "estimate",
      },
    ],
    sections: [
      { id: "days", title: `Time listed: ${days.label}`, text: days.message },
    ],
  };
}

/** Builds cards from ranked rentals. `query` keeps the filters in each link. */
export function buildRentCards(
  ranked: { listing: Property; result: RentalResult; rank: number | null }[],
  isEdited: (id: string) => boolean = () => false,
  query = "",
): DealCardData[] {
  return ranked.map(({ listing, result, rank }) => ({
    ...buildRentCard(listing, result, rank),
    href: `/listings/${encodeURIComponent(listing.id)}/rent${query}`,
    edited: isEdited(listing.id),
  }));
}

function buildRentCard(
  property: Property,
  result: RentalResult,
  rank: number | null,
): DealCardData {
  const base = {
    ...describeProperty(property),
    rank,
    figures: [
      listPrice(property),
      {
        id: "rent",
        label: "Rent",
        value: property.rentEstimateMonthly,
        format: "usdPerMonth",
        kind: "estimate",
      } satisfies Figure,
    ],
  };

  if (!result.scored) {
    return {
      ...base,
      headlines: [],
      sections: [
        { id: "missing", title: "Missing data", text: rentalUnscoredReason(result) },
      ],
    };
  }

  const days = DAYS_TEXT[result.daysLabel];
  return {
    ...base,
    headlines: [
      {
        id: "cap-rate",
        label: "Yearly return before loan",
        value: result.capRatePercent,
        format: "percent",
        kind: "calculated",
      },
      {
        id: "cash-flow",
        label: "Cash flow",
        value: result.cashFlow,
        format: "usdPerMonth",
        kind: "estimate",
      },
    ],
    sections: [
      { id: "days", title: `Time listed: ${days.label}`, text: days.message },
    ],
  };
}

export function describeProperty(property: Property) {
  return {
    propertyId: property.id,
    address: property.address,
    location: `${property.city}, ${property.state}`,
    status: property.status,
    daysListed: property.daysListed,
    daysLabel: DAYS_TEXT[getDaysLabel(property.daysListed)].label,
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
