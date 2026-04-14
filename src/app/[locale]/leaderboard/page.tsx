import { db } from "@/lib/db";
import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import Link from "next/link";
import { i18nMeta, getAlternates } from "@/lib/i18n-meta";
import type { Locale } from "@/lib/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const meta = i18nMeta[locale as Locale] || i18nMeta.en;
  return {
    title: meta.leaderboard.title,
    description: meta.leaderboard.description,
    alternates: getAlternates("/leaderboard"),
  };
}

export const revalidate = 60;

export default async function LeaderboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Query profiles directly (has pre-computed bestWpm) — avoids Prisma distinct bug
  const topProfiles = await db.profile.findMany({
    where: { bestWpm: { gt: 0 } },
    orderBy: { bestWpm: "desc" },
    take: 50,
    include: {
      user: {
        select: { username: true, name: true, image: true },
      },
    },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Trophy className="w-8 h-8" style={{ color: "var(--color-primary)" }} />
        <h1 className="text-3xl font-black tracking-tight">Leaderboard</h1>
      </div>

      <div className="ocean-card overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/80">
              <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest w-16">#</th>
              <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Player</th>
              <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Best WPM</th>
              <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Avg Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {topProfiles.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-16 text-center text-slate-400">
                  No results yet. Be the first to take a test!
                </td>
              </tr>
            ) : (
              topProfiles.map((profile, i) => (
                <tr key={profile.userId} className="border-t border-black/5 hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6">
                    <span className={`font-black text-lg ${
                      i === 0 ? "text-amber-500" : i === 1 ? "text-slate-400" : i === 2 ? "text-amber-700" : "text-slate-300"
                    }`}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <Link
                      href={`/${locale}/u/${profile.user.username || profile.userId}`}
                      className="font-semibold text-slate-700 hover:text-blue-600 transition-colors"
                    >
                      {profile.user.username || profile.user.name || "Anonymous"}
                    </Link>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className="font-black text-lg" style={{ color: "var(--color-primary)" }}>
                      {profile.bestWpm}
                    </span>
                    <span className="text-xs text-slate-400 ml-1">WPM</span>
                  </td>
                  <td className="py-4 px-6 text-right font-semibold text-slate-600">
                    {profile.avgAccuracy.toFixed(1)}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
