import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Zap, Keyboard, Target, ArrowRight } from "lucide-react";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "What is WPM? – Words Per Minute Explained",
  description:
    "Learn what WPM (Words Per Minute) means, how it's calculated, and what's considered a good typing speed. Complete guide to understanding typing metrics.",
  alternates: {
    languages: { en: "/en/learn/what-is-wpm", vi: "/vi/learn/what-is-wpm" },
  },
};

export default async function WhatIsWpmPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color: "var(--color-primary)" }}>
          <BookOpen className="w-4 h-4 inline mr-1" /> Learn
        </p>
        <h1 className="text-4xl font-black tracking-tight">What is WPM?</h1>
        <p className="text-slate-400 mt-2 text-lg">
          Everything you need to know about Words Per Minute — the standard measure of typing speed.
        </p>
      </div>

      <div className="ocean-card p-6 space-y-6">
        <section>
          <h2 className="text-xl font-bold mb-3">Definition</h2>
          <p className="text-slate-600 leading-relaxed">
            <strong>WPM (Words Per Minute)</strong> is the standard measurement for typing speed.
            It tells you how many words you can type in one minute. One &ldquo;word&rdquo; is standardized
            as <strong>5 keystrokes</strong> (including spaces), so WPM is calculated as:
          </p>
          <div className="bg-slate-50 rounded-xl p-4 mt-3 text-center">
            <code className="text-lg font-mono font-bold" style={{ color: "var(--color-primary)" }}>
              WPM = (Total Keystrokes / 5) / Time in Minutes
            </code>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">Net WPM vs Raw WPM</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-xl">
              <h3 className="font-bold text-blue-700 flex items-center gap-2"><Zap className="w-4 h-4" /> Net WPM</h3>
              <p className="text-sm text-blue-600 mt-2">
                Accounts for errors. Each wrong word deducts from your score.
                This is what FastTyping and most typing tests report.
              </p>
              <div className="mt-2 text-xs text-blue-400 font-mono">
                Net = (Correct KS - Wrong KS) / 5 / Minutes
              </div>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl">
              <h3 className="font-bold text-slate-700 flex items-center gap-2"><Keyboard className="w-4 h-4" /> Raw WPM</h3>
              <p className="text-sm text-slate-600 mt-2">
                Total typing speed without accounting for errors.
                Always higher than Net WPM unless you make zero mistakes.
              </p>
              <div className="mt-2 text-xs text-slate-400 font-mono">
                Raw = Total KS / 5 / Minutes
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">WPM Benchmarks</h2>
          <div className="space-y-2">
            {[
              { range: "0-25 WPM", level: "Beginner", desc: "Hunt-and-peck typing", color: "bg-red-100 text-red-700" },
              { range: "25-40 WPM", level: "Average", desc: "Casual computer user", color: "bg-orange-100 text-orange-700" },
              { range: "40-60 WPM", level: "Above Average", desc: "Good for most jobs", color: "bg-yellow-100 text-yellow-700" },
              { range: "60-80 WPM", level: "Fast", desc: "Professional typist level", color: "bg-green-100 text-green-700" },
              { range: "80-100 WPM", level: "Very Fast", desc: "Top 10% of typists", color: "bg-blue-100 text-blue-700" },
              { range: "100+ WPM", level: "Elite", desc: "Top 1% — competitive level", color: "bg-purple-100 text-purple-700" },
            ].map((b) => (
              <div key={b.range} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/50">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${b.color}`}>{b.range}</span>
                <div>
                  <span className="font-semibold text-sm">{b.level}</span>
                  <span className="text-xs text-slate-400 ml-2">{b.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">Why Does Accuracy Matter?</h2>
          <p className="text-slate-600 leading-relaxed">
            Accuracy is just as important as speed. A typist with 80 WPM and 95% accuracy
            is generally more productive than one with 100 WPM and 85% accuracy, because
            correcting errors takes time. Focus on accuracy first — speed naturally follows.
          </p>
        </section>
      </div>

      {/* CTA */}
      <div className="ocean-card p-6 text-center space-y-3">
        <h2 className="text-xl font-bold">Ready to test your speed?</h2>
        <Link
          href={`/${locale}/typing-test`}
          className="ocean-btn-primary inline-flex items-center gap-2"
        >
          Take a Typing Test <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: "What is WPM? – Words Per Minute Explained",
            author: { "@type": "Organization", name: "FastTyping" },
            publisher: { "@type": "Organization", name: "FastTyping" },
            description: "Complete guide to understanding WPM, the standard measure of typing speed.",
          }),
        }}
      />
    </div>
  );
}
