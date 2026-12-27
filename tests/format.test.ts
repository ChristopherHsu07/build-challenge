import { expect, test } from "vitest";
import { formatFigure } from "@/lib/format";

test.each([
  [254000, "usd", "$254,000"],
  [2660, "usdPerMonth", "$2,660/mo"],
  [7.5, "percent", "7.5%"],
  [19.04, "percent", "19.0%"],
  [-0.45, "percent", "-0.5%"],
  [1976, "number", "1,976"],
  [0, "usd", "$0"],
  [-0.3, "usdPerMonth", "$0/mo"],
] as const)("formats %s as %s", (value, format, expected) => {
  expect(formatFigure({ value, format })).toBe(expected);
});

test("a missing value is not shown as zero", () => {
  expect(formatFigure({ value: null, format: "usd" })).toBe("Not provided");
});
