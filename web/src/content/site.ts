/* ==========================================================================
   Shared site content (header, footer, contact data) — ported from the static
   site's assets/js/layout.js (SITE). English is the source text; components
   translate it with t(). Edit here, it is used by every page.
   ========================================================================== */

export const MEDIA = "/assets/img/";

export type Cert = { alt: string; src: string; cert: string };

/** Per-number certificate registry (each ISO number in the lockups opens its certificate). */
export const ISO_CERTS: Cert[] = [
  { alt: "ISO 9001", src: MEDIA + "media/iso_logo_1781795242_ISO_9001-2015.webp", cert: MEDIA + "media/iso/certificat-iso-en-anglais-9001-2018-page-0001.webp" },
  { alt: "ISO 14001", src: MEDIA + "media/iso_logo_1781795274_ISO_14001-2015.webp", cert: MEDIA + "media/iso/certificat-iso-en-anglais-14001-2015-page-0001.webp" },
  { alt: "ISO 45001", src: MEDIA + "media/iso_logo_1781795309_ISO_45001-2018.webp", cert: MEDIA + "media/iso_cert_1779362701_WhatsApp_Image_2026-05-21_at_12.06.01.webp" },
  { alt: "ISO 50001", src: MEDIA + "media/iso_logo_1781795349_ISO_50001-2018.webp", cert: MEDIA + "media/iso_cert_1779363071_WhatsApp_Image_2026-05-21_at_12.05.52.webp" },
];

export type StandardLine = { prefix: string; certs: [string, Cert | null][] };
export type Standard = { alt: string; logo: string; lines: StandardLine[] };

/** Standards lockups (header / mobile menu / footer): one logo + its numbers. */
export const STANDARDS: Standard[] = [
  { alt: "ISO", logo: "/assets/img/brand/iso.webp", lines: [
    { prefix: "ISO", certs: [["9001", ISO_CERTS[0]], ["14001", ISO_CERTS[1]]] },
    { prefix: "ISO", certs: [["45001", ISO_CERTS[2]], ["50001", ISO_CERTS[3]]] },
  ] },
  { alt: "API", logo: "/assets/img/brand/api.webp", lines: [
    { prefix: "API", certs: [["936", null], ["982", null]] },
    { prefix: "API", certs: [["560", null]] },
  ] },
  { alt: "ASTM International", logo: "/assets/img/brand/astm.webp", lines: [] },
];

export const LOGO_HORIZONTAL = "/assets/img/brand/refratech-horizontal-on-dark.svg";
/** Same logo with a dark R and wordmark, for light backgrounds (the white top bar). */
export const LOGO_HORIZONTAL_LIGHT = "/assets/img/brand/refratech-horizontal.svg";
export const FAVICON = MEDIA + "media/logo_1788029787_NV_LOGO_REFRATECH.webp";

/** Route slugs (old file name → path). "" = home. */
export type PageKey = "home" | "about" | "industries" | "products-services" | "projects" | "events" | "careers" | "cv" | "quote" | "cookies" | "privacy" | "carbon-calculator";
export const ROUTES: Record<PageKey, string> = {
  home: "", about: "/about", industries: "/industries", "products-services": "/products-services",
  projects: "/projects", events: "/events", careers: "/careers", cv: "/cv", quote: "/quote", cookies: "/cookies", privacy: "/privacy",
  "carbon-calculator": "/carbon-calculator",
};

/** Main navigation, most-used first; the last item is the red "Get a Quote" CTA.
    No "Home" item: the logo links home. */
export const NAV: { label: string; page: PageKey }[] = [
  { label: "Products & Services", page: "products-services" },
  { label: "Industries", page: "industries" },
  { label: "Projects", page: "projects" },
  { label: "About Us", page: "about" },
  { label: "Events", page: "events" },
  { label: "Careers", page: "careers" },
  { label: "Get a Quote", page: "quote" },
];

export const EMAILS = ["commercial@refratechalgerie.com", "foreigntrade@refratechalgerie.com"];

export const PHONES = [
  { display: "+213 (0) 770 31 89 16", tel: "+213770318916", note: "(National)" },
  { display: "+213 (0) 40 47 74 82", tel: "+21340477482", note: "(National)" },
  { display: "+213 (0) 770 31 89 16", tel: "+213770318916", note: "(Inter-National)" },
];

/** Official social profiles (an entry without a URL is not shown). */
export const SOCIAL = [
  { name: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/company/refratechspa/" },
  { name: "Facebook", icon: "facebook", url: "https://web.facebook.com/refratechalgerie" },
  { name: "YouTube", icon: "youtube", url: "https://www.youtube.com/@RefratechSPA" },
  { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/refratech" },
  { name: "TikTok", icon: "tiktok", url: "https://www.tiktok.com/@refratech_" },
] as const;

export const FOOTER = {
  address: [
    "Headquarters in Oran: Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran",
    "Annex Algiers : Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim",
  ],
  tagline: "Together towards a more sustainable industry",
  copyright: "© 2026 REFRATECH SPA. All rights reserved.",
};

/** Contact address used by the forms while no API endpoint is configured. */
export const FALLBACK_EMAIL = "commercial@refratechalgerie.com";
