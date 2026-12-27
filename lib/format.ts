import type { Figure } from "./deal-card";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "negative", // Shows a tiny loss as 0.0%, not -0.0%.
});
const rate = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
  signDisplay: "negative",
});

export function formatNumber(value: number): string {
  return number.format(value);
}

/** For rates Maya can edit, where 7.75% must not become 7.8%. */
export function formatRate(value: number): string {
  return `${rate.format(value)}%`;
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
