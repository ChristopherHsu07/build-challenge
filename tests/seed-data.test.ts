import { expect, test } from "vitest";
import seed from "@/data/properties.json";
import { parseListings } from "@/lib/parse-listings";
import { getTopPicks } from "@/lib/picks";

test("all 30 seed listings are valid", () => {
  expect(parseListings(seed)).toHaveLength(30);
});

test("missing estimates are allowed, bad values are not", () => {
  const [first] = seed;
  expect(parseListings([{ ...first, arv_estimate: null }])[0].arvEstimate).toBeNull();
  expect(() => parseListings([{ ...first, list_price: "156000" }])).toThrow("list_price");
  expect(() => parseListings([{ ...first, list_price: null }])).toThrow("list_price");
  expect(() => parseListings([first, first])).toThrow("Duplicate");
});

test("each mode has three different sample picks, none pending", () => {
  const flip = getTopPicks("flip");
  const rent = getTopPicks("rent");
  expect(new Set([...flip, ...rent]).size).toBe(6);
  for (const id of [...flip, ...rent]) {
    const listing = seed.find((row) => row.id === id);
    expect(listing).toBeDefined();
    expect(listing?.status).not.toBe("Pending");
  }
});
