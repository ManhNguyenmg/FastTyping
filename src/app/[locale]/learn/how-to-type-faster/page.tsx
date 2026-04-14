import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ArrowRight, CheckCircle } from "lucide-react";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "How to Type Faster – 10 Proven Tips",
  description:
    "Learn how to increase your typing speed with these 10 proven tips. From proper hand placement to daily practice routines.",
  alternates: {
    languages: { en: "/en/learn/how-to-type-faster", vi: "/vi/learn/how-to-type-faster" },
  },
};

const tips = [
  {
    title: "Use All 10 Fingers",
    desc: "Touch typing uses all fingers with each assigned to specific keys. Your index fingers rest on F and J (the bumps). This is the single biggest speed improvement you can make.",
  },
  {
    title: "Don't Look at the Keyboard",
    desc: "Train yourself to keep eyes on the screen. It feels slow at first but dramatically improves speed within 2-3 weeks of practice.",
  },
  {
    title: "Focus on Accuracy First",
    desc: "Speed follows accuracy, not the other way around. Typing 40 WPM with 98% accuracy is better than 60 WPM with 85% accuracy because errors cost time to fix.",
  },
  {
    title: "Practice Daily (15-30 minutes)",
    desc: "Consistency beats intensity. Short daily sessions build muscle memory far better than long occasional sessions.",
  },
  {
    title: "Maintain Proper Posture",
    desc: "Sit upright, feet flat on the floor, wrists floating (not resting). Ergonomics directly affect typing speed and prevent RSI.",
  },
  {
    title: "Learn Keyboard Shortcuts",
    desc: "Ctrl+C, Ctrl+V, Ctrl+Z — these reduce hand travel to the mouse, keeping your hands on the keyboard where they're fastest.",
  },
  {
    title: "Type Common Words Faster",
    desc: "English has ~100 words that make up 50% of all text. Practice these until they become instant reflex: the, of, and, to, a, in, is, it, you, that.",
  },
  {
    title: "Use a Mechanical Keyboard",
    desc: "Mechanical keyboards provide tactile feedback and consistent key travel, leading to fewer errors and more comfortable typing.",
  },
  {
    title: "Take Regular Breaks",
    desc: "Your brain consolidates motor skills during rest. Take 5 minutes after every 25 minutes of practice (Pomodoro technique).",
  },
  {
    title: "Track Your Progress",
    desc: "Regular testing shows improvement trends that keep you motivated. Use FastTyping to track WPM over time.",
  },
];

export default async function HowToTypeFasterPage({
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
        <h1 className="text-4xl font-black tracking-tight">How to Type Faster</h1>
        <p className="text-slate-400 mt-2 text-lg">10 proven tips to boost your typing speed.</p>
      </div>

      <div className="space-y-4">
        {tips.map((tip, i) => (
          <div key={i} className="ocean-card p-5 flex gap-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-lg"
              style={{ background: "rgba(37,99,235,0.08)", color: "var(--color-primary)" }}
            >
              {i + 1}
            </div>
            <div>
              <h2 className="font-bold text-lg">{tip.title}</h2>
              <p className="text-sm text-slate-500 mt-1 leading-relaxed">{tip.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="ocean-card p-6 text-center space-y-3">
        <h2 className="text-xl font-bold">Ready to practice?</h2>
        <Link href={`/${locale}/typing-test`} className="ocean-btn-primary inline-flex items-center gap-2">
          Start Typing Test <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* JSON-LD HowTo Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "How to Type Faster",
            description: "10 proven tips to increase your typing speed and accuracy.",
            step: tips.map((tip, i) => ({
              "@type": "HowToStep",
              position: i + 1,
              name: tip.title,
              text: tip.desc,
            })),
          }),
        }}
      />
    </div>
  );
}
