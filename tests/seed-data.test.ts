import { expect, test } from "vitest";
import seed from "@/data/properties.json";
import { parseListings } from "@/lib/parse-listings";
import { SAMPLE_RENT_PICKS } from "@/lib/picks";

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

test("the sample rent picks are three listings, none pending", () => {
  expect(new Set(SAMPLE_RENT_PICKS).size).toBe(3);
  for (const id of SAMPLE_RENT_PICKS) {
    const listing = seed.find((row) => row.id === id);
    expect(listing).toBeDefined();
    expect(listing?.status).not.toBe("Pending");
  }
});
