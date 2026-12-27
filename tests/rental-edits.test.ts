import { describe, expect, test } from "vitest";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import { parseListings } from "@/lib/parse-listings";
import {
  applyRent,
  applyRentalAssumptions,
  editRent,
  editShared,
  editStateCost,
  hasRentalEdits,
  NO_RENTAL_EDITS,
  readRentalEdits,
  type RentalEdits,
  resetRent,
  resetRentalAssumptions,
} from "@/lib/rental-edits";
import { DEFAULT_RENTAL_ASSUMPTIONS, rankRentals } from "@/lib/rental-ranking";
import { makeProperty } from "./fixtures";

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));
const p021 = listings.find((row) => row.id === "P021")!;

const order = (edits: RentalEdits) =>
  rankRentals(
    listings.map((row) => applyRent(row, edits)),
    { assumptions: applyRentalAssumptions(edits) },
  ).map(({ listing }) => listing.id);

const everyKind = editStateCost(
  editShared(editRent(NO_RENTAL_EDITS, p021, 3000), "loanRatePercent", 6.5),
  "TX",
  "insurance",
  3000,
);

describe("saved edits", () => {
  test("survive a save and load", () => {
    expect(readRentalEdits(JSON.parse(JSON.stringify(everyKind)))).toEqual(everyKind);
  });

  test.each([[null], ["text"], [5], [{ rents: 5, shared: null, states: [] }]])(
    "damaged data %j is ignored",
    (raw) => {
      expect(readRentalEdits(raw)).toEqual(NO_RENTAL_EDITS);
    },
  );

  test("valid parts are kept when others are bad", () => {
    expect(
      readRentalEdits({
        rents: { P001: 2000, P002: 0, P003: "3000" },
        shared: { managementPercent: 0, loanYears: 0, downPaymentPercent: 100, other: 1 },
        states: { TX: { insurance: 3000, vacancyPercent: -1 }, ZZ: { insurance: 1 } },
      }),
    ).toEqual({
      rents: { P001: 2000 },
      shared: { managementPercent: 0 },
      states: { TX: { insurance: 3000 } },
    });
  });
});

describe("applying edits", () => {
  test("no edits means the defaults", () => {
    expect(applyRentalAssumptions(NO_RENTAL_EDITS)).toEqual(DEFAULT_RENTAL_ASSUMPTIONS);
  });

  test("a rent edit re-ranks the picks, and reset restores them", () => {
    const edits = editRent(NO_RENTAL_EDITS, p021, 2000);
    expect(order(edits).slice(0, 3)).toEqual(["P004", "P023", "P001"]);
    expect(resetRent(edits, "P021")).toEqual(NO_RENTAL_EDITS);
  });

  test("managing the houses herself moves P001 into the top 3", () => {
    expect(order(editShared(NO_RENTAL_EDITS, "managementPercent", 0)).slice(0, 3)).toContain("P001");
  });

  test("a state edit changes only that state", () => {
    const { states } = applyRentalAssumptions(everyKind);
    expect(states.TX).toEqual({ ...DEFAULT_RENTAL_ASSUMPTIONS.states.TX, insurance: 3000 });
    expect(states.GA).toEqual(DEFAULT_RENTAL_ASSUMPTIONS.states.GA);
  });

  test("typing the original values back clears the edits", () => {
    const back = editStateCost(
      editShared(editRent(everyKind, p021, 3840), "loanRatePercent", 7.75),
      "TX",
      "insurance",
      4582,
    );
    expect(hasRentalEdits(everyKind)).toBe(true);
    expect(hasRentalEdits(back)).toBe(false);
  });

  test("resetting assumptions keeps rents and other states", () => {
    const edits = editStateCost(everyKind, "GA", "insurance", 1000);
    expect(resetRentalAssumptions(edits, "TX")).toEqual({
      rents: { P021: 3000 },
      shared: {},
      states: { GA: { insurance: 1000 } },
    });
  });
});
