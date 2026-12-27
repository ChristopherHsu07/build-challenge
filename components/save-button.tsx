import Link from "next/link";
import type { Shortlist } from "./use-shortlist";

export function SaveButton({
  id,
  address,
  shortlist,
}: {
  id: string;
  address: string;
  shortlist: Shortlist;
}) {
  const saved = shortlist.ids.includes(id);
  return (
    // Sits above the link that covers a card or row.
    <div className="relative z-10 shrink-0 text-right">
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => shortlist.change(id, !saved)}
        className="min-h-11 min-w-20 cursor-pointer rounded-lg border border-line bg-surface px-3 font-semibold text-accent hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
      >
        {saved ? "Saved" : "Save"}
        <span className="sr-only"> {address}</span>
      </button>
      <SaveError id={id} shortlist={shortlist} />
    </div>
  );
}

export function SaveError({ id, shortlist }: { id: string; shortlist: Shortlist }) {
  return (
    <p role="alert" className="text-sm font-medium text-danger">
      {shortlist.failedId === id && "Couldn’t save. Try again."}
    </p>
  );
}

/** `query` keeps the current filters for the link back. */
export function ShortlistLink({ count, query }: { count: number; query: string }) {
  return (
    <Link
      href={`/shortlist${query}`}
      className="inline-flex min-h-11 items-center font-semibold text-accent"
    >
      Shortlist ({count})
    </Link>
  );
}
