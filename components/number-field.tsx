"use client";

import { useId, useState } from "react";
import { parseInput, type Range } from "@/lib/flip-edits";

type Unit = "$" | "%" | "months" | "years";

const plain = new Intl.NumberFormat("en-US", { maximumFractionDigits: 10 });

/**
 * Reports each valid value as it is typed. Invalid text stays in the field with
 * an error, and the last valid value stays in use.
 */
export function NumberField({
  label,
  value,
  range,
  unit,
  hint,
  slider,
  onChange,
}: {
  label: string;
  value: number | null;
  range: Range;
  unit: Unit;
  hint: string;
  slider?: { min: number; max: number; step: number };
  onChange: (value: number) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && parseInput(draft, range) === null;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <div className="flex shrink-0 items-center gap-2 text-muted">
          {unit === "$" && <span aria-hidden="true">$</span>}
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={draft ?? (value === null ? "" : plain.format(value))}
            aria-invalid={invalid}
            aria-describedby={`${id}-hint ${id}-error`}
            onChange={(event) => {
              setDraft(event.target.value);
              const parsed = parseInput(event.target.value, range);
              if (parsed !== null) onChange(parsed);
            }}
            onBlur={() => {
              if (!invalid) setDraft(null);
            }}
            className={`min-h-11 rounded-lg border border-line bg-surface px-3 text-right font-medium text-ink tabular-nums aria-invalid:border-danger ${
              unit === "$" ? "w-32" : "w-20"
            }`}
          />
          {unit !== "$" && <span>{unit}</span>}
        </div>
      </div>
      {slider && (
        <input
          type="range"
          aria-label={`${label} slider`}
          aria-valuetext={value === null ? "Not provided" : `$${plain.format(value)}`}
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={value ?? slider.min}
          onChange={(event) => {
            setDraft(null);
            onChange(Number(event.target.value));
          }}
          className="h-11 w-full cursor-pointer accent-accent"
        />
      )}
      <p id={`${id}-hint`} className="text-sm text-muted">
        {hint}
      </p>
      <p id={`${id}-error`} role="alert" className="text-sm font-medium text-danger">
        {invalid && errorText(range, unit)}
      </p>
    </div>
  );
}

function errorText({ min, max }: Range, unit: Unit): string {
  const range =
    unit === "$"
      ? `Enter an amount from $${plain.format(min)} to $${plain.format(max)}.`
      : `Enter a number from ${min} to ${max}.`;
  return `${range} Still using the last valid number.`;
}
