import { describe, expect, test } from "vitest";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import {
  type Filters,
  filterQuery,
  hasFilters,
  listCities,
  matchesFlip,
  matchesRent,
  NO_FILTERS,
  picksHref,
  readFilters,
} from "@/lib/filters";
import { applyEstimates, editEstimate, NO_EDITS } from "@/lib/flip-edits";
import { rankFlips } from "@/lib/flip-ranking";
import { parseListings } from "@/lib/parse-listings";
import { rankRentals } from "@/lib/rental-ranking";
import { makeProperty } from "./fixtures";

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));
const cities = listCities(listings);

function flips(change: Partial<Filters>, rows = listings) {
  const filters = { ...NO_FILTERS, ...change };
  return rankFlips(rows, { includePending: filters.pending }).filter((row) =>
    matchesFlip(row, filters),
  );
}

function rentals(change: Partial<Filters>, rows = listings) {
  const filters = { ...NO_FILTERS, ...change };
  return rankRentals(rows, { includePending: filters.pending }).filter((row) =>
    matchesRent(row, filters),
  );
}

describe("seed listings match the spec's counts", () => {
  test.each<[string, Partial<Filters>, number]>([
    ["no filters", {}, 25],
    ["under your limit", { deal: "under-limit" }, 7],
    ["worth negotiating or better", { deal: "negotiable" }, 9],
    ["new", { days: "new" }, 6],
    ["normal", { days: "normal" }, 10],
    ["stale", { days: "stale" }, 9],
    ["max price", { maxPrice: 200000 }, 16],
  ])("flip: %s", (_, change, count) => {
    expect(flips(change)).toHaveLength(count);
  });

  test("rent deal filters", () => {
    expect(rentals({ deal: "comfortable" })).toHaveLength(6);
    expect(rentals({ deal: "barely" })).toHaveLength(11);
  });

  test("combined filters keep the overall ranks", () => {
    const matches = flips({ deal: "under-limit", city: "Dallas, TX" });
    expect(matches.map((row) => [row.listing.id, row.rank])).toEqual([
      ["P021", 2],
      ["P004", 3],
      ["P024", 6],
    ]);
  });

  test("pending listings have no rank and don't shift the others", () => {
    for (const find of [flips, rentals]) {
      const all = find({ pending: true });
      expect(all).toHaveLength(30);
      expect(all.filter((row) => row.rank === null)).toHaveLength(5);
      expect(all.filter((row) => row.rank !== null).map((row) => [row.listing.id, row.rank])).toEqual(
        find({}).map((row) => [row.listing.id, row.rank]),
      );
    }
  });
});

test("a house at exactly the max price passes", () => {
  const rows = [makeProperty({ listPrice: 200000 })];
  expect(flips({ maxPrice: 200000 }, rows)).toHaveLength(1);
  expect(flips({ maxPrice: 199999 }, rows)).toHaveLength(0);
});

test("a listing that can't be scored has no rank and fails only deal filters", () => {
  const rows = [makeProperty({ arvEstimate: null, rentEstimateMonthly: null })];
  expect(flips({}, rows)).toMatchObject([{ rank: null }]);
  expect(rentals({}, rows)).toMatchObject([{ rank: null }]);
  expect(flips({ deal: "negotiable" }, rows)).toHaveLength(0);
  expect(rentals({ deal: "barely" }, rows)).toHaveLength(0);
});

test("an edit can move a listing across a deal cutoff", () => {
  const p008 = listings.find((row) => row.id === "P008")!;
  const edits = editEstimate(NO_EDITS, p008, "arvEstimate", 450000);
  const ids = flips({ deal: "under-limit" }, listings.map((row) => applyEstimates(row, edits))).map(
    (row) => row.listing.id,
  );
  expect(ids).toHaveLength(8);
  expect(ids).toContain("P008");
});

describe("filters in the URL", () => {
  const read = (query: string, mode: "flip" | "rent" = "flip") =>
    readFilters(new URLSearchParams(query), mode, cities);

  test("survive a round trip", () => {
    const filters: Filters = {
      deal: "barely",
      days: "stale",
      city: "Kansas City, MO",
      maxPrice: 250000,
      pending: true,
    };
    const href = picksHref("rent", filters);
    expect(href).toMatch(/^\/\?mode=rent&/);
    expect(read(href.slice(2), "rent")).toEqual(filters);
  });

  test("are left out when unset", () => {
    expect(filterQuery(NO_FILTERS)).toBe("");
    expect(picksHref("flip", NO_FILTERS)).toBe("/");
    expect(picksHref("rent", NO_FILTERS)).toBe("/?mode=rent");
    expect(hasFilters(NO_FILTERS)).toBe(false);
    expect(hasFilters({ ...NO_FILTERS, pending: true })).toBe(true);
  });

  test("ignore values that aren't options", () => {
    expect(read("deal=great&days=old&city=Paris&max=-5&pending=yes")).toEqual(NO_FILTERS);
    expect(read("max=abc")).toEqual(NO_FILTERS);
    expect(read("deal=comfortable")).toEqual(NO_FILTERS); // A rent option.
  });
});

test("cities are listed once, in order", () => {
  expect(cities).toEqual([
    "Atlanta, GA",
    "Dallas, TX",
    "Fort Worth, TX",
    "Houston, TX",
    "Indianapolis, IN",
    "Kansas City, MO",
    "Memphis, TN",
  ]);
});
