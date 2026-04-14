import { db } from "@/lib/db";
import { MetadataRoute } from "next";
import { SUPPORTED_LOCALES } from "@/lib/locale";

const SITE_URL = "https://fasttyping.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // ─── Core pages ────────────────────────────────────────────────────
  const corePages = [
    { path: "/typing-test", priority: 1.0, freq: "daily" as const },
    { path: "/leaderboard", priority: 0.8, freq: "daily" as const },
    { path: "/multiplayer", priority: 0.7, freq: "daily" as const },
    { path: "/about", priority: 0.6, freq: "monthly" as const },
    { path: "/login", priority: 0.3, freq: "monthly" as const },
    { path: "/register", priority: 0.3, freq: "monthly" as const },
  ];

  // ─── Content pages ────────────────────────────────────────────────
  const contentPages = [
    { path: "/learn/how-to-type-faster", priority: 0.9, freq: "weekly" as const },
    { path: "/learn/what-is-wpm", priority: 0.9, freq: "weekly" as const },
    { path: "/stats/average-typing-speed", priority: 0.8, freq: "weekly" as const },
  ];

  // ─── Duration variants ────────────────────────────────────────────
  const durationPages = ["15", "30", "60", "120"].map((d) => ({
    path: `/typing-test/${d}`,
    priority: 0.7,
    freq: "weekly" as const,
  }));

  // All locales × all pages
  const allPages = [...corePages, ...contentPages, ...durationPages];
  const staticEntries: MetadataRoute.Sitemap = allPages.flatMap((page) =>
    SUPPORTED_LOCALES.map((locale) => ({
      url: `${SITE_URL}/${locale}${page.path}`,
      lastModified: now,
      changeFrequency: page.freq,
      priority: page.priority,
    }))
  );

  // ─── Homepage ─────────────────────────────────────────────────────
  const homepageEntries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    ...SUPPORTED_LOCALES.map((locale) => ({
      url: `${SITE_URL}/${locale}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 1.0,
    })),
  ];

  // ─── Dynamic user profiles ────────────────────────────────────────
  let profileEntries: MetadataRoute.Sitemap = [];
  try {
    const users = await db.user.findMany({
      where: { profile: { isPublic: true } },
      select: { username: true, updatedAt: true },
    });
    profileEntries = users
      .filter((u) => u.username)
      .flatMap((u) =>
        // Profile pages: only en (canonical) to avoid duplicate profile pages
        [
          {
            url: `${SITE_URL}/en/u/${u.username}`,
            lastModified: u.updatedAt,
            changeFrequency: "weekly" as const,
            priority: 0.5,
          },
        ]
      );
  } catch {
    // DB unavailable at build
  }

  return [...homepageEntries, ...staticEntries, ...profileEntries];
}
