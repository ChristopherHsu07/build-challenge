import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { DealCard } from "@/components/deal-card";
import { ListingView } from "@/components/listing-view";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import { buildFlipCards } from "@/lib/deal-card";
import { rankFlips } from "@/lib/flip-ranking";
import { VERIFY_WARNING } from "@/lib/flip-text";
import { parseListings } from "@/lib/parse-listings";
import { makeProperty } from "./fixtures";

vi.mock("@/app/actions", () => ({ setSaved: vi.fn() })); // Needs a server.

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));

/** Visible text only, with a single space between elements. */
function render(id: string, rows = listings): string {
  const original = rows.find((row) => row.id === id)!;
  return renderToStaticMarkup(<ListingView original={original} listings={rows} savedIds={["P021"]} backHref="/" />)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

test("P021 shows every figure worked out in the spec", () => {
  const text = render("P021");
  for (const expected of [
    "#2 of 25 available listings",
    "Room under max offer 19.0%",
    "Under your limit",
    "Listed 19.0% under your max offer. Estimated profit $100,080.",
    "70% of ARV (est.) $252,000",
    "Repairs (est.) − $27,000",
    "Max offer $225,000",
    "List price $189,000",
    "Under your max offer by $36,000",
    "Buying costs, 2% of price $3,780",
    "Holding costs, 1% of price a month for 6 months $11,340",
    "Total cost (est.) $231,120",
    "Resale price, ARV (est.) $360,000",
    "Selling costs, 8% of ARV − $28,800",
    "Profit (est.) $100,080",
    "Return on cost (assumes all cash) 43.3%",
    "Likely price (estimate) $186,102",
    "Planning a bigger renovation? Change the ARV too.",
  ]) {
    expect(text).toContain(expected);
  }
  expect(text).not.toContain(VERIFY_WARNING);
});

test("a stale listing under the limit gets the warning", () => {
  expect(render("P023")).toContain(VERIFY_WARNING);
});

test("a listing over the limit says by how much", () => {
  const text = render("P010");
  expect(text).toContain("Over your max offer by $104,500");
  expect(text).toContain("Estimated loss $64,480.");
});

test("a pending listing is not ranked", () => {
  expect(render("P022")).toContain("Pending, not ranked");
});

test("a listing that can't be scored says why and stays editable", () => {
  const text = render("X", [makeProperty({ id: "X", arvEstimate: null })]);
  expect(text).toContain("Not ranked");
  expect(text).toContain("Missing or not above $0: ARV.");
  expect(text).toContain("Edit this listing");
  expect(text).not.toContain("Profit (est.)");
});

test("flip cards link to the listing and mark edits", () => {
  const [first, second] = buildFlipCards(rankFlips(listings), (id) => id === "P023");
  const html = renderToStaticMarkup(<DealCard card={first} />);
  expect(html).toContain('href="/listings/P023"');
  expect(html).toContain("Edited");
  expect(renderToStaticMarkup(<DealCard card={second} />)).not.toContain("Edited");
});

test("the save button shows whether the listing is on the shortlist", () => {
  expect(render("P021")).toContain("Saved 754 Mesquite Dr");
  expect(render("P023")).toContain("Save 1238 Ash Dr");
  expect(render("P023")).toContain("Shortlist (1)");
});
