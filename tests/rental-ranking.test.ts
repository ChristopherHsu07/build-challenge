import { describe, expect, test } from "vitest";
import seed from "@/data/properties.json";
import type { Property } from "@/db/schema";
import { parseListings } from "@/lib/parse-listings";
import {
  DEFAULT_RENTAL_ASSUMPTIONS,
  rankRentals,
  type RentalAssumptions,
  type RentalListing,
  type RentalScore,
  scoreRental,
} from "@/lib/rental-ranking";
import { makeProperty } from "./fixtures";

const listings = parseListings(seed).map((row) => makeProperty(row as Partial<Property>));

function score(
  listing: RentalListing,
  changes: Partial<RentalAssumptions> = {},
): RentalScore {
  const result = scoreRental(listing, { ...DEFAULT_RENTAL_ASSUMPTIONS, ...changes });
  if (!result.scored) throw new Error(`${listing.id} was not scored`);
  return result;
}

function find(id: string): Property {
  const listing = listings.find((row) => row.id === id);
  if (!listing) throw new Error(`No seed listing ${id}`);
  return listing;
}

const ids = (ranked: { listing: RentalListing }[]) => ranked.map(({ listing }) => listing.id);

describe("spec test values", () => {
  const rows: [string, number, number, string, number, number, string, string][] = [
    ["P021", 216000, 22307, "10.33", 1016, 843, "12.7", "1.83"],
    ["P004", 168000, 13476, "8.02", 790, 333, "6.4", "1.42"],
    ["P023", 150000, 11234, "7.49", 720, 216, "4.8", "1.30"],
    ["P001", 181000, 13533, "7.48", 838, 290, "5.1", "1.35"],
    ["P024", 107000, 6130, "5.73", 510, 0, "0.0", "1.00"],
    ["P008", 281000, 15915, "5.66", 1290, 37, "0.4", "1.03"],
    ["P017", 186000, 10160, "5.46", 892, -45, "-0.8", "0.95"],
    ["P011", 208000, 11313, "5.44", 1005, -62, "-1.0", "0.94"],
    ["P020", 123000, 1502, "1.22", 570, -444, "-11.4", "0.22"],
  ];

  test.each(rows)("%s", (id, totalCost, noi, capRate, payment, cashFlow, cashOnCash, dscr) => {
    const result = score(find(id));
    expect(result.totalCost).toBe(totalCost);
    expect(Math.round(result.noi)).toBe(noi);
    expect(result.capRatePercent.toFixed(2)).toBe(capRate);
    expect(Math.round(result.loanPayment)).toBe(payment);
    expect(Math.round(result.cashFlow)).toBe(cashFlow);
    expect(result.cashOnCashPercent.toFixed(1)).toBe(cashOnCash);
    expect(result.dscr.toFixed(2)).toBe(dscr);
  });

  test("the rows are in ranking order", () => {
    const expected = rows.map(([id]) => id);
    expect(ids(rankRentals(listings)).filter((id) => expected.includes(id))).toEqual(expected);
  });

  test("P021 cost lines match the worked example", () => {
    const result = score(find("P021"));
    const lines = [
      result.yearlyRent,
      result.vacancy,
      result.management,
      result.maintenance,
      result.propertyTax,
      result.insurance,
      result.cashInvested,
    ];
    expect(lines.map(Math.round)).toEqual([46080, 4239, 4184, 6912, 3856, 4582, 79920]);
  });
});

