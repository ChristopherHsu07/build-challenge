export type Mode = "flip" | "rent";

// Arbitrary placeholders, not recommendations.
const SAMPLE_PICKS: Record<Mode, string[]> = {
  flip: ["P001", "P003", "P004"],
  rent: ["P005", "P006", "P007"],
};

/** Returns property IDs, best first. Real ranking replaces the inside of this. */
export function getTopPicks(mode: Mode): string[] {
  return SAMPLE_PICKS[mode];
}
