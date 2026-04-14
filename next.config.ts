import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ─── Security ──────────────────────────────────────────────────────
  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      // ─── CWV: Cache static assets aggressively ──────────────────
      {
        source: "/(.*)\\.(js|css|woff2|png|jpg|webp|svg|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },

  // ─── Images ────────────────────────────────────────────────────────
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },

  // ─── CWV: Standalone output for Docker (smaller image) ────────────
  output: "standalone",

  // ─── CWV: Compiler optimizations ──────────────────────────────────
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },

  // ─── SEO: Redirects from old domain ───────────────────────────────
  async redirects() {
    return [
      // Old domain redirect (configure DNS-level for full 301)
      // This handles in-app paths if both domains point here
      {
        source: "/typing-test",
        destination: "/en/typing-test",
        permanent: true,
      },
      {
        source: "/leaderboard",
        destination: "/en/leaderboard",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
