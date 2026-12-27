import { notFound } from "next/navigation";
import { ListingView } from "@/components/listing-view";
import { backToPicks, loadListings } from "@/lib/page-data";

export default async function ListingPage({
  params,
  searchParams,
}: PageProps<"/listings/[id]">) {
  const { id } = await params;

  // Every listing is needed to work out this one's rank.
  const { listings, savedIds } = await loadListings();
  const original = listings.find((listing) => listing.id === id);
  if (!original) notFound();

  return (
    <ListingView
      key={id}
      original={original}
      listings={listings}
      savedIds={savedIds}
      backHref={backToPicks(await searchParams, "flip", listings)}
    />
  );
}
