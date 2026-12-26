import Link from "next/link";

export default function ListingNotFound() {
  return (
    <>
      <h2 className="text-xl font-semibold">Listing not found</h2>
      <p className="mt-1 text-muted">It may have been removed, or the link may be wrong.</p>
      <Link
        href="/"
        className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent"
      >
        ← Back to picks
      </Link>
    </>
  );
}
