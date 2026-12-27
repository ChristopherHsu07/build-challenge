import Link from "next/link";
import type { ReactNode } from "react";
import { type DealCardData, type Figure, rankText } from "@/lib/deal-card";
import { formatFigure } from "@/lib/format";

export function DealCard({ card, action }: { card: DealCardData; action?: ReactNode }) {
  return (
    <article className="relative flex h-full flex-col gap-5 rounded-2xl border border-line bg-surface p-5 has-[a]:hover:border-accent">
      <header className="flex items-start gap-3">
        <span className="font-semibold text-accent tabular-nums">
          {rankText(card)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold break-words">
            {card.href ? (
              // Covers the whole card, but is read out as just the address.
              <Link
                href={card.href}
                className="after:absolute after:inset-0 after:rounded-2xl"
              >
                {card.address}
              </Link>
            ) : (
              card.address
            )}
          </h2>
          <p className="text-sm text-muted">
            {card.location}
            {card.edited && <span className="font-semibold text-accent"> · Edited</span>}
          </p>
        </div>
        {action}
      </header>

      <div>
        {card.headlines.length > 0 ? (
          <dl className="flex items-end justify-between gap-4">
            {card.headlines.map((figure) => (
              <div key={figure.id} className="not-first:text-right">
                <dt className="text-sm text-muted">{figureLabel(figure)}</dt>
                <dd className="text-3xl font-semibold tracking-tight tabular-nums">
                  {formatFigure(figure)}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-2xl font-semibold">Can’t score</p>
        )}
        {card.badge && (
          <p className="mt-1 text-sm font-semibold text-accent">{card.badge}</p>
        )}
      </div>

      <FigureList figures={card.figures} />

      {card.sections.map((section) => (
        <section key={section.id} className="border-t border-line pt-4">
          <h3 className="text-sm font-semibold">{section.title}</h3>
          {section.text && (
            <p className="mt-1 text-sm text-muted">{section.text}</p>
          )}
          {section.figures && (
            <div className="mt-2">
              <FigureList figures={section.figures} />
            </div>
          )}
        </section>
      ))}

      <footer className="mt-auto border-t border-line pt-4 text-sm text-muted">
        <ul className="flex flex-wrap gap-x-4">
          {card.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <p className="mt-1">
          {card.status}, listed {card.daysListed}{" "}
          {card.daysListed === 1 ? "day" : "days"}
        </p>
        {card.href && (
          <p aria-hidden="true" className="mt-3 font-semibold text-accent">
            View details →
          </p>
        )}
      </footer>
    </article>
  );
}

function FigureList({ figures }: { figures: Figure[] }) {
  return (
    <dl className="space-y-2">
      {figures.map((figure) => (
        <div key={figure.id} className="flex justify-between gap-4">
          <dt className="text-muted">{figureLabel(figure)}</dt>
          <dd className="font-medium tabular-nums">{formatFigure(figure)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function figureLabel(figure: Figure): string {
  return figure.kind === "estimate" ? `${figure.label} (est.)` : figure.label;
}
