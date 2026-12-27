import { startTransition, useOptimistic, useState } from "react";
import { setSaved } from "@/app/actions";

export type Shortlist = {
  ids: string[];
  /** The listing whose last change couldn't be saved. */
  failedId: string | null;
  change: (id: string, saved: boolean) => void;
};

/** Shows each change at once, then falls back to `savedIds` if it fails. */
export function useShortlist(savedIds: string[]): Shortlist {
  const [ids, applyChange] = useOptimistic(
    savedIds,
    (current, { id, saved }: { id: string; saved: boolean }) => {
      const others = current.filter((other) => other !== id);
      return saved ? [...others, id] : others;
    },
  );
  const [failedId, setFailedId] = useState<string | null>(null);

  function change(id: string, saved: boolean): void {
    setFailedId(null);
    startTransition(async () => {
      applyChange({ id, saved });
      // Rejects when offline, or after a deploy replaces this page's build.
      const ok = await setSaved(id, saved).catch(() => false);
      if (!ok) startTransition(() => setFailedId(id));
    });
  }

  return { ids, failedId, change };
}
