import { type ReactNode, useId, useState } from "react";
import {
  DAYS_OPTIONS,
  DEAL_OPTIONS,
  type Filters,
  hasFilters,
  NO_FILTERS,
  PRICE_RANGE,
} from "@/lib/filters";
import { parseInput } from "@/lib/flip-edits";
import { formatFigure } from "@/lib/format";
import type { Mode } from "@/lib/picks";

const CONTROL =
  "min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink aria-invalid:border-danger";

export function FilterBar({
  mode,
  filters,
  cities,
  shown,
  total,
  onChange,
}: {
  mode: Mode;
  filters: Filters;
  cities: string[];
  shown: number;
  total: number;
  onChange: (filters: Filters) => void;
}) {
  // Remounting the price field on clear also removes any invalid text.
  const [clears, setClears] = useState(0);
  const set = (change: Partial<Filters>) => onChange({ ...filters, ...change });

  return (
    <section aria-label="Filters" className="mt-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Select
          label="Deal"
          value={filters.deal}
          options={DEAL_OPTIONS[mode]}
          onChange={(deal) => set({ deal })}
        />
        <Select
          label="Days listed"
          value={filters.days}
          options={DAYS_OPTIONS}
          onChange={(days) => set({ days })}
        />
        <Select
          label="City"
          value={filters.city}
          options={cities.map((city) => ({ value: city, label: city }))}
          onChange={(city) => set({ city })}
        />
        <PriceField
          key={clears}
          value={filters.maxPrice}
          onChange={(maxPrice) => set({ maxPrice })}
        />
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-6">
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={filters.pending}
            onChange={(event) => set({ pending: event.target.checked })}
            className="size-5 accent-accent"
          />
          Show pending
        </label>
        <p role="status" className="text-sm text-muted">
          {shown} of {total} listings
        </p>
        {hasFilters(filters) && (
          <button
            type="button"
            onClick={() => {
              onChange(NO_FILTERS);
              setClears((count) => count + 1);
            }}
            className="min-h-11 cursor-pointer text-sm font-semibold text-accent underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T | null) => void;
}) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <select
        id={id}
        value={value ?? ""}
        onChange={(event) =>
          onChange(options.find((option) => option.value === event.target.value)?.value ?? null)
        }
        className={`${CONTROL} cursor-pointer`}
      >
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

function PriceField({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const invalid =
    draft !== null && draft.trim() !== "" && parseInput(draft, PRICE_RANGE) === null;

  return (
    <Field id={id} label="Max list price">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="No limit"
        value={draft ?? (value === null ? "" : formatFigure({ value, format: "usd" }))}
        aria-invalid={invalid}
        aria-describedby={`${id}-error`}
        onChange={(event) => {
          const text = event.target.value;
          setDraft(text);
          const price = parseInput(text, PRICE_RANGE);
          if (price !== null || text.trim() === "") onChange(price);
        }}
        onBlur={() => {
          if (!invalid) setDraft(null);
        }}
        className={`${CONTROL} tabular-nums`}
      />
      <p id={`${id}-error`} role="alert" className="text-sm font-medium text-danger">
        {invalid && "Enter an amount, such as $200,000. Still using the last valid limit."}
      </p>
    </Field>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
