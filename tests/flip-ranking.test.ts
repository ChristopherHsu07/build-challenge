import { describe, expect, test } from "vitest";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import {
  DEFAULT_FLIP_ASSUMPTIONS,
  rankFlips,
  scoreFlip,
  type FlipAssumptions,
  type FlipListing,
  type FlipScore,
} from "@/lib/flip-ranking";
import { parseListings } from "@/lib/parse-listings";
import { makeProperty } from "./fixtures";

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));

function score(listing: FlipListing, changes: Partial<FlipAssumptions> = {}): FlipScore {
  const result = scoreFlip(listing, { ...DEFAULT_FLIP_ASSUMPTIONS, ...changes });
  if (!result.scored) throw new Error(`${listing.id} was not scored`);
  return result;
}

function find(id: string): Property {
  const listing = listings.find((row) => row.id === id);
  if (!listing) throw new Error(`No seed listing ${id}`);
  return listing;
}

const ids = (ranked: { listing: FlipListing }[]) => ranked.map(({ listing }) => listing.id);

describe("spec test values", () => {
  test.each([
    ["P023", 163200, 21.8, 160720, 74800, 46.5, 130114],
    ["P021", 225000, 19.0, 231120, 100080, 43.3, 186102],
    ["P004", 160300, 9.0, 179760, 58520, 32.6, 143178],
    ["P007", 285700, -0.5, 346960, 77160, 22.2, 286809],
    ["P008", 219400, -8.6, 300200, 42040, 14.0, 233440],
    ["P010", 151500, -40.8, 317480, -64480, -20.3, 251563],
  ])("%s", (id, maxOffer, gap, totalCost, profit, returnOnCost, likelyPrice) => {
    const result = score(find(id));
    expect(result.maxOffer).toBeCloseTo(maxOffer, 6);
    expect(result.gapPercent.toFixed(1)).toBe(gap.toFixed(1));
    expect(result.totalCost).toBeCloseTo(totalCost, 6);
    expect(result.profit).toBeCloseTo(profit, 6);
    expect(result.returnOnCostPercent.toFixed(1)).toBe(returnOnCost.toFixed(1));
    expect(Math.round(result.likelyPrice)).toBe(likelyPrice);
  });

  test("P021 cost lines match the worked example", () => {
    expect(score(find("P021"))).toMatchObject({
      gapDollars: 36000,
      buyingCosts: 3780,
      holdingCosts: 11340,
      sellingCosts: 28800,
    });
  });
});

describe("ranking the seed listings", () => {
  const ranked = rankFlips(listings);

  test("top 3, with pending listings hidden", () => {
    expect(ids(ranked).slice(0, 3)).toEqual(["P023", "P021", "P004"]);
    expect(ranked).toHaveLength(25);
    expect(ranked.some(({ listing }) => listing.status === "Pending")).toBe(false);
  });

  test("label counts and stale warnings", () => {
    const scores = ranked.map(({ listing }) => ({ id: listing.id, ...score(listing) }));
    const count = (label: string) => scores.filter((row) => row.gapLabel === label).length;
    expect([count("under-limit"), count("negotiable"), count("too-expensive")]).toEqual([7, 2, 16]);
    expect(scores.filter((row) => row.verifyEstimates).map((row) => row.id)).toEqual([
      "P023",
      "P004",
      "P029",
    ]);
  });

  test("pending listings can be shown, in rank order", () => {
    const all = ids(rankFlips(listings, { includePending: true }));
    expect(all).toHaveLength(30);
    expect(all.slice(6, 9)).toEqual(["P017", "P022", "P007"]);
  });

  test("the input list is not reordered", () => {
    const before = ids(listings.map((listing) => ({ listing })));
    rankFlips(listings);
    expect(ids(listings.map((listing) => ({ listing })))).toEqual(before);
  });
});

describe("incomplete data", () => {
  test.each(["listPrice", "arvEstimate", "repairEstimate"] as const)(
    "a missing, zero or negative %s can't be scored",
    (input) => {
      for (const value of [null, 0, -1, NaN]) {
        const listing: FlipListing = { ...makeProperty(), [input]: value };
        expect(scoreFlip(listing)).toEqual({ scored: false, invalidInputs: [input] });
      }
    },
  );

  test("every bad input is named", () => {
    const listing = makeProperty({ arvEstimate: null, repairEstimate: 0 });
    expect(scoreFlip(listing)).toEqual({
      scored: false,
      invalidInputs: ["arvEstimate", "repairEstimate"],
    });
  });

  test("unscored listings go last, even below a heavy loss", () => {
    const missing = makeProperty({ id: "A", arvEstimate: null });
    expect(ids(rankFlips([missing, find("P010"), find("P023")]))).toEqual(["P023", "P010", "A"]);
  });
});