describe("ranking the seed listings", () => {
  const ranked = rankRentals(listings);
  const scores = ranked.map(({ listing }) => ({ id: listing.id, ...score(listing) }));

  test("top 3, with pending listings hidden", () => {
    expect(ids(ranked).slice(0, 3)).toEqual(["P021", "P004", "P023"]);
    expect(ranked).toHaveLength(25);
    expect(ranked.some(({ listing }) => listing.status === "Pending")).toBe(false);
    expect(rankRentals(listings, { includePending: true })).toHaveLength(30);
  });

  test("label counts", () => {
    const count = (label: string) => scores.filter((row) => row.loanLabel === label).length;
    expect([count("comfortable"), count("barely"), count("loses-money")]).toEqual([6, 5, 14]);
    expect(score(find("P024")).loanLabel).toBe("barely");
  });

  test("warnings", () => {
    expect(scores.filter((row) => row.highRent).map((row) => row.id)).toEqual([
      "P021",
      "P004",
      "P023",
      "P001",
      "P029",
      "P024",
    ]);
    expect(scores.filter((row) => row.verifyEstimates).map((row) => row.id)).toEqual([
      "P004",
      "P023",
      "P029",
    ]);
  });
});

describe("incomplete data", () => {
  test.each(["listPrice", "repairEstimate", "rentEstimateMonthly"] as const)(
    "a missing, zero or negative %s can't be scored",
    (input) => {
      for (const value of [null, 0, -1, NaN]) {
        const listing: RentalListing = { ...makeProperty(), [input]: value };
        expect(scoreRental(listing)).toEqual({ scored: false, invalidInputs: [input] });
      }
    },
  );

  test("a state without defaults can't be scored", () => {
    expect(scoreRental(makeProperty({ state: "OH" }))).toEqual({
      scored: false,
      invalidInputs: [],
      unknownState: "OH",
    });
  });

  test("unscored listings go last, even below a heavy loss", () => {
    const missing = makeProperty({ id: "A", rentEstimateMonthly: null });
    const unknown = makeProperty({ id: "B", state: "OH" });
    expect(ids(rankRentals([unknown, missing, find("P020"), find("P021")]))).toEqual([
      "P021",
      "P020",
      "A",
      "B",
    ]);
  });
});

describe("ties", () => {
  // With no fixed insurance cost, doubling every figure keeps the same cap rate.
  const assumptions: RentalAssumptions = {
    ...DEFAULT_RENTAL_ASSUMPTIONS,
    states: { TX: { vacancyPercent: 9.2, propertyTaxPercent: 2.04, insurance: 0 } },
  };
  const small = makeProperty({
    id: "A",
    listPrice: 100000,
    repairEstimate: 20000,
    rentEstimateMonthly: 2000,
  });
  const large = makeProperty({
    id: "B",
    listPrice: 200000,
    repairEstimate: 40000,
    rentEstimateMonthly: 4000,
  });

  test("equal cap rates put the higher cash flow first", () => {
    expect(score(small, assumptions).capRatePercent).toBe(score(large, assumptions).capRatePercent);
    expect(ids(rankRentals([small, large], { assumptions }))).toEqual(["B", "A"]);
  });

  test("a full tie falls back to ID", () => {
    expect(ids(rankRentals([{ ...small, id: "Z" }, small]))).toEqual(["A", "Z"]);
  });
});

describe("loan", () => {
  test("a 0% rate splits the loan evenly", () => {
    expect(score(find("P021"), { loanRatePercent: 0 }).loanPayment).toBeCloseTo(141750 / 360, 6);
  });

  test.each([{ loanRatePercent: 5 }, { loanYears: 15 }, { downPaymentPercent: 40 }])(
    "%o changes cash flow but not the order",
    (change) => {
      const assumptions = { ...DEFAULT_RENTAL_ASSUMPTIONS, ...change };
      expect(score(find("P021"), change).cashFlow).not.toBe(score(find("P021")).cashFlow);
      expect(ids(rankRentals(listings, { assumptions }))).toEqual(ids(rankRentals(listings)));
    },
  );
});

test("$1,000 more in repairs on P023 moves P001 into the top 3", () => {
  const edited = listings.map((row) =>
    row.id === "P023" ? { ...row, repairEstimate: 17000 } : row,
  );
  expect(ids(rankRentals(edited)).slice(0, 3)).toEqual(["P021", "P004", "P001"]);
});
