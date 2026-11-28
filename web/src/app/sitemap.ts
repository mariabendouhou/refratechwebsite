export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { ROUTES, type PageKey } from "@/content/site";
import { SITE_URL } from "@/lib/site-url";

/* /sitemap.xml — every page in every language, with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(ROUTES) as PageKey[]).flatMap(page =>
    locales.map(l => ({
      url: `${SITE_URL}/${l}${ROUTES[page]}`,
      changeFrequency: "monthly" as const,
      priority: page === "home" ? 1 : 0.7,
      alternates: { languages: Object.fromEntries(locales.map(x => [x, `${SITE_URL}/${x}${ROUTES[page]}`])) },
    })),
  );
}
