/** Public origin of the site (canonical URLs, sitemap). Set NEXT_PUBLIC_SITE_URL per environment. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://refratechalgerie.com").replace(/\/+$/, "");
