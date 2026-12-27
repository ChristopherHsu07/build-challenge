import Link from "next/link";
import type { ReactNode } from "react";
import type { Property } from "@/db/schema";
import { describeProperty } from "@/lib/deal-card";
import { isPending } from "@/lib/flip-ranking";
import { SaveButton, ShortlistLink } from "./save-button";
import { useShortlist } from "./use-shortlist";

// Pieces shared by the flip and rental listing pages.

/** `ranked` holds the available listings, best first. */
export function describeRank(
  listing: Property,
  ranked: { listing: Property; result: { scored: boolean } }[],
): string {
  if (isPending(listing)) return "Pending, not ranked";
  const index = ranked.findIndex((row) => row.listing.id === listing.id);
  return ranked[index]?.result.scored
    ? `#${index + 1} of ${ranked.length} available listings`
    : "Not ranked";
}

export function ListingHeader({
  listing,
  rankText,
  edited,
  backHref,
  savedIds,
}: {
  listing: Property;
  rankText: string;
  edited: boolean;
  backHref: string;
  savedIds: string[];
}) {
  const shortlist = useShortlist(savedIds);
  const { address, location, facts, status, daysListed } = describeProperty(listing);
  return (
    <>
      <nav className="flex flex-wrap justify-between gap-x-4">
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center font-semibold text-accent"
        >
          ← Back to picks
        </Link>
        <ShortlistLink count={shortlist.ids.length} query={backHref.slice(1)} />
      </nav>
      <header className="mt-2 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-accent">
            {rankText}
            {edited && " · Edited"}
          </p>
          <h2 className="text-xl font-semibold break-words">{address}</h2>
          <p className="text-muted">{location}</p>
          <p className="mt-1 text-sm text-muted">
            {[...facts, status, `Listed ${daysListed} ${daysListed === 1 ? "day" : "days"}`].join(
              " · ",
            )}
          </p>
        </div>
        <SaveButton id={listing.id} address={address} shortlist={shortlist} />
      </header>
    </>
  );
}

export function Warning({ children }: { children: ReactNode }) {
  return (
    <p className="mt-4 rounded-lg border border-caution-line bg-caution-surface p-3 font-medium text-caution">
      <span className="sr-only">Warning: </span>
      {children}
    </p>
  );
}

export function Panel({
  title,
  note,
  children,
}: {
  title?: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      {title && <h3 className="font-semibold">{title}</h3>}
      {note && <p className="text-sm text-muted">{note}</p>}
      <div className={title && "mt-4"}>{children}</div>
    </section>
  );
}

export function Headline({ label, value }: { label: string; value: string }) {
  return (
    <div className="not-first:text-right">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-3xl font-semibold tracking-tight tabular-nums">{value}</dd>
    </div>
  );
}

export function Row({
  label,
  value,
  minus = false,
  total = false,
}: {
  label: string;
  value: string;
  minus?: boolean;
  total?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${total ? "border-t border-line pt-2 font-semibold" : ""}`}
    >
      <dt className={total ? undefined : "text-muted"}>{label}</dt>
      <dd className="shrink-0 tabular-nums">
        {minus && "− "}
        {value}
      </dd>
    </div>
  );
}

export function ResetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 min-h-11 cursor-pointer rounded-lg border border-line px-4 font-semibold text-accent hover:border-accent"
    >
      {label}
    </button>
  );
}
