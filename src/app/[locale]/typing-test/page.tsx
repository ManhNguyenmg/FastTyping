import type { Metadata } from "next";
import { TypingTestClient } from "./TypingTestClient";
import { TypingTestSEOContent } from "./TypingTestSEOContent";
import { i18nMeta, getAlternates } from "@/lib/i18n-meta";
import type { Locale } from "@/lib/locale";
import { STATIC_LOCALES } from "@/lib/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const meta = i18nMeta[locale as Locale] || i18nMeta.en;

  return {
    title: meta.typing.title,
    description: meta.typing.description,
    alternates: getAlternates("/typing-test"),
    openGraph: {
      title: meta.typing.title,
      description: meta.typing.description,
      url: `https://fasttyping.com/${locale}/typing-test`,
      images: [`https://fasttyping.com/api/og?title=${encodeURIComponent(meta.typing.title)}`],
    },
  };
}

// Pre-render all TIER-1 locales at build time
export function generateStaticParams() {
  return STATIC_LOCALES.map((locale) => ({ locale }));
}

export default function TypingTestPage() {
  return (
    <>
      <TypingTestClient />
      <TypingTestSEOContent />
    </>
  );
}
