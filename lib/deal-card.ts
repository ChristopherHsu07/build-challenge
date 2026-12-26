import type { Property } from "../db/schema";
import { formatNumber } from "./format";
import type { Mode } from "./picks";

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
  headline: Figure;
  figures: Figure[];
  sections: CardSection[];
};

/** Builds cards in pick order, skipping picks that aren't in the database. */
export function buildDealCards(
  mode: Mode,
  pickIds: string[],
  properties: Property[],
): DealCardData[] {
  const byId = new Map(properties.map((property) => [property.id, property]));
  return pickIds
    .flatMap((id) => byId.get(id) ?? [])
    .map((property, index) => buildDealCard(property, mode, index + 1));
}

export function buildDealCard(
  property: Property,
  mode: Mode,
  rank: number,
): DealCardData {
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
    headline:
      mode === "flip"
        ? {
            id: "arv",
            label: "ARV",
            value: property.arvEstimate,
            format: "usd",
            kind: "estimate",
          }
        : {
            id: "rent",
            label: "Rent",
            value: property.rentEstimateMonthly,
            format: "usdPerMonth",
            kind: "estimate",
          },
    figures: [
      {
        id: "list-price",
        label: "List price",
        value: property.listPrice,
        format: "usd",
        kind: "listed",
      },
      {
        id: "repairs",
        label: "Repairs",
        value: property.repairEstimate,
        format: "usd",
        kind: "estimate",
      },
    ],
    sections: [],
  };
}

function fact(value: number | null, unit: string, name: string): string {
  return value === null
    ? `${name} not provided`
    : `${formatNumber(value)} ${unit}`;
}