describe("ties", () => {
  const small = makeProperty({ id: "A", listPrice: 100000, arvEstimate: 200000, repairEstimate: 20000 });
  const large = makeProperty({ id: "B", listPrice: 200000, arvEstimate: 400000, repairEstimate: 40000 });

  test("equal gap % puts the higher profit first", () => {
    expect(score(small).gapPercent).toBe(score(large).gapPercent);
    expect(ids(rankFlips([small, large]))).toEqual(["B", "A"]);
  });

  test("a full tie falls back to ID", () => {
    expect(ids(rankFlips([{ ...small, id: "Z" }, small]))).toEqual(["A", "Z"]);
  });
});

describe("cutoffs", () => {
  // 70% of a $200,000 ARV is $140,000, so repairs of $40,000 leave a $100,000 max offer.
  test.each([
    [100000, 100000, "under-limit"],
    [100001, 100000, "negotiable"],
    [100000, 95000, "negotiable"],
    [100000, 94999, "too-expensive"],
  ])("price %i against max offer %i is %s", (listPrice, maxOffer, label) => {
    const listing = makeProperty({ listPrice, arvEstimate: 200000, repairEstimate: 140000 - maxOffer });
    expect(score(listing).gapLabel).toBe(label);
  });

  test.each([
    [0, "new"],
    [14, "new"],
    [15, "normal"],
    [59, "normal"],
    [60, "stale"],
  ])("%i days listed is %s", (daysListed, label) => {
    expect(score(makeProperty({ daysListed })).daysLabel).toBe(label);
  });

  test("a stale listing over the limit gets no estimate warning", () => {
    expect(score(find("P008"))).toMatchObject({ daysLabel: "stale", verifyEstimates: false });
  });

  test.each([
    [0, 100000],
    [90, 97000],
    [180, 94000],
    [365, 94000],
  ])("after %i days a $100,000 listing is likely to sell for $%i", (daysListed, expected) => {
    const listing = makeProperty({ listPrice: 100000, daysListed });
    expect(score(listing).likelyPrice).toBeCloseTo(expected, 6);
  });
});

describe("edits", () => {
  const replace = (changed: Property) =>
    listings.map((row) => (row.id === changed.id ? changed : row));

  test("ARV and repairs edits move a listing", () => {
    expect(ids(rankFlips(replace({ ...find("P023"), arvEstimate: 200000 })))[0]).toBe("P021");
    expect(ids(rankFlips(replace({ ...find("P023"), repairEstimate: 40000 })))[0]).toBe("P021");
  });

  test("the max offer percentage can change the order", () => {
    // At 70% A leads on low repairs; at 90% B's higher ARV wins.
    const a = makeProperty({ id: "A", listPrice: 100000, arvEstimate: 150000, repairEstimate: 5000 });
    const b = makeProperty({ id: "B", listPrice: 100000, arvEstimate: 200000, repairEstimate: 45000 });
    const order = (maxOfferPercent: number) =>
      ids(rankFlips([a, b], { assumptions: { ...DEFAULT_FLIP_ASSUMPTIONS, maxOfferPercent } }));
    expect(order(70)).toEqual(["A", "B"]);
    expect(order(90)).toEqual(["B", "A"]);
  });

  test.each([
    { buyingCostPercent: 3 },
    { holdingCostPercentPerMonth: 2 },
    { holdingMonths: 12 },
    { sellingCostPercent: 10 },
  ])("%o lowers profit but keeps the order", (change) => {
    const assumptions = { ...DEFAULT_FLIP_ASSUMPTIONS, ...change };
    expect(score(find("P021"), change).profit).toBeLessThan(score(find("P021")).profit);
    expect(score(find("P021"), change).returnOnCostPercent).toBeLessThan(
      score(find("P021")).returnOnCostPercent,
    );
    expect(ids(rankFlips(listings, { assumptions }))).toEqual(ids(rankFlips(listings)));
  });

  test("with ARV 10% lower, only P021 and P023 stay under the limit", () => {
    const lower = listings.map((row) => ({ ...row, arvEstimate: (row.arvEstimate ?? 0) * 0.9 }));
    const under = rankFlips(lower).filter(({ listing }) => score(listing).gapLabel === "under-limit");
    expect(ids(under).sort()).toEqual(["P021", "P023"]);
  });
});
