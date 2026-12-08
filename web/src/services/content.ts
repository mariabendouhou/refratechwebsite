import "server-only";
import projectsData from "@/content/data/projects.json";
import partnersData from "@/content/data/partners.json";
import solutionsData from "@/content/data/solutions.json";
import eventsData from "@/content/data/events.json";
import positionsData from "@/content/data/positions.json";
import type { EventItem, Partner, Position, ProjectSector, Solution, Wilaya } from "@/types/content";
import type { Locale } from "@/i18n/config";

/* ==========================================================================
   Content service — the only place that knows where content comes from.
   Today: JSON files imported from the static site (scripts/import-legacy-data.mjs).
   Later: swap these functions for calls to the NestJS API (services,
   industries, events…) without touching the pages or components.
   ========================================================================== */

/** The data files use document-relative paths ("assets/img/…"); routes are nested (/fr/…). */
const abs = (u: string) => (/^(https?:)?\/|^data:/.test(u) ? u : "/" + u);

export async function getProjectSectors(): Promise<ProjectSector[]> {
  return projectsData.sectors as ProjectSector[];
}

/** Project name (EN, live site) → catalogue client slug (partners). */
export async function getProjectCatalogueMap(): Promise<Record<string, string>> {
  return projectsData.catalogue as Record<string, string>;
}

export async function getPartners(): Promise<Partner[]> {
  return (partnersData.partners as unknown as Partner[]).map(p => ({
    ...p,
    logo: abs(p.logo),
    en: { ...p.en, slides: p.en.slides.map(sl => (sl.src ? { ...sl, src: abs(sl.src) } : sl)) },
    fr: { ...p.fr, slides: p.fr.slides.map(sl => (sl.src ? { ...sl, src: abs(sl.src) } : sl)) },
    ar: { ...p.ar, slides: p.ar.slides.map(sl => (sl.src ? { ...sl, src: abs(sl.src) } : sl)) },
  }));
}

export async function getPartnerLabels(locale: Locale) {
  return {
    sectors: (partnersData.sectors as Record<Locale, Record<string, string>>)[locale],
  };
}

export async function getSolutions(): Promise<Solution[]> {
  return (solutionsData as unknown as Solution[]).map(s => ({
    ...s, image: abs(s.image), items: s.items?.map(x => ({ ...x, image: abs(x.image) })),
  }));
}

export async function getEvents(): Promise<EventItem[]> {
  return eventsData as EventItem[];
}

/** Open positions, newest first. Today a local JSON file (empty = no openings);
    the Strapi CMS will replace it here: fetch the published job offers at build
    time and map them to Position. */
export async function getPositions(): Promise<Position[]> {
  return (positionsData as unknown as Position[]).toSorted((a, b) => b.published.localeCompare(a.published));
}

export async function getWilayas(): Promise<Wilaya[]> {
  return (await import("@/content/data/wilayas.json")).default as Wilaya[];
}
