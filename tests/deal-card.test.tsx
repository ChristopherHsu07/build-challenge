import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { DealCard } from "@/components/deal-card";
import { ListingRow } from "@/components/listing-row";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import { buildFlipCards, buildRentCards } from "@/lib/deal-card";
import { DEFAULT_FLIP_ASSUMPTIONS, rankFlips } from "@/lib/flip-ranking";
import { flipExplanation } from "@/lib/flip-text";
import { formatFigure } from "@/lib/format";
import { parseListings } from "@/lib/parse-listings";
import { DEFAULT_RENTAL_ASSUMPTIONS, rankRentals } from "@/lib/rental-ranking";
import { rentalExplanation } from "@/lib/rental-text";
import { makeProperty } from "./fixtures";

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));

const flipCard = (overrides: Partial<Property>) =>
  buildFlipCards(rankFlips([makeProperty(overrides)]))[0];
const rentCard = (overrides: Partial<Property> = {}) =>
  buildRentCards(rankRentals([makeProperty(overrides)]))[0];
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
  const top = buildRentCards(rankRentals(listings).slice(0, 3));

  test.each([
    [0, "P021", ["10.3%", "$843/mo", "$189,000", "$3,840/mo"], "Normal"],
    [1, "P004", ["8.0%", "$333/mo", "$147,000", "$2,630/mo"], "Stale"],
    [2, "P023", ["7.5%", "$216/mo", "$134,000", "$1,960/mo"], "Stale"],
  ])("seed pick %i is %s with the spec's figures", (index, id, figures, days) => {
    const card = top[index];
    expect(card).toMatchObject({ propertyId: id, rank: index + 1 });
    expect(card.headlines.map((figure) => figure.label)).toEqual([
      "Yearly return before loan",
      "Cash flow",
    ]);
    expect(card.figures.map((figure) => figure.label)).toEqual(["List price", "Rent"]);
    expect([...card.headlines, ...card.figures].map(formatFigure)).toEqual(figures);
    expect(card.sections.map((section) => section.title)).toEqual([`Time listed: ${days}`]);
  });

  test("link to the rental page and leave the loan label to it", () => {
    const html = text(top[0]);
    expect(html).toContain('href="/listings/P021/rent"');
    expect(html).not.toContain("Covers the loan");
  });

  test("negative cash flow is shown as a loss", () => {
    const p017 = listings.find((row) => row.id === "P017")!;
    const html = text(rentCard(p017));
    expect(html).toContain("-$45/mo");
  });

  test("a listing that can't be scored names the field and shows no $0", () => {
    const html = text(rentCard({ rentEstimateMonthly: null, beds: null }));
    expect(html).toContain("Can’t score");
    expect(html).toContain("Missing or not above $0: rent.");
    expect(html).toContain("Not provided");
    expect(html).toContain("Beds not provided");
    expect(html).not.toContain("Cash flow");
  });

  test("an unknown state is named", () => {
    expect(text(rentCard({ state: "OH" }))).toContain("figures for state: OH.");
  });
});

test("the rental explanation states the loan in use", () => {
  expect(rentalExplanation(DEFAULT_RENTAL_ASSUMPTIONS)).toContain(
    "25% down on a 30-year loan at 7.75%",
  );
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

describe("rows", () => {
  const row = (card: Parameters<typeof ListingRow>[0]["card"]) =>
    renderToStaticMarkup(<ListingRow card={card} />);

  test("show the rank, both headline figures and a link that keeps the filters", () => {
    const cards = buildFlipCards(rankFlips(listings), () => false, "?max=200000");
    const html = row(cards[3]);
    for (const expected of ["#4", "7.2%", "$194,000", "Stale", 'href="/listings/P029?max=200000"']) {
      expect(html).toContain(expected);
    }
  });

  test("show Pending instead of a rank", () => {
    const [card] = buildFlipCards(
      rankFlips([makeProperty({ status: "Pending" })], { includePending: true }),
    );
    expect(row(card)).toContain("Pending");
    expect(row(card)).not.toContain("#");
  });

  test("say why a listing can't be scored", () => {
    const html = row(rentCard({ rentEstimateMonthly: null }));
    expect(html).toContain("Not ranked");
    expect(html).toContain("Missing or not above $0: rent.");
  });
});
