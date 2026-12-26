import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { DealCard } from "@/components/deal-card";
import { buildDealCard, buildDealCards } from "@/lib/deal-card";
import { makeProperty } from "./fixtures";

test("flip leads with after-repair value", () => {
  const card = buildDealCard(makeProperty(), "flip", 1);
  expect(card.headline).toMatchObject({ id: "arv", value: 254000, kind: "estimate" });
  expect(card.figures.map((figure) => figure.value)).toEqual([156000, 25000]);
  expect(card.facts).toEqual(["2 bd", "1.5 ba", "1,976 sqft"]);
});

test("rent leads with monthly rent", () => {
  const card = buildDealCard(makeProperty(), "rent", 1);
  expect(card.headline).toMatchObject({ id: "rent", value: 2660, format: "usdPerMonth" });
});

test("missing details are stated, not zeroed", () => {
  const property = makeProperty({ arvEstimate: null, beds: null });
  const html = renderToStaticMarkup(
    <DealCard card={buildDealCard(property, "flip", 1)} />,
  );
  expect(html).toContain("Not provided");
  expect(html).toContain("Beds not provided");
  expect(html).not.toContain("$0");
});

test("cards keep pick order and skip unknown IDs", () => {
  const rows = [makeProperty({ id: "A" }), makeProperty({ id: "B" })];
  const cards = buildDealCards("flip", ["B", "missing", "A"], rows);
  expect(cards.map((card) => [card.rank, card.propertyId])).toEqual([
    [1, "B"],
    [2, "A"],
  ]);
});

test("the card renders any sections it is given", () => {
  const card = buildDealCard(makeProperty(), "flip", 1);
  card.sections = [
    {
      id: "score",
      title: "Why this deal",
      text: "Placeholder reason",
      figures: [
        { id: "roi", label: "Return", value: 12.5, format: "percent", kind: "calculated" },
      ],
    },
  ];
  const html = renderToStaticMarkup(<DealCard card={card} />);
  expect(html).toContain("Why this deal");
  expect(html).toContain("Placeholder reason");
  expect(html).toContain("12.5%");
});
