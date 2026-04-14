"use client";

import { Share2 } from "lucide-react";

export function ShareButton({ wpm }: { wpm: number }) {
  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: `I typed ${wpm} WPM on FastTyping!`,
        url: window.location.href,
      });
    } else if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied!");
    }
  };

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-black/10 text-sm font-semibold hover:bg-slate-50 transition-colors"
    >
      <Share2 className="w-4 h-4" /> Share
    </button>
  );
}
