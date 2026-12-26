import { connection } from "next/server";
import { PicksView } from "@/components/picks-view";
import { getProperties } from "@/db/queries";

export default async function Home() {
  await connection(); // Read listings on every request, not at build time.

  return <PicksView listings={await getProperties()} />;
}
