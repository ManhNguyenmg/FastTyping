"use client";

import { useState } from "react";
import { User, Settings, Eye, EyeOff, TrendingUp, Target, Zap, Calendar } from "lucide-react";
import Link from "next/link";

interface ProfileClientProps {
  user: { id: string; username: string; email: string; image: string; role: string; createdAt: string };
  profile: { avgWpm: number; bestWpm: number; avgAccuracy: number; totalTests: number; rankPercentile: number; isPublic: boolean } | null;
  recentTests: { id: string; wpm: number; accuracy: number; duration: number; language: string; createdAt: string }[];
  locale: string;
}

export function ProfileClient({ user, profile, recentTests, locale }: ProfileClientProps) {
  const [username, setUsername] = useState(user.username);
  const [isPublic, setIsPublic] = useState(profile?.isPublic ?? true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, isPublic }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update");
      }
      setMessage("Saved!");
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Settings className="w-7 h-7" style={{ color: "var(--color-primary)" }} />
        <h1 className="text-3xl font-black tracking-tight">My Profile</h1>
      </div>

      {/* Account Info */}
      <div className="ocean-card p-6 space-y-5">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black" style={{ background: "rgba(37,99,235,0.1)", color: "var(--color-primary)" }}>
            {username?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1">
            <p className="text-sm text-slate-400">{user.email}</p>
            <p className="text-xs text-slate-300 mt-1">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border border-black/10 rounded-xl py-2.5 px-4 outline-none focus:ring-2 focus:ring-blue-200 text-sm font-semibold"
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Public Profile</p>
            <p className="text-xs text-slate-400">Allow others to see your stats at /u/{username}</p>
          </div>
          <button
            onClick={() => setIsPublic(!isPublic)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              isPublic ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-500"
            }`}
          >
            {isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {isPublic ? "Public" : "Private"}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleSave} disabled={saving} className="ocean-btn-primary text-sm py-2.5 px-6 disabled:opacity-60">
            {saving ? "Saving..." : "Save Changes"}
          </button>
          {message && <span className={`text-sm font-semibold ${message === "Saved!" ? "text-green-500" : "text-red-500"}`}>{message}</span>}
        </div>
      </div>

      {/* Stats Overview */}
      {profile && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MiniStat icon={<Zap className="w-5 h-5" />} label="Best WPM" value={profile.bestWpm} />
          <MiniStat icon={<TrendingUp className="w-5 h-5" />} label="Avg WPM" value={Math.round(profile.avgWpm)} />
          <MiniStat icon={<Target className="w-5 h-5" />} label="Accuracy" value={`${Math.round(profile.avgAccuracy)}%`} />
          <MiniStat icon={<Calendar className="w-5 h-5" />} label="Total Tests" value={profile.totalTests} />
        </div>
      )}

      {/* Recent Tests */}
      <div className="ocean-card overflow-hidden">
        <div className="p-5 border-b border-black/5 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent Tests</h2>
          {user.username && (
            <Link href={`/${locale}/u/${user.username}`} className="text-sm font-semibold hover:underline" style={{ color: "var(--color-primary)" }}>
              View Public Profile →
            </Link>
          )}
        </div>
        {recentTests.length === 0 ? (
          <p className="py-12 text-center text-slate-400">No tests yet. Take your first test!</p>
        ) : (
          <div className="divide-y divide-black/5">
            {recentTests.map((test) => (
              <div key={test.id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                <div>
                  <span className="font-bold text-lg" style={{ color: "var(--color-primary)" }}>{test.wpm}</span>
                  <span className="text-xs text-slate-400 ml-1">WPM</span>
                  <span className="text-sm text-slate-400 mx-3">•</span>
                  <span className="text-sm text-slate-600">{test.accuracy}%</span>
                  <span className="text-sm text-slate-400 mx-3">•</span>
                  <span className="text-sm text-slate-400">{test.duration}s</span>
                </div>
                <span className="text-xs text-slate-300">{new Date(test.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="ocean-card p-4 flex items-center gap-3">
      <div className="text-slate-400">{icon}</div>
      <div>
        <p className="font-black text-lg">{value}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      </div>
    </div>
  );
}
