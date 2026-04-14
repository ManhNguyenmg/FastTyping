import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-open-sans",
});

const SITE_URL = "https://fasttyping.com";

export const metadata: Metadata = {
  // ─── TASK 1: METADATA (CTR optimized) ─────────────────────────────
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Typing Speed Test Online Free – Check Your WPM | FastTyping",
    template: "%s | FastTyping",
  },
  description:
    "Take a free typing speed test and measure your WPM in 60 seconds. Track accuracy, compete on leaderboards, and improve with 10,000+ users. Start now!",
  keywords: [
    "typing speed test",
    "typing test",
    "WPM test",
    "words per minute",
    "typing practice",
    "free typing test online",
    "kiểm tra tốc độ đánh máy",
    "test de vitesse de frappe",
    "타자 속도 테스트",
  ],
  applicationName: "FastTyping",
  alternates: {
    canonical: SITE_URL,
    languages: {
      en: `${SITE_URL}/en`,
      vi: `${SITE_URL}/vi`,
      ko: `${SITE_URL}/ko`,
      "x-default": SITE_URL,
    },
  },

  // ─── TASK 2: OPEN GRAPH + TWITTER ─────────────────────────────────
  openGraph: {
    type: "website",
    siteName: "FastTyping",
    url: SITE_URL,
    title: "Free Typing Speed Test – Check Your WPM in 60s",
    description:
      "Measure your typing speed with a free online WPM test. Track accuracy, race friends, and climb the leaderboard.",
    images: [
      {
        url: `${SITE_URL}/api/og`,
        width: 1200,
        height: 630,
        alt: "FastTyping – Free Online Typing Speed Test",
      },
    ],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Typing Speed Test – Check Your WPM | FastTyping",
    description:
      "How fast can you type? Take the free 60-second test and find out your WPM score.",
    images: [`${SITE_URL}/api/og`],
  },

  // ─── Verification (add your IDs when ready) ───────────────────────
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  },

  // ─── Robots ───────────────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// ─── TASK 3: SCHEMA MARKUP (JSON-LD) ──────────────────────────────
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    // WebSite entity (enables sitelinks search box)
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "FastTyping",
      description: "Free online typing speed test with WPM tracking, leaderboards & multiplayer.",
      inLanguage: ["en", "vi", "ko", "fr", "de", "es", "ja", "zh"],
    },
    // SoftwareApplication entity
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: "FastTyping – Typing Speed Test",
      url: SITE_URL,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web Browser",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.8",
        ratingCount: "1200",
        bestRating: "5",
        worstRating: "1",
      },
    },
    // FAQPage entity (visible Q&A shown on homepage)
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "What is a good typing speed?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The average typing speed is around 40 WPM. A speed of 65-75 WPM is considered above average, while professional typists often exceed 100 WPM.",
          },
        },
        {
          "@type": "Question",
          name: "How is WPM calculated?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "WPM (Words Per Minute) is calculated by dividing the total number of correctly typed characters by 5 (the average word length), then dividing by the number of minutes elapsed.",
          },
        },
        {
          "@type": "Question",
          name: "How can I improve my typing speed?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Practice daily with typing tests, focus on accuracy before speed, use all 10 fingers with proper touch typing technique, and gradually increase your target WPM.",
          },
        },
        {
          "@type": "Question",
          name: "Is FastTyping free to use?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, FastTyping is completely free. You can take unlimited typing tests, track your progress, and compete on the leaderboard without paying.",
          },
        },
        {
          "@type": "Question",
          name: "Can I test my typing speed on mobile?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, FastTyping works on all devices including smartphones and tablets. However, for accurate WPM results, we recommend using a physical keyboard.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning className={openSans.variable}>
      <head>
        {/* ─── JSON-LD Schema ─── */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
