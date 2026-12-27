import Link from "next/link";
import type { ReactNode } from "react";
import { type DealCardData, rankText } from "@/lib/deal-card";
import { formatFigure } from "@/lib/format";
import { figureLabel } from "./deal-card";

/** A short version of the deal card. */
export function ListingRow({ card, action }: { card: DealCardData; action?: ReactNode }) {
  const listPrice = card.figures.find((figure) => figure.id === "list-price");
  const details = [card.location, listPrice && formatFigure(listPrice), card.daysLabel];

  return (
    <article className="relative flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-line bg-surface p-4 has-[a]:hover:border-accent">
      <div className="min-w-0 flex-1 basis-48">
        <p className="text-sm font-semibold text-accent">
          {rankText(card)}
          {card.edited && " · Edited"}
        </p>
        <h3 className="font-semibold break-words">
          {card.href ? (
            <Link href={card.href} className="after:absolute after:inset-0 after:rounded-xl">
              {card.address}
            </Link>
          ) : (
            card.address
          )}
        </h3>
        <p className="text-sm text-muted">{details.filter(Boolean).join(" · ")}</p>
      </div>
      {card.headlines.length > 0 ? (
        <dl className="order-last flex basis-full justify-between gap-6 sm:order-none sm:basis-auto">
          {card.headlines.map((figure) => (
            <div key={figure.id} className="not-first:text-right sm:w-44 sm:text-right">
              <dt className="text-sm text-muted">{figureLabel(figure)}</dt>
              <dd className="font-semibold tabular-nums">{formatFigure(figure)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="order-last basis-full text-sm sm:order-none sm:max-w-96 sm:basis-auto">
          <span className="font-semibold">Can’t score.</span>{" "}
          <span className="text-muted">{card.sections[0]?.text}</span>
        </p>
      )}
      {action}
    </article>
  );
}
