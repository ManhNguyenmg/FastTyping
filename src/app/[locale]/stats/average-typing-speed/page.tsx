import type { Metadata } from "next";
import { Zap, Target, Globe, TrendingUp, Users, Award } from "lucide-react";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Average Typing Speed – Statistics & Data",
  description:
    "What is the average typing speed? Learn about WPM benchmarks, typing speed by age, profession, and country. Data from FastTyping users worldwide.",
  alternates: {
    languages: { en: "/en/stats/average-typing-speed", vi: "/vi/stats/average-typing-speed" },
  },
};

const stats = {
  averageWpm: 40,
  professionalWpm: 65,
  topTypistWpm: 150,
  worldRecordWpm: 216,
  byAge: [
    { group: "8-12 years", wpm: 20 },
    { group: "13-17 years", wpm: 35 },
    { group: "18-25 years", wpm: 45 },
    { group: "26-40 years", wpm: 42 },
    { group: "40+ years", wpm: 38 },
  ],
  byProfession: [
    { job: "Programmer", wpm: 70 },
    { job: "Writer/Journalist", wpm: 65 },
    { job: "Data Entry", wpm: 75 },
    { job: "Student", wpm: 35 },
    { job: "Office Worker", wpm: 40 },
  ],
};

export default function AverageTypingSpeedPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-black tracking-tight">Average Typing Speed</h1>
        <p className="text-slate-400 mt-2 text-lg">
          Comprehensive data on typing speeds across ages, professions, and skill levels.
        </p>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <BigStat icon={<Zap />} value={`${stats.averageWpm}`} unit="WPM" label="Average Speed" color="blue" />
        <BigStat icon={<Target />} value={`${stats.professionalWpm}`} unit="WPM" label="Professional" color="green" />
        <BigStat icon={<TrendingUp />} value={`${stats.topTypistWpm}`} unit="WPM" label="Top 1%" color="purple" />
        <BigStat icon={<Award />} value={`${stats.worldRecordWpm}`} unit="WPM" label="World Record" color="amber" />
      </div>

      {/* By Age */}
      <div className="ocean-card p-6 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Users className="w-5 h-5 text-slate-400" /> Typing Speed by Age Group
        </h2>
        <div className="space-y-3">
          {stats.byAge.map((item) => (
            <div key={item.group} className="flex items-center gap-4">
              <span className="text-sm font-semibold w-28 text-slate-600">{item.group}</span>
              <div className="flex-1 h-8 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full flex items-center justify-end pr-3"
                  style={{
                    width: `${(item.wpm / 50) * 100}%`,
                    background: "var(--color-primary)",
                    minWidth: "60px",
                  }}
                >
                  <span className="text-xs font-bold text-white">{item.wpm} WPM</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* By Profession */}
      <div className="ocean-card p-6 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Globe className="w-5 h-5 text-slate-400" /> Typing Speed by Profession
        </h2>
        <div className="space-y-3">
          {stats.byProfession.map((item) => (
            <div key={item.job} className="flex items-center gap-4">
              <span className="text-sm font-semibold w-36 text-slate-600">{item.job}</span>
              <div className="flex-1 h-8 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full flex items-center justify-end pr-3"
                  style={{
                    width: `${(item.wpm / 80) * 100}%`,
                    background: "var(--color-ocean-green)",
                    minWidth: "60px",
                  }}
                >
                  <span className="text-xs font-bold text-white">{item.wpm} WPM</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Schema */}
      <div className="ocean-card p-6 space-y-4">
        <h2 className="text-xl font-bold">Frequently Asked Questions</h2>
        <Faq q="What is the average typing speed?" a="The average typing speed for adults is about 40 WPM (words per minute). Professional typists typically range from 65-75 WPM." />
        <Faq q="What is a good typing speed?" a="50+ WPM is considered above average. 60-80 WPM is good for most jobs. 80+ WPM is excellent, and 100+ WPM puts you in the top 5% of typists." />
        <Faq q="How can I improve my typing speed?" a="Practice regularly with typing tests, focus on accuracy first (speed follows naturally), use all 10 fingers, maintain proper posture, and avoid looking at the keyboard." />
      </div>

      {/* JSON-LD FAQ Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "What is the average typing speed?",
                acceptedAnswer: { "@type": "Answer", text: "The average typing speed for adults is about 40 WPM." },
              },
              {
                "@type": "Question",
                name: "What is a good typing speed?",
                acceptedAnswer: { "@type": "Answer", text: "50+ WPM is considered above average. 60-80 WPM is good for most jobs." },
              },
              {
                "@type": "Question",
                name: "How can I improve my typing speed?",
                acceptedAnswer: { "@type": "Answer", text: "Practice regularly, focus on accuracy first, use all 10 fingers, and maintain proper posture." },
              },
            ],
          }),
        }}
      />
    </div>
  );
}

function BigStat({ icon, value, unit, label, color }: { icon: React.ReactNode; value: string; unit: string; label: string; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
  };
  return (
    <div className="ocean-card p-5 text-center">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3 ${colors[color]}`}>{icon}</div>
      <p className="text-3xl font-black">{value} <span className="text-sm text-slate-400">{unit}</span></p>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{label}</p>
    </div>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <div className="border-b border-black/5 pb-4">
      <h3 className="font-bold text-slate-700">{q}</h3>
      <p className="text-sm text-slate-500 mt-1">{a}</p>
    </div>
  );
}
