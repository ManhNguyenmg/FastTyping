import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const locales = ["en", "vi", "ko", "fr", "de", "es", "ja", "zh"];
const defaultLocale = "en";

function getLocale(request: NextRequest): string {
  const acceptLang = request.headers.get("accept-language") || "";
  if (acceptLang.includes("ko")) return "ko";
  if (acceptLang.includes("vi")) return "vi";
  if (acceptLang.includes("fr")) return "fr";
  if (acceptLang.includes("de")) return "de";
  if (acceptLang.includes("es")) return "es";
  if (acceptLang.includes("ja")) return "ja";
  if (acceptLang.includes("zh")) return "zh";
  if (acceptLang.includes("en")) return "en";
  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes, static files, auth
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Check if locale prefix exists
  const hasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (hasLocale) return NextResponse.next();

  // Root "/" → redirect to /{locale}/typing-test
  if (pathname === "/" || pathname === "") {
    const locale = getLocale(request);
    return NextResponse.redirect(new URL(`/${locale}/typing-test`, request.url));
  }

  // All other paths → add locale prefix
  const locale = getLocale(request);
  return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url));
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
