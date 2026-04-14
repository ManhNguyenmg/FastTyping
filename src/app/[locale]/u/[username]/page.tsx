import { db } from "@/lib/db";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Target, Zap, Calendar, BarChart3, User } from "lucide-react";

type Props = { params: Promise<{ locale: string; username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const user = await db.user.findUnique({
    where: { username },
    include: { profile: true },
  });
  if (!user) return { title: "User Not Found" };

  return {
    title: `${user.username}'s Typing Profile`,
    description: `${user.username} has an average typing speed of ${user.profile?.avgWpm ?? 0} WPM with ${user.profile?.avgAccuracy ?? 0}% accuracy on FastTyping.`,
    openGraph: {
      title: `${user.username} – ${user.profile?.bestWpm ?? 0} WPM`,
      description: `Average: ${user.profile?.avgWpm ?? 0} WPM | Best: ${user.profile?.bestWpm ?? 0} WPM | Accuracy: ${user.profile?.avgAccuracy ?? 0}%`,
    },
  };
}

export default async function PublicProfilePage({ params }: Props) {
  const { locale, username } = await params;

  const user = await db.user.findUnique({
    where: { username },
    include: { profile: true },
  });

  if (!user || (user.profile && !user.profile.isPublic)) {
    notFound();
  }

  const recentTests = await db.testResult.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const profile = user.profile;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="ocean-card p-8 flex items-center gap-6">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-black" style={{ background: "rgba(37,99,235,0.1)", color: "var(--color-primary)" }}>
          {user.username?.[0]?.toUpperCase() || "U"}
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">{user.username}</h1>
          <p className="text-slate-400 text-sm mt-1">
            Joined {user.createdAt.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <ProfileStat icon={<Zap />} label="Best WPM" value={profile?.bestWpm ?? 0} highlight />
        <ProfileStat icon={<BarChart3 />} label="Avg WPM" value={Math.round(profile?.avgWpm ?? 0)} />
        <ProfileStat icon={<Target />} label="Accuracy" value={`${Math.round(profile?.avgAccuracy ?? 0)}%`} />
        <ProfileStat icon={<Calendar />} label="Tests" value={profile?.totalTests ?? 0} />
        <ProfileStat icon={<User />} label="Rank" value={`Top ${Math.round(profile?.rankPercentile ?? 0)}%`} />
      </div>

      <div className="ocean-card overflow-hidden">
        <div className="p-5 border-b border-black/5">
          <h2 className="text-lg font-bold">Recent Tests</h2>
        </div>
        {recentTests.length === 0 ? (
          <p className="py-12 text-center text-slate-400">No tests yet.</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/80 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-5 text-right">WPM</th>
                <th className="py-3 px-5 text-right">Accuracy</th>
                <th className="py-3 px-5 text-right">Duration</th>
                <th className="py-3 px-5 text-right">Language</th>
              </tr>
            </thead>
            <tbody>
              {recentTests.map((test) => (
                <tr key={test.id} className="border-t border-black/5 hover:bg-slate-50/50">
                  <td className="py-3 px-5 text-sm text-slate-600">{test.createdAt.toLocaleDateString()}</td>
                  <td className="py-3 px-5 text-right font-bold" style={{ color: "var(--color-primary)" }}>{test.wpm}</td>
                  <td className="py-3 px-5 text-right text-sm text-slate-600">{test.accuracy}%</td>
                  <td className="py-3 px-5 text-right text-sm text-slate-600">{test.duration}s</td>
                  <td className="py-3 px-5 text-right text-sm text-slate-400">{test.language}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function ProfileStat({ icon, label, value, highlight }: { icon: React.ReactNode; label: string; value: string | number; highlight?: boolean }) {
  return (
    <div className="ocean-card p-4 text-center">
      <div className="flex justify-center mb-2 text-slate-400">{icon}</div>
      <p className={`font-black ${highlight ? "text-2xl" : "text-xl"}`} style={highlight ? { color: "var(--color-primary)" } : {}}>
        {value}
      </p>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{label}</p>
    </div>
  );
}
