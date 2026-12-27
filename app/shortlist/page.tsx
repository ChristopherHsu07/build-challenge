import type { Metadata } from "next";
import { ShortlistView } from "@/components/shortlist-view";
import { backToPicks, loadListings } from "@/lib/page-data";

export const metadata: Metadata = { title: "Shortlist · Maya's picks" };

export default async function ShortlistPage({ searchParams }: PageProps<"/shortlist">) {
  const { listings, savedIds } = await loadListings();
  const query = await searchParams;

  return (
    <ShortlistView
      listings={listings}
      savedIds={savedIds}
      backHref={backToPicks(query, query.mode === "rent" ? "rent" : "flip", listings)}
    />
  );
}
