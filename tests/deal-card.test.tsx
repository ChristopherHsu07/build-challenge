import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { DealCard } from "@/components/deal-card";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import { buildFlipCards, buildRentCards } from "@/lib/deal-card";
import { DEFAULT_FLIP_ASSUMPTIONS, rankFlips } from "@/lib/flip-ranking";
import { flipExplanation } from "@/lib/flip-text";
import { formatFigure } from "@/lib/format";
import { parseListings } from "@/lib/parse-listings";
import { makeProperty } from "./fixtures";

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));

const flipCard = (overrides: Partial<Property>) =>
  buildFlipCards(rankFlips([makeProperty(overrides)]))[0];
const rentCard = (overrides: Partial<Property> = {}) =>
  buildRentCards(["P001"], [makeProperty(overrides)])[0];
const text = (card: Parameters<typeof DealCard>[0]["card"]) =>
  renderToStaticMarkup(<DealCard card={card} />);

describe("flip cards", () => {
  const top = buildFlipCards(rankFlips(listings).slice(0, 3));

  test.each([
    [0, "P023", ["21.8%", "$74,800", "$134,000", "$160,720"], "Stale"],
    [1, "P021", ["19.0%", "$100,080", "$189,000", "$231,120"], "Normal"],
    [2, "P004", ["9.0%", "$58,520", "$147,000", "$179,760"], "Stale"],
  ])("seed pick %i is %s with the spec's figures", (index, id, figures, days) => {
    const card = top[index];
    expect(card).toMatchObject({ propertyId: id, rank: index + 1, badge: "Under your limit" });
    expect(card.headlines.map((figure) => figure.label)).toEqual(["Room under max offer", "Profit"]);
    expect(card.figures.map((figure) => figure.label)).toEqual(["List price", "Total cost"]);
    expect([...card.headlines, ...card.figures].map(formatFigure)).toEqual(figures);
    expect(card.sections.map((section) => section.title)).toEqual([`Time listed: ${days}`]);
  });

  test("a listing over the limit shows a negative gap and profit", () => {
    const html = text(flipCard({ listPrice: 256000, arvEstimate: 275000, repairEstimate: 41000 }));
    expect(html).toContain("Too expensive");
    expect(html).toContain("-40.8%");
    expect(html).toContain("-$64,480");
  });

  test("a listing that can't be scored names the field and shows no $0", () => {
    const html = text(flipCard({ arvEstimate: null }));
    expect(html).toContain("Can’t score");
    expect(html).toContain("Missing or not above $0: ARV.");
    expect(html).not.toContain("Profit");
  });
});

test("the explanation states the assumptions in use", () => {
  const explanation = flipExplanation(DEFAULT_FLIP_ASSUMPTIONS);
  expect(explanation).toContain("70% of after-repair value (ARV), minus repairs");
  expect(explanation).toContain("all cash and hold for 6 months");
});

describe("rent cards", () => {
  test("lead with monthly rent", () => {
    const card = rentCard();
    expect(card.headlines[0]).toMatchObject({ id: "rent", value: 2660, format: "usdPerMonth" });
    expect(card.figures.map((figure) => figure.value)).toEqual([156000, 25000]);
    expect(card.facts).toEqual(["2 bd", "1.5 ba", "1,976 sqft"]);
  });

  test("missing details are stated, not zeroed", () => {
    const html = text(rentCard({ rentEstimateMonthly: null, beds: null }));
    expect(html).toContain("Not provided");
    expect(html).toContain("Beds not provided");
    expect(html).not.toContain("$0");
  });

  test("keep pick order and skip unknown IDs", () => {
    const rows = [makeProperty({ id: "A" }), makeProperty({ id: "B" })];
    const cards = buildRentCards(["B", "missing", "A"], rows);
    expect(cards.map((card) => [card.rank, card.propertyId])).toEqual([
      [1, "B"],
      [2, "A"],
    ]);
  });
});

test("the card renders figures inside a section", () => {
  const html = text({
    ...rentCard(),
    sections: [
      {
        id: "score",
        title: "Why this deal",
        figures: [
          { id: "roi", label: "Return", value: 12.5, format: "percent", kind: "calculated" },
        ],
      },
    ],
  });
  expect(html).toContain("Why this deal");
  expect(html).toContain("12.5%");
});
