import { connection } from "next/server";
import { PicksView } from "@/components/picks-view";
import { getPropertiesByIds } from "@/db/queries";
import { buildDealCards } from "@/lib/deal-card";
import { getTopPicks } from "@/lib/picks";

export default async function Home() {
  await connection(); // Read listings on every request, not at build time.

  const flipIds = getTopPicks("flip");
  const rentIds = getTopPicks("rent");
  const properties = await getPropertiesByIds([...flipIds, ...rentIds]);

  return (
    <PicksView
      cards={{
        flip: buildDealCards("flip", flipIds, properties),
        rent: buildDealCards("rent", rentIds, properties),
      }}
    />
  );
}
