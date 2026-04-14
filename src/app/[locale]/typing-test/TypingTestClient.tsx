"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronDown, Keyboard } from "lucide-react";
import { TypingEngine, TestResult } from "@/components/typing/TypingEngine";
import { LANGUAGES } from "@/lib/languages";
import { getLocaleFromPathname } from "@/lib/locale";

export function TypingTestClient({ defaultDuration = 60 }: { defaultDuration?: number }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);

  const [duration, setDuration] = useState(defaultDuration);
  const [language, setLanguage] = useState("English");
  const [wordCount, setWordCount] = useState(200);

  const handleFinish = async (result: TestResult) => {
    if (!session?.user) return;
    try {
      await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result),
      });
    } catch (err) {
      console.error("Failed to save result:", err);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Controls bar — exact v1 design */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-ocean-surface p-6 rounded-xl shadow-sm border border-black/5">
        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          {/* Time selector */}
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-ocean-muted uppercase tracking-widest mb-1">Time</span>
            <div className="relative">
              <select
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="appearance-none bg-ocean-card border border-black/5 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-primary text-sm font-semibold text-ocean-text outline-none"
              >
                <option value={10}>10s</option>
                <option value={30}>30s</option>
                <option value={60}>60s</option>
                <option value={120}>120s</option>
                <option value={300}>300s</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
          {/* Word count selector */}
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-ocean-muted uppercase tracking-widest mb-1">Words</span>
            <div className="relative">
              <select
                value={wordCount}
                onChange={(e) => setWordCount(parseInt(e.target.value))}
                className="appearance-none bg-ocean-card border border-black/5 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-primary text-sm font-semibold text-ocean-text outline-none"
              >
                <option value={100}>100</option>
                <option value={200}>200</option>
                <option value={500}>500</option>
                <option value={1000}>1000</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
          {/* Language selector */}
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-ocean-muted uppercase tracking-widest mb-1">Language</span>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="appearance-none bg-ocean-card border border-black/5 rounded-lg py-2 pl-4 pr-10 focus:ring-2 focus:ring-primary text-sm font-semibold text-ocean-text outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-ocean-muted pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Typing Engine */}
      <TypingEngine
        key={`${duration}-${language}-${wordCount}`}
        duration={duration}
        language={language}
        wordCount={wordCount}
        onFinish={handleFinish}
      />

      {/* Info */}
      {!session?.user && (
        <p className="text-center text-sm text-ocean-muted">
          Sign in to save your results and appear on the leaderboard.
        </p>
      )}

      {/* CTA Banner — exact v1 design */}
      <div className="relative bg-gradient-to-r from-primary to-blue-700 p-8 rounded-2xl text-white overflow-hidden">
        <div className="relative z-10 max-w-lg">
          <h3 className="text-2xl font-bold mb-2">Compete with the World</h3>
          <p className="text-blue-100 mb-6">
            Join live typing races and climb the leaderboard. Unlock achievements as you reach new speed milestones.
          </p>
          <Link
            href={`/${locale}/multiplayer`}
            className="bg-white text-primary font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg inline-block"
          >
            Start Arena Match
          </Link>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 pointer-events-none flex items-center justify-center">
          <Keyboard className="w-48 h-48" />
        </div>
      </div>
    </div>
  );
}
