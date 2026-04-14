/**
 * Centralized locale configuration.
 * TIER 1 → static pre-render (high traffic)
 * TIER 2 → ISR revalidate (medium traffic)
 * TIER 3 → skip (low demand)
 */

export const SUPPORTED_LOCALES = ["en", "vi", "ko", "fr", "de", "es", "ja", "zh"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

// TIER 1: static pre-render on build
export const STATIC_LOCALES: Locale[] = ["en", "vi", "ko", "fr", "de", "es", "ja", "zh"];

// TIER 2: ISR (generate on first request, cache 24h)
// export const ISR_LOCALES: Locale[] = ["pt", "ru", "it", "ar"];

export function getLocaleFromPathname(pathname: string): Locale {
  for (const locale of SUPPORTED_LOCALES) {
    if (pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`) {
      return locale;
    }
  }
  return DEFAULT_LOCALE;
}
