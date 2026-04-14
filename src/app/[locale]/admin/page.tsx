import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-helpers";
import { Users, Trophy, TrendingUp, Activity } from "lucide-react";

export const metadata = { title: "Admin Dashboard" };

export default async function AdminPage() {
  await requireAdmin();

  const totalUsers = await db.user.count();
  const totalTests = await db.testResult.count();

  const avgResult = await db.testResult.aggregate({ _avg: { wpm: true } });
  const avgWpm = Math.round(avgResult._avg.wpm ?? 0);

  const oneDayAgo = new Date(Date.now() - 86400000);
  const recentTests = await db.testResult.count({ where: { createdAt: { gte: oneDayAgo } } });

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      profile: { select: { totalTests: true, bestWpm: true } },
      _count: { select: { testResults: true } },
    },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
        <span style={{ color: "var(--color-primary)" }}>⚡</span> Admin Dashboard
      </h1>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPI icon={<Users />} label="Total Users" value={totalUsers} color="blue" />
        <KPI icon={<Trophy />} label="Tests Completed" value={totalTests} color="green" />
        <KPI icon={<TrendingUp />} label="Avg WPM" value={`${avgWpm}`} color="amber" />
        <KPI icon={<Activity />} label="Last 24h Tests" value={recentTests} color="purple" />
      </div>

      {/* User Table */}
      <div className="ocean-card overflow-hidden">
        <div className="p-5 border-b border-black/5">
          <h2 className="text-lg font-bold">User Registry</h2>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/80 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <th className="py-3 px-5">User</th>
              <th className="py-3 px-5">Email</th>
              <th className="py-3 px-5 text-right">Tests</th>
              <th className="py-3 px-5 text-right">Best WPM</th>
              <th className="py-3 px-5 text-right">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-black/5 hover:bg-slate-50/50 transition-colors">
                <td className="py-3 px-5 font-semibold text-sm">{u.username || u.name || "—"}</td>
                <td className="py-3 px-5 text-sm text-slate-500">{u.email}</td>
                <td className="py-3 px-5 text-right text-sm">{u._count.testResults}</td>
                <td className="py-3 px-5 text-right font-bold" style={{ color: "var(--color-primary)" }}>{u.profile?.bestWpm ?? 0}</td>
                <td className="py-3 px-5 text-right">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                    u.role === "admin" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"
                  }`}>
                    {u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KPI({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
  };
  return (
    <div className="ocean-card p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colors[color]}`}>{icon}</div>
      <p className="text-3xl font-black">{value}</p>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{label}</p>
    </div>
  );
}
