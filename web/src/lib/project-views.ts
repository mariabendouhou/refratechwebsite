import "server-only";
import type { Locale } from "@/i18n/config";
import type { T } from "@/i18n/translate";
import { MEDIA } from "@/content/site";
import type { Partner, Project, ProjectSector } from "@/types/content";
import type { GallerySlide, SectorView } from "@/components/projects/ProjectsBrowser";
import type { PartnerChip, PartnerView } from "@/components/home/PartnersStrip";

/* Server-side view models: every string is localized here (same rules as the
   static site's projects.js + i18n.js), so client components get final text. */

/** Localized project title (nameFr / nameEn when present). */

/* "media/projects/x.webp" -> "media/projects/thumbs/x.webp" (raster logos only, SVGs unchanged) */
const logoThumb = (path: string) => /\.(webp|png|jpe?g)$/i.test(path) ? path.replace(/([^/]+)\.\w+$/, "thumbs/$1.webp") : path;

export const displayName = (p: Project, locale: Locale) =>
  (locale === "fr" && p.nameFr) ? p.nameFr : (locale === "en" && p.nameEn) ? p.nameEn : p.name;

/** Client-supplied description in the page language, else the standard one (dictionary-translated). */
export const localizedDesc = (p: Project, locale: Locale, t: T) =>
  (locale === "ar" && p.descAr) ? p.descAr
    : (locale === "fr" && p.descFr) ? p.descFr
    : (locale === "en" && p.descEn) ? p.descEn : t(p.desc);

const KIND_LABELS: Record<Locale, Record<string, string>> = {
  en: { supply: "Supply", refractory: "Refractory works", maintenance: "Maintenance" },
  fr: { supply: "Fourniture", refractory: "Travaux réfractaires", maintenance: "Maintenance" },
  ar: { supply: "توريد", refractory: "أعمال حرارية", maintenance: "صيانة" },
};

/** First bullet of the description: one-line summary shown on the card. */
const summaryOf = (desc: string) => {
  const lines = desc.split("\n").map(l => l.trim()).filter(l => l.startsWith("•")).map(l => l.slice(1).trim());
  /* skip lead-in lines ("…suivants", "Supply", "Provision of personnel") that say nothing on their own */
  const generic = /(:|suivants?\.?|following refractory lining works|التالية)$|^(fourniture|supply|توريد|mise à disposition|provision of personnel|توفير العمال)$/i;
  return lines.find(l => !generic.test(l)) ?? lines[0] ?? "";
};

export function buildSectorViews(sectors: ProjectSector[], partners: Partner[], catalogue: Record<string, string>, locale: Locale, t: T): SectorView[] {
  return sectors.map(s => ({
    id: s.id,
    title: t(s.title),
    icon: MEDIA + s.icon,
    projects: s.projects.map(p => {
      const key = p.ref ?? p.name;
      const partner = catalogue[key] ? partners.find(x => x.slug === catalogue[key]) : undefined;
      const x = partner && (partner[locale] || partner.en);
      /* catalogue photos (site picture, certificate pages) lead the viewer in the
         same order as the Home window, then the logo and the project photos */
      let gallery: GallerySlide[] = [
        { url: MEDIA + p.logo, type: "logo", alt: t(p.name), caption: "" },
        ...p.images.map(u => ({ url: MEDIA + u, type: "photo" as const, alt: t(p.name), caption: "" })),
      ];
      const lead: GallerySlide[] = [];
      (x?.slides || []).forEach(sl => {
        if (sl.kind !== "empty" && sl.src && !gallery.some(g => g.url === sl.src)) {
          lead.push({ url: sl.src, type: sl.kind === "certificate" || sl.kind === "page" ? "certificate" : "photo", alt: t(sl.alt || p.name), caption: t(sl.caption || "") });
        }
      });
      gallery = [...lead, ...gallery];
      const hasOverview = !!x && (x.fields.length > 0 || !!x.plain);
      const desc = localizedDesc(p, locale, t);
      return {
        name: t(displayName(p, locale)),
        year: p.year ?? "",
        kind: (p.kinds ?? []).map(k => KIND_LABELS[locale][k] ?? k).join(" · "),
        summary: summaryOf(desc),
        /* card logo: 480px thumbnail (tools/make_logo_thumbs.py), the full files are up to
           1600px and 74 of them decode to ~300 MB, which phones left blank. */
        logo: MEDIA + logoThumb(p.logo),
        logoFull: MEDIA + p.logo,
        photos: p.images.length,
        photosLabel: t(`${p.images.length} photos`),
        desc,
        gallery,
        overview: hasOverview ? { eyebrow: x!.eyebrow || "", fields: x!.fields, plain: x!.plain } : null,
      };
    }),
  }));
}

/* ---------- Home partner strip: logos only (reference display, no details window) ---------- */
const PARTNER_ORDER = ["all", "cement", "oil", "gypsum", "steel", "others"];

export function buildPartnerViews(partners: Partner[], sectorLabels: Record<string, string>, locale: Locale) {
  const views: PartnerView[] = partners.map(c => {
    const x = c[locale] || c.en;
    return { slug: c.slug, sector: c.sector, company: c.company, logo: c.logo, variant: x.variant, label: c.company + (x.variant ? " · " + x.variant : "") };
  });
  const count = (s: string) => s === "all" ? partners.length : partners.filter(c => c.sector === s).length;
  const chips: PartnerChip[] = PARTNER_ORDER.filter(count).map(s => ({ id: s, label: sectorLabels[s] || s, count: count(s) }));
  return { views, chips };
}
