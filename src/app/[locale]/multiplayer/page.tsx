import type { Metadata } from "next";
import MultiplayerClient from "./MultiplayerClient";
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
    title: meta.multiplayer.title,
    description: meta.multiplayer.description,
    alternates: getAlternates("/multiplayer"),
  };
}

export default function MultiplayerPage() {
  return <MultiplayerClient />;
}
