import type { Figure } from "./deal-card";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatNumber(value: number): string {
  return number.format(value);
}

/** Percent values are whole percentages: 7.5 becomes "7.5%". */
export function formatFigure({ value, format }: Pick<Figure, "value" | "format">): string {
  if (value === null) return "Not provided";
  switch (format) {
    case "usd":
      return usd.format(value);
    case "usdPerMonth":
      return `${usd.format(value)}/mo`;
    case "percent":
      return `${percent.format(value)}%`;
    case "number":
      return formatNumber(value);
  }
}
