import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { ShortlistView } from "@/components/shortlist-view";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import { editEstimate, NO_EDITS } from "@/lib/flip-edits";
import { parseListings } from "@/lib/parse-listings";
import { NO_RENTAL_EDITS } from "@/lib/rental-edits";
import { compareHouses } from "@/lib/shortlist";
import { makeProperty } from "./fixtures";

vi.mock("@/app/actions", () => ({ setSaved: vi.fn() })); // Needs a server.

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));

const compare = (ids: string[], rows = listings, edits = NO_EDITS) =>
  compareHouses(rows, ids, edits, NO_RENTAL_EDITS);
const values = (house: ReturnType<typeof compare>[number]) =>
  house.groups.map((group) => group.rows.map((row) => row.value));

function render(ids: string[]): string {
  return renderToStaticMarkup(
    <ShortlistView listings={listings} savedIds={ids} backHref="/?max=200000" />,
  );
}

test("houses keep the order saved and show the ranking specs' figures", () => {
  const houses = compare(["P021", "P023"]);
  expect(houses.map((house) => house.id)).toEqual(["P021", "P023"]);
  expect(values(houses[0])).toEqual([
    ["$189,000", "$27,000", "46 · Normal"],
    ["19.0%", "$100,080", "Under your limit"],
    ["10.3%", "$843/mo", "Covers the loan comfortably"],
  ]);
});

test("one strategy can be unscorable while the other still shows", () => {
  const [house] = compare(["X"], [makeProperty({ id: "X", arvEstimate: null })]);
  expect(values(house)[1]).toEqual(["Can’t score", "—", "Missing or not above $0: ARV."]);
  expect(values(house)[2][0]).toBe("7.5%");
});

test("edits change the figures and are marked", () => {
  const p021 = listings.find((row) => row.id === "P021")!;
  const edits = editEstimate(NO_EDITS, p021, "repairEstimate", 63000);
  const [edited, other] = compare(["P021", "P004"], listings, edits);
  expect(edited.edited).toBe(true);
  expect(values(edited)[1][0]).toBe("0.0%");
  expect(other.edited).toBe(false);
});

test("a pending house stays and an unknown one is skipped", () => {
  const houses = compare(["P022", "GONE"]);
  expect(houses).toMatchObject([{ id: "P022", pending: true }]);
  expect(render(["P022"])).toContain("Pending");
});

test("the page nudges toward 3", () => {
  expect(render(["P021"])).toContain("1 saved. Aim for 3.");
  expect(render(["P021", "P004", "P023"])).toContain("3 saved.<");
  expect(render(["P021", "P004", "P023", "P001"])).toContain("4 saved. Aim for 3.");
});

test("an empty shortlist says what to do and links back with the filters", () => {
  const html = render([]);
  expect(html).toContain("Nothing saved yet.");
  expect(html).toContain('href="/?max=200000"');
  expect(html).not.toContain("<table");
});
