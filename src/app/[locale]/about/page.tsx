import type { Metadata } from "next";
import { getAlternates } from "@/lib/i18n-meta";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "About FastTyping – Free Typing Speed Test Tool",
    description:
      "FastTyping is a free online typing speed test. Learn how WPM is calculated, our methodology, and how we help 10,000+ users improve their typing speed.",
    alternates: getAlternates("/about"),
    openGraph: {
      title: "About FastTyping – Free Typing Speed Test Tool",
      description:
        "Learn about FastTyping's WPM methodology, accuracy claims, and how the typing test works.",
      url: `https://fasttyping.com/${locale}/about`,
    },
  };
}

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="ocean-card p-8 space-y-6">
        <h1 className="text-3xl font-black tracking-tight">About FastTyping</h1>
        <p className="text-ocean-muted leading-relaxed">
          FastTyping is a free online typing speed test tool at{" "}
          <strong>fasttyping.com</strong>. Our goal is to give every typist — from
          beginners to professionals — an accurate, lag-free environment to measure and
          improve their typing speed.
        </p>
      </div>

      {/* E-E-A-T: Methodology */}
      <div className="ocean-card p-8 space-y-4">
        <h2 className="text-xl font-black">How WPM is Calculated</h2>
        <p className="text-ocean-muted leading-relaxed">
          Our WPM formula follows the industry standard used by 10FastFingers and
          Monkeytype:
        </p>
        <div className="bg-slate-50 rounded-xl p-4 font-mono text-sm text-slate-700">
          <p>Net WPM = (correct_keystrokes − wrong_keystrokes) ÷ 5 ÷ elapsed_minutes</p>
          <p className="mt-2">Accuracy = correct_words ÷ total_words_typed × 100</p>
        </div>
        <ul className="text-sm text-ocean-muted space-y-2 list-disc list-inside">
          <li>Each group of 5 characters counts as 1 "word" (industry standard)</li>
          <li>Wrong keystrokes are subtracted from your score (net WPM)</li>
          <li>Raw WPM (no penalty) is displayed separately for reference</li>
          <li>Timer accuracy: browser <code>Date.now()</code> — ±10ms precision</li>
        </ul>
      </div>

      {/* E-E-A-T: Data & Trust */}
      <div className="ocean-card p-8 space-y-4">
        <h2 className="text-xl font-black">Our Data & Accuracy Claims</h2>
        <ul className="text-sm text-ocean-muted space-y-2 list-disc list-inside">
          <li>
            "Average typist: 40 WPM" — sourced from{" "}
            <a
              href="https://en.wikipedia.org/wiki/Words_per_minute"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              Wikipedia: Words per minute
            </a>
          </li>
          <li>"Professional typists: 75–100 WPM" — industry consensus across typing communities</li>
          <li>Word lists sourced from 10FastFingers open dataset (54 languages, 200–500 words each)</li>
          <li>Leaderboard scores are user-submitted and unverified for cheating prevention</li>
        </ul>
      </div>

      {/* E-E-A-T: Contact + Privacy */}
      <div className="ocean-card p-8 space-y-4">
        <h2 className="text-xl font-black">Contact & Legal</h2>
        <ul className="text-sm text-ocean-muted space-y-2">
          <li>
            <strong>Contact:</strong> support@fasttyping.com
          </li>
          <li>
            <strong>Privacy Policy:</strong>{" "}
            <Link href="/en/privacy" className="underline hover:text-primary">
              fasttyping.com/privacy
            </Link>
          </li>
          <li>
            <strong>Terms of Service:</strong>{" "}
            <Link href="/en/terms" className="underline hover:text-primary">
              fasttyping.com/terms
            </Link>
          </li>
          <li>
            <strong>Data:</strong> We store only your typing results (WPM, accuracy) and account
            info. No keystrokes are recorded or transmitted.
          </li>
        </ul>
      </div>

      {/* Internal link to main tool */}
      <div className="text-center">
        <Link
          href="/en/typing-test"
          className="ocean-btn-primary text-lg px-10 py-4 inline-flex"
        >
          Take the Free Typing Speed Test →
        </Link>
      </div>
    </div>
  );
}
