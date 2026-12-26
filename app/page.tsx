import { connection } from "next/server";
import { PicksView } from "@/components/picks-view";
import { getProperties } from "@/db/queries";
import { buildFlipCards, buildRentCards } from "@/lib/deal-card";
import { rankFlips } from "@/lib/flip-ranking";
import { SAMPLE_RENT_PICKS } from "@/lib/picks";

export default async function Home() {
  await connection(); // Read listings on every request, not at build time.

  const properties = await getProperties();

  return (
    <PicksView
      cards={{
        flip: buildFlipCards(rankFlips(properties).slice(0, 3)),
        rent: buildRentCards(SAMPLE_RENT_PICKS, properties),
      }}
    />
  );
}
