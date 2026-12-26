"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <p>We couldn&apos;t load the listings.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-4 min-h-11 cursor-pointer rounded-lg bg-accent px-5 font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
