import { notFound } from "next/navigation";
import { RentalListingView } from "@/components/rental-listing-view";
import { backToPicks, loadListings } from "@/lib/page-data";

export default async function RentalListingPage({
  params,
  searchParams,
}: PageProps<"/listings/[id]/rent">) {
  const { id } = await params;

  // Every listing is needed to work out this one's rank.
  const { listings, savedIds } = await loadListings();
  const original = listings.find((listing) => listing.id === id);
  if (!original) notFound();

  return (
    <RentalListingView
      key={id}
      original={original}
      listings={listings}
      savedIds={savedIds}
      backHref={backToPicks(await searchParams, "rent", listings)}
    />
  );
}
