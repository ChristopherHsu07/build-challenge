import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { RentalListingView } from "@/components/rental-listing-view";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import { parseListings } from "@/lib/parse-listings";
import { HIGH_RENT_WARNING, VERIFY_RENT_WARNING } from "@/lib/rental-text";
import { makeProperty } from "./fixtures";

vi.mock("@/app/actions", () => ({ setSaved: vi.fn() })); // Needs a server.

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));

/** Visible text only, with a single space between elements. */
function render(id: string, rows = listings): string {
  const original = rows.find((row) => row.id === id)!;
  return renderToStaticMarkup(<RentalListingView original={original} listings={rows} savedIds={["P021"]} backHref="/?mode=rent" />)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

test("P021 shows every figure worked out in the spec", () => {
  const text = render("P021");
  for (const expected of [
    "#1 of 25 available listings",
    "Yearly return before loan 10.3%",
    "Cash flow (est.) $843/mo",
    "Covers the loan comfortably",
    "Earns 10.3% a year before the loan. Estimated cash flow $843 a month.",
    HIGH_RENT_WARNING,
    "Yearly rent (est.) $46,080",
    "Vacancy, 9.2% of rent − $4,239",
    "Management, 10% of rent after vacancy − $4,184",
    "Maintenance and replacements, 15% of rent − $6,912",
    "Property tax, 2.04% of price − $3,856",
    "Insurance − $4,582",
    "Net operating income (est.) $22,307",
    "Total cost (est.) $216,000",
    "Net operating income a month (est.) $1,859",
    "Loan payment (estimate) − $1,016",
    "$141,750 loan at 7.75% for 30 years",
    "Cash-on-cash return (assumes a loan) 12.7%",
    "Loan coverage (DSCR) 1.83",
    "$79,920 you put in",
    "Planning a bigger renovation? Change the rent too.",
    "Apply to every TX listing.",
  ]) {
    expect(text).toContain(expected);
  }
  expect(text).not.toContain(VERIFY_RENT_WARNING);
});

test("when both warnings apply, only the stale one shows", () => {
  const text = render("P004");
  expect(text).toContain(VERIFY_RENT_WARNING);
  expect(text).not.toContain(HIGH_RENT_WARNING);
});

test("a listing with no warnings shows none", () => {
  expect(render("P008")).not.toContain("Warning:");
});

test("a listing that loses money says so", () => {
  const text = render("P017");
  expect(text).toContain("Loses money each month");
  expect(text).toContain("Estimated loss $45 a month.");
});

test("a pending listing is not ranked", () => {
  expect(render("P022")).toContain("Pending, not ranked");
});

test("a listing that can't be scored says why and stays editable", () => {
  const text = render("X", [makeProperty({ id: "X", rentEstimateMonthly: null })]);
  expect(text).toContain("Not ranked");
  expect(text).toContain("Missing or not above $0: rent.");
  expect(text).toContain("Edit this listing");
  expect(text).not.toContain("Cash flow (est.)");
});
