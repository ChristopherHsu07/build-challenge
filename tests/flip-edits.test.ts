import { describe, expect, test } from "vitest";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import {
  applyAssumptions,
  applyEstimates,
  editAssumption,
  editEstimate,
  ESTIMATE_RANGE,
  type FlipEdits,
  hasEdits,
  hasRepairEdits,
  isRepairEdited,
  NO_EDITS,
  parseInput,
  readEdits,
  resetAssumptions,
  resetListing,
  resetRepairs,
} from "@/lib/flip-edits";
import { DEFAULT_FLIP_ASSUMPTIONS, rankFlips } from "@/lib/flip-ranking";
import { parseListings } from "@/lib/parse-listings";
import { makeProperty } from "./fixtures";

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));
const p023 = listings.find((row) => row.id === "P023")!;

const order = (edits: FlipEdits) =>
  rankFlips(
    listings.map((row) => applyEstimates(row, edits)),
    { assumptions: applyAssumptions(edits) },
  ).map(({ listing }) => listing.id);

describe("typed input", () => {
  test.each([
    ["360000", 360000],
    ["$360,000", 360000],
    [" 2.5 ", 2.5],
    ["5.", 5],
  ])("%j is read as %d", (text, value) => {
    expect(parseInput(text, ESTIMATE_RANGE)).toBe(value);
  });

  test.each(["", "0", "-5", "abc", "1.2.3", "1e5", "999999999999"])(
    "%j is rejected",
    (text) => {
      expect(parseInput(text, ESTIMATE_RANGE)).toBeNull();
    },
  );

  test("percentages stop at 100", () => {
    expect(parseInput("100", { min: 0, max: 100 })).toBe(100);
    expect(parseInput("101", { min: 0, max: 100 })).toBeNull();
  });
});

describe("saved edits", () => {
  test("survive a save and load", () => {
    const edits = editAssumption(
      editEstimate(NO_EDITS, p023, "arvEstimate", 200000),
      "sellingCostPercent",
      10,
    );
    expect(readEdits(JSON.parse(JSON.stringify(edits)))).toEqual(edits);
  });

  test.each([[null], ["text"], [5], [{ listings: 5, assumptions: null }]])(
    "damaged data %j is ignored",
    (raw) => {
      expect(readEdits(raw)).toEqual(NO_EDITS);
    },
  );

  test("valid parts are kept when others are bad", () => {
    expect(
      readEdits({
        assumptions: { maxOfferPercent: 65, buyingCostPercent: "2", holdingMonths: -1, other: 1 },
        listings: {
          P001: { arvEstimate: 0, repairEstimate: 9000 },
          P002: { arvEstimate: null },
        },
      }),
    ).toEqual({
      assumptions: { maxOfferPercent: 65 },
      listings: { P001: { repairEstimate: 9000 } },
    });
  });
});

describe("applying edits", () => {
  test("an estimate edit re-ranks the picks, and reset restores them", () => {
    const edits = editEstimate(NO_EDITS, p023, "arvEstimate", 200000);
    expect(order(NO_EDITS).slice(0, 3)).toEqual(["P023", "P021", "P004"]);
    expect(order(edits).slice(0, 3)).toEqual(["P021", "P004", "P029"]);
    expect(order(resetListing(edits, "P023"))).toEqual(order(NO_EDITS));
  });

  test("cost edits keep the order", () => {
    expect(order(editAssumption(NO_EDITS, "holdingMonths", 12))).toEqual(order(NO_EDITS));
  });

  test("typing the original value back clears the edit", () => {
    const estimate = editEstimate(NO_EDITS, p023, "repairEstimate", 1);
    expect(hasEdits(estimate)).toBe(true);
    expect(hasEdits(editEstimate(estimate, p023, "repairEstimate", 16000))).toBe(false);
    const assumption = editAssumption(NO_EDITS, "maxOfferPercent", 65);
    expect(hasEdits(editAssumption(assumption, "maxOfferPercent", 70))).toBe(false);
  });

  test("resetting assumptions keeps listing edits", () => {
    const edits = editAssumption(
      editEstimate(NO_EDITS, p023, "arvEstimate", 200000),
      "maxOfferPercent",
      65,
    );
    const reset = resetAssumptions(edits);
    expect(applyAssumptions(reset)).toEqual(DEFAULT_FLIP_ASSUMPTIONS);
    expect(applyEstimates(p023, reset).arvEstimate).toBe(200000);
  });
});

test("clearing repair edits keeps ARV and assumption edits", () => {
  const p021 = listings.find((row) => row.id === "P021")!;
  const kept = editAssumption(
    editEstimate(NO_EDITS, p023, "arvEstimate", 200000),
    "sellingCostPercent",
    10,
  );
  const edits = editEstimate(
    editEstimate(kept, p023, "repairEstimate", 40000),
    p021,
    "repairEstimate",
    50000,
  );
  expect(hasRepairEdits(edits)).toBe(true);
  expect(isRepairEdited(edits, "P021")).toBe(true);
  expect(resetRepairs(edits)).toEqual(kept);
  expect(resetRepairs(edits, "P021")).toEqual(
    editEstimate(kept, p023, "repairEstimate", 40000),
  );
  expect(hasRepairEdits(kept)).toBe(false);
  expect(isRepairEdited(kept, "P023")).toBe(false);
});
