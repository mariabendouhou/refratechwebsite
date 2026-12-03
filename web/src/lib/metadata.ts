import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import { getTranslator } from "@/i18n/translate";
import { ROUTES, type PageKey } from "@/content/site";
import { SITE_URL } from "./site-url";

/* Per-page metadata: the static site's <title> / meta description (translated
   like i18n.js did), canonical URL and hreflang alternates. */
export function pageMetadata(locale: Locale, page: PageKey, title: string, description: string): Metadata {
  const t = getTranslator(locale, ["pages", "forms", "data", "carbon"]);
  const path = (l: Locale) => `/${l}${ROUTES[page]}`;
  return {
    title: t(title),
    description: t(description),
    alternates: {
      canonical: path(locale),
      languages: { ...Object.fromEntries(locales.map(l => [l, path(l)])), "x-default": path("en") },
    },
    openGraph: {
      title: t(title), description: t(description), url: path(locale), siteName: "REFRATECH SPA",
      locale: { en: "en_US", fr: "fr_FR", ar: "ar_DZ" }[locale], type: "website",
    },
  };
}

export const metadataBase = new URL(SITE_URL);
