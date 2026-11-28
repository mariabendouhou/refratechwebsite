import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, LOCALE_COOKIE } from "@/i18n/config";

/* ==========================================================================
   Locale routing + legacy URL redirects.
   - /                       → /{remembered language or en}
   - /about.html?lang=fr#x   → /fr/about#x   (old static-site URLs, permanent)
   - /index.html             → /{locale}
   Language preference = ?lang (old links) → cookie rt-lang → en, the same
   order the static site used with localStorage.
   ========================================================================== */

const LEGACY: Record<string, string> = {
  "index.html": "", "about.html": "/about", "industries.html": "/industries", "products-services.html": "/products-services",
  "projects.html": "/projects", "events.html": "/events", "cv.html": "/cv", "contact.html": "/contact",
};

export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const first = pathname.split("/")[1] || "";
  if (isLocale(first)) return NextResponse.next();

  const qLang = searchParams.get("lang");
  const cookie = req.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(qLang) ? qLang : isLocale(cookie) ? cookie : defaultLocale;

  const url = req.nextUrl.clone();
  url.searchParams.delete("lang");
  if (pathname === "/") {
    url.pathname = `/${locale}`;
    return NextResponse.redirect(url, 307);              // depends on the visitor's language
  }
  const legacy = LEGACY[pathname.slice(1)];
  if (legacy !== undefined) {
    url.pathname = `/${locale}${legacy}`;
    return NextResponse.redirect(url, isLocale(qLang) ? 308 : 307);
  }
  url.pathname = `/${locale}${pathname}`;                // e.g. /about → /en/about
  return NextResponse.redirect(url, 307);
}

export const config = {
  /* everything except Next internals, metadata routes and public files */
  matcher: ["/((?!_next/|assets/|catalogue-ar/|favicon|sitemap.xml|robots.txt|.*\.(?:webp|png|jpe?g|svg|gif|ico|pdf|js|css|txt|xml)$).*)"],
};
