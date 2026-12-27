import { PicksView } from "@/components/picks-view";
import { loadListings } from "@/lib/page-data";

export default async function Home() {
  const { listings, savedIds } = await loadListings();

  return <PicksView listings={listings} savedIds={savedIds} />;
}
