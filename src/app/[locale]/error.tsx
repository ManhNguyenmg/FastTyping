"use client";

import { useEffect } from "react";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="ocean-card p-8 max-w-md w-full text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto text-2xl font-black">
          !
        </div>
        <h2 className="text-xl font-black tracking-tight">Something went wrong</h2>
        <p className="text-sm text-slate-400">
          {error.message || "An unexpected error occurred. Please try again."}
        </p>
        <button
          onClick={reset}
          className="ocean-btn-primary px-6 py-2.5 text-sm"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
