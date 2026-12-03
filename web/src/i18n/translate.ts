import "server-only";
import pages from "./dictionaries/pages.json";
import data from "./dictionaries/data.json";
import forms from "./dictionaries/forms.json";
import carbon from "./dictionaries/carbon.json";
import type { Locale } from "./config";

/* ==========================================================================
   Translator — same algorithm as the static site's assets/js/i18n.js, run on
   the server. English is the source language: t("English text") returns the
   FR/AR entry of the English-keyed dictionaries (generated from the live site,
   see scripts/import-legacy-data.mjs), or the English text when none exists.
   Rules kept from i18n.js: whitespace-normalised keys, case-insensitive
   fallback, "Label:" ↔ "Label" colon rule, numeric patterns, surrounding
   whitespace preserved.
   ========================================================================== */

type Dict = Record<string, [string, string]>;
/** Which dictionaries a page loaded on the static site (later ones override). */
export type DictScope = "pages" | "data" | "forms" | "carbon";
const DICTS: Record<DictScope, Dict> = { pages: pages as unknown as Dict, data: data as unknown as Dict, forms: forms as unknown as Dict, carbon: carbon as unknown as Dict };

const COL: Record<Locale, number> = { en: -1, fr: 0, ar: 1 };
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

/* Labels with a number in them (built by JS on the static site). */
const PATTERNS: [RegExp, [string, string]][] = [
  [/^(\d+) photos?$/, ["$1 photos", "$1 صور"]],
  [/^Photo (\d+)$/, ["Photo $1", "صورة $1"]],
  [/^Slide (\d+)$/, ["Diapositive $1", "الشريحة $1"]],
];

export type T = (en: string) => string;

const cache = new Map<string, T>();

export function getTranslator(locale: Locale, scopes: DictScope[] = ["pages"]): T {
  const id = locale + ":" + scopes.join(",");
  const hit = cache.get(id);
  if (hit) return hit;

  const col = COL[locale];
  let t: T;
  if (col < 0) {
    t = en => en;
  } else {
    const dict: Dict = Object.assign({}, ...scopes.map(s => DICTS[s]));
    const lower: Dict = {};
    const known = new Set<string>();
    for (const k in dict) { lower[k.toLowerCase()] = dict[k]; known.add(norm(dict[k][col])); }

    const lookup = (en: string): string | null => {
      const k = norm(en);
      if (!k) return null;
      const h = dict[k] || lower[k.toLowerCase()];
      if (h) return h[col];
      for (const [re, tr] of PATTERNS) if (re.test(k)) return k.replace(re, tr[col]);
      if (known.has(k)) return null;
      const colon = locale === "fr" ? " :" : ":";
      if (k.endsWith(":")) {
        const base = k.slice(0, -1).trim();
        const b = dict[base] || lower[base.toLowerCase()];
        if (b) return b[col] + colon;
      } else {
        const b = dict[k + ":"] || lower[(k + ":").toLowerCase()];
        if (b) return b[col].replace(/\s*:\s*$/, "");
      }
      return null;
    };

    t = raw => {
      const tr = lookup(raw);
      if (tr == null) return raw;
      // keep surrounding whitespace so inline layout ("<strong>Oran:</strong> Sunday…") stays intact
      const lead = raw.match(/^\s*/)![0], trail = raw.match(/\s*$/)![0];
      return lead + tr + trail;
    };
  }
  cache.set(id, t);
  return t;
}
