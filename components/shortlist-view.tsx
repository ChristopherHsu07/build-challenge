"use client";

import Link from "next/link";
import type { Property } from "@/db/schema";
import { compareHouses, type ComparedHouse, shortlistSummary } from "@/lib/shortlist";
import { SaveError } from "./save-button";
import { useFlipEdits } from "./use-flip-edits";
import { useRentalEdits } from "./use-rental-edits";
import { type Shortlist, useShortlist } from "./use-shortlist";

export function ShortlistView({
  listings,
  savedIds,
  backHref,
}: {
  listings: Property[];
  savedIds: string[];
  backHref: string;
}) {
  const shortlist = useShortlist(savedIds);
  const houses = compareHouses(listings, shortlist.ids, useFlipEdits(), useRentalEdits());

  return (
    <>
      <Link
        href={backHref}
        className="inline-flex min-h-11 items-center font-semibold text-accent"
      >
        ← Back to picks
      </Link>
      <h2 className="mt-2 text-xl font-semibold">Shortlist</h2>
      {houses.length === 0 ? (
        <p className="mt-2">Nothing saved yet. Choose Save on a listing to compare it here.</p>
      ) : (
        <>
          <p role="status" className="font-medium">
            {shortlistSummary(houses.length)}
          </p>
          <p className="mt-1 text-sm text-muted">
            Flip profit assumes all cash. Rental cash flow assumes a loan, so don’t compare the
            two directly.
          </p>
          <ComparisonTable houses={houses} shortlist={shortlist} />
          <ul className="mt-6 grid gap-4 md:hidden">
            {houses.map((house) => (
              <li key={house.id} className="rounded-2xl border border-line bg-surface p-5">
                <HouseHeading house={house} />
                {house.groups.map((group) => (
                  <section key={group.title} className="mt-4 border-t border-line pt-4">
                    <h4 className="text-sm font-semibold">{group.title}</h4>
                    <dl className="mt-2 space-y-2">
                      {group.rows.map((row) => (
                        <div key={row.label} className="flex justify-between gap-4">
                          <dt className="text-muted">{row.label}</dt>
                          <dd className="text-right font-medium tabular-nums">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}
                <div className="mt-4 border-t border-line pt-2">
                  <HouseActions house={house} shortlist={shortlist} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function ComparisonTable({
  houses,
  shortlist,
}: {
  houses: ComparedHouse[];
  shortlist: Shortlist;
}) {
  const cell = "min-w-48 border-l border-line p-4 align-top";
  return (
    // Focusable, so a wide table can be scrolled by keyboard.
    <div
      role="region"
      aria-label="Side-by-side comparison"
      tabIndex={0}
      className="mt-6 hidden overflow-x-auto rounded-2xl border border-line bg-surface md:block"
    >
      <table className="w-full table-fixed text-left">
        <thead>
          <tr>
            <td className="w-48 p-4" />
            {houses.map((house) => (
              <th key={house.id} scope="col" className={`${cell} w-60 font-normal`}>
                <HouseHeading house={house} />
              </th>
            ))}
          </tr>
        </thead>
        {houses[0].groups.map((group, groupIndex) => (
          <tbody key={group.title}>
            <tr className="border-t border-line bg-canvas">
              <th scope="rowgroup" colSpan={houses.length + 1} className="px-4 py-2 text-sm">
                {group.title}
              </th>
            </tr>
            {group.rows.map((row, rowIndex) => (
              <tr key={row.label} className="border-t border-line">
                <th scope="row" className="p-4 align-top font-normal text-muted">
                  {row.label}
                </th>
                {houses.map((house) => (
                  <td key={house.id} className={`${cell} font-medium tabular-nums`}>
                    {house.groups[groupIndex].rows[rowIndex].value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr className="border-t border-line">
            <td />
            {houses.map((house) => (
              <td key={house.id} className={cell}>
                <HouseActions house={house} shortlist={shortlist} />
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function HouseHeading({ house }: { house: ComparedHouse }) {
  return (
    <>
      <h3 className="font-semibold break-words">{house.address}</h3>
      <p className="text-sm text-muted">{house.location}</p>
      {house.pending && <p className="text-sm font-semibold text-caution">Pending</p>}
      {house.edited && <p className="text-sm font-semibold text-accent">Edited</p>}
    </>
  );
}

function HouseActions({ house, shortlist }: { house: ComparedHouse; shortlist: Shortlist }) {
  const href = `/listings/${encodeURIComponent(house.id)}`;
  const link = "inline-flex min-h-11 items-center font-semibold text-accent underline";
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4">
        <Link href={href} className={link}>
          Flip details<span className="sr-only"> for {house.address}</span>
        </Link>
        <Link href={`${href}/rent`} className={link}>
          Rent details<span className="sr-only"> for {house.address}</span>
        </Link>
        <button
          type="button"
          onClick={() => shortlist.change(house.id, false)}
          className="min-h-11 cursor-pointer font-semibold text-danger underline"
        >
          Remove<span className="sr-only"> {house.address}</span>
        </button>
      </div>
      <SaveError id={house.id} shortlist={shortlist} />
    </>
  );
}
