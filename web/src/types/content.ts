/* Content types (shape of the static site's data files; ready to map to a future API). */
import type { Locale } from "@/i18n/config";

/** One card = one intervention for one client (several cards per client, never grouped). */
export type Project = {
  name: string;
  /** Year of the intervention ("" / absent when the source gives none). */
  year?: string;
  /** Kinds of work in this intervention, in source order. */
  kinds?: ("supply" | "refractory" | "maintenance")[];
  /** Former client-card name, used to find the catalogue overview (projects.json "catalogue"). */
  ref?: string;
  nameFr?: string;
  nameEn?: string;
  logo: string;
  images: string[];
  desc: string;
  descAr?: string;
  descFr?: string;
  descEn?: string;
};
export type ProjectSector = { id: string; title: string; icon: string; projects: Project[] };

export type PartnerField = { label: string; value: string; lang?: string; dir?: string };
export type PartnerSlide =
  | { kind: "empty"; text: string; src?: undefined; alt?: undefined; caption?: undefined }
  | { kind: "site" | "certificate" | "page" | string; src: string; alt: string; caption: string; text?: undefined };
export type PartnerLocalized = {
  variant: string; title: string; sub: string; eyebrow: string;
  fields: PartnerField[]; plain: string; slides: PartnerSlide[];
};
export type Partner = { slug: string; company: string; logo: string; sector: string } & Record<Locale, PartnerLocalized>;

export type SolutionPoint = { icon: string; title: string; text: string };
/** A solution grouped under another one (e.g. the three "Installation" works). */
export type SolutionItem = { name: string; icon: string; image: string; dialog: string } & Record<Locale, { lead: string }>;
export type Solution = {
  n: string; name: string; icon: string; image: string; dialog: string;
  items?: SolutionItem[];
} & Record<Locale, { lead: string; points: SolutionPoint[] }>;

export type EventItem = { title: string; date: string; location: string; image: string; images: string[]; desc: string };

/** An open position (Strapi later, see services/content.ts). jobField = a value of the CV form's "Job / Function" select. */
export type Position = {
  slug: string; jobField: string; contract: "permanent" | "fixed-term" | "internship"; published: string;
} & Record<Locale, { title: string; location: string; summary: string }>;

export type Wilaya = { code: string; fr: string; ar: string; c: [string, string][] };
