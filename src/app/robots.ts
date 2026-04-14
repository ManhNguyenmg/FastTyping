import { MetadataRoute } from "next";

const SITE_URL = "https://fasttyping.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // ─── Search engines (full access) ────────────────────────────
      {
        userAgent: ["Googlebot", "Bingbot", "Slurp", "DuckDuckBot"],
        allow: "/",
        disallow: ["/api/", "/admin/", "/_next/"],
      },
      // ─── AI citation bots (allow — needed for GEO) ───────────────
      {
        userAgent: "OAI-SearchBot", // ChatGPT citations
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
      {
        userAgent: "PerplexityBot",
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
      // ─── SEO audit tools (allow) ─────────────────────────────────
      {
        userAgent: ["AhrefsBot", "SemrushBot", "MJ12bot"],
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
      // ─── AI training scrapers (block — protect content) ──────────
      {
        userAgent: "GPTBot", // OpenAI training
        disallow: "/",
      },
      {
        userAgent: "Google-Extended", // Gemini training
        disallow: "/",
      },
      {
        userAgent: "CCBot", // Common Crawl training
        disallow: "/",
      },
      {
        userAgent: "anthropic-ai", // Claude training
        disallow: "/",
      },
      {
        userAgent: "Claude-Web",
        disallow: "/",
      },
      // ─── Default: all other bots ─────────────────────────────────
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/", "/_next/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
