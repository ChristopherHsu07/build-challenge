import type { Mode } from "@/lib/picks";

const OPTIONS: { mode: Mode; label: string }[] = [
  { mode: "flip", label: "Flip" },
  { mode: "rent", label: "Rent" },
];

export function ModeSwitch({
  mode,
  onChange,
}: {
  mode: Mode;
  onChange: (mode: Mode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Investment strategy"
      className="grid w-full grid-cols-2 gap-1 rounded-xl bg-line p-1 sm:w-72"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.mode}
          type="button"
          aria-pressed={mode === option.mode}
          onClick={() => onChange(option.mode)}
          className="min-h-11 cursor-pointer rounded-lg font-semibold text-muted hover:text-ink aria-pressed:bg-accent aria-pressed:text-white"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
