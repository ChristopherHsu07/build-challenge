import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ListingView } from "@/components/listing-view";
import { getProperties } from "@/db/queries";

export default async function ListingPage({ params }: PageProps<"/listings/[id]">) {
  await connection(); // Read listings on every request, not at build time.
  const { id } = await params;

  // Every listing is needed to work out this one's rank.
  const listings = await getProperties();
  const original = listings.find((listing) => listing.id === id);
  if (!original) notFound();

  return <ListingView key={id} original={original} listings={listings} />;
}
