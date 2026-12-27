import { notFound } from "next/navigation";
import { connection } from "next/server";
import { RentalListingView } from "@/components/rental-listing-view";
import { getProperties } from "@/db/queries";

export default async function RentalListingPage({
  params,
}: PageProps<"/listings/[id]/rent">) {
  await connection(); // Read listings on every request, not at build time.
  const { id } = await params;

  // Every listing is needed to work out this one's rank.
  const listings = await getProperties();
  const original = listings.find((listing) => listing.id === id);
  if (!original) notFound();

  return <RentalListingView key={id} original={original} listings={listings} />;
}
