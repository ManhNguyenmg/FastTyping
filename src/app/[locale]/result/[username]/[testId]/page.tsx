import { db } from "@/lib/db";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Zap, Target, BarChart3, ArrowLeft } from "lucide-react";
import { ShareButton } from "@/components/ShareButton";

type Props = { params: Promise<{ locale: string; username: string; testId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { testId, username } = await params;
  const result = await db.testResult.findUnique({
    where: { id: testId },
    include: { user: { select: { username: true } } },
  });
  if (!result) return { title: "Result Not Found" };

  const name = result.user.username || username;
  return {
    title: `${name} typed ${result.wpm} WPM`,
    description: `${name} scored ${result.wpm} WPM with ${result.accuracy}% accuracy on FastTyping typing test.`,
    openGraph: {
      title: `${name} typed ${result.wpm} WPM on FastTyping`,
      description: `Accuracy: ${result.accuracy}% | Duration: ${result.duration}s | Language: ${result.language}`,
      type: "article",
    },
  };
}

export default async function ResultPage({ params }: Props) {
  const { locale, testId } = await params;

  const result = await db.testResult.findUnique({
    where: { id: testId },
    include: { user: { select: { username: true, name: true } } },
  });

  if (!result) notFound();

  const totalResults = await db.testResult.count();
  const belowCount = await db.testResult.count({ where: { wpm: { lt: result.wpm } } });
  const percentile = totalResults > 0 ? Math.round((belowCount / totalResults) * 100) : 0;

  const name = result.user.username || result.user.name || "Anonymous";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href={`/${locale}/typing-test`} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Test
      </Link>

      <div className="ocean-card p-8 text-center space-y-6">
        <div>
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Typing Result</p>
          <Link href={`/${locale}/u/${result.user.username || result.userId}`} className="text-lg font-bold hover:underline" style={{ color: "var(--color-primary)" }}>
            {name}
          </Link>
        </div>

        <div>
          <p className="text-7xl font-black" style={{ color: "var(--color-primary)" }}>{result.wpm}</p>
          <p className="text-lg text-slate-400 font-semibold mt-1">WPM</p>
        </div>

        <div className="inline-block px-5 py-2 rounded-full bg-blue-50 text-blue-600 font-bold text-sm">
          Top {100 - percentile}% of all typists
        </div>

        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
          <div className="p-3 rounded-xl bg-slate-50">
            <Target className="w-5 h-5 text-slate-400 mx-auto mb-1" />
            <p className="font-black text-xl">{result.accuracy}%</p>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Accuracy</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <BarChart3 className="w-5 h-5 text-slate-400 mx-auto mb-1" />
            <p className="font-black text-xl">{result.errors}</p>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Errors</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <Zap className="w-5 h-5 text-slate-400 mx-auto mb-1" />
            <p className="font-black text-xl">{result.duration}s</p>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Duration</p>
          </div>
        </div>

        <div className="text-sm text-slate-500 space-y-1 border-t border-black/5 pt-4">
          <p>Correct keystrokes: <strong>{result.correctKeystrokes}</strong></p>
          <p>Wrong keystrokes: <strong>{result.wrongKeystrokes}</strong></p>
          <p>Language: <strong>{result.language}</strong></p>
          <p>Date: <strong>{result.createdAt.toLocaleDateString()}</strong></p>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Link href={`/${locale}/typing-test`} className="ocean-btn-primary text-sm py-2.5 px-6">
            Try Again
          </Link>
          <ShareButton wpm={result.wpm} />
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "FastTyping",
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </div>
  );
}
