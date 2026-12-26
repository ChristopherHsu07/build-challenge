import type { DealCardData, Figure } from "@/lib/deal-card";
import { formatFigure } from "@/lib/format";

export function DealCard({ card }: { card: DealCardData }) {
  return (
    <article className="flex h-full flex-col gap-5 rounded-2xl border border-line bg-surface p-5">
      <header className="flex items-start gap-3">
        <span className="font-semibold text-accent tabular-nums">
          #{card.rank}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold break-words">{card.address}</h2>
          <p className="text-sm text-muted">{card.location}</p>
        </div>
      </header>

      <div>
        {card.headline ? (
          <dl>
            <dt className="text-sm text-muted">{figureLabel(card.headline)}</dt>
            <dd className="text-4xl font-semibold tracking-tight tabular-nums">
              {formatFigure(card.headline)}
            </dd>
          </dl>
        ) : (
          <p className="text-2xl font-semibold">Can’t score</p>
        )}
        {card.badge && (
          <p className="mt-1 text-sm font-semibold text-accent">{card.badge}</p>
        )}
      </div>

      {card.warning && (
        <p className="rounded-lg border border-caution-line bg-caution-surface p-3 text-sm font-medium text-caution">
          <span className="sr-only">Warning: </span>
          {card.warning}
        </p>
      )}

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

function figureLabel(figure: Figure): string {
  return figure.kind === "estimate" ? `${figure.label} (est.)` : figure.label;
}
