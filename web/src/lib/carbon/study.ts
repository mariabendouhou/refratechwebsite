/* Carbon calculator form ↔ engine study (implementation guide, sections 3 and 9.4).
   Pure functions, no DOM: the form state is what the page edits and saves in
   localStorage; toStudy() turns it into the study JSON carbon-engine.js reads.
   Tested by tests/carbon/study.test.ts. */
import CarbonEngine, { type Dq, type Study, type StudyLine } from "./carbon-engine.js";

/** Form sections, in questionnaire order. */
export const SECTIONS = ["stationary", "vehicles", "refrigerants", "process", "elec", "materials", "freight", "travel", "waste", "water", "other"] as const;
export type SectionKey = (typeof SECTIONS)[number];

type SectionDef = { scope: 1 | 2 | 3; kind: StudyLine["kind"]; cats?: string[] };
/** How each section is calculated; `cats` are the factor-library categories offered in it. */
export const SECTION_DEFS: Record<SectionKey, SectionDef> = {
  stationary: { scope: 1, kind: "factor", cats: ["stationary"] },
  vehicles: { scope: 1, kind: "factor", cats: ["vehicle-fuel", "vehicle-km"] },
  refrigerants: { scope: 1, kind: "gas" },
  process: { scope: 1, kind: "process" },
  elec: { scope: 2, kind: "elec" },
  materials: { scope: 3, kind: "factor", cats: ["material"] },
  freight: { scope: 3, kind: "factor", cats: ["freight"] },
  travel: { scope: 3, kind: "factor", cats: ["travel"] },
  waste: { scope: 3, kind: "factor", cats: ["waste"] },
  water: { scope: 3, kind: "factor", cats: ["water"] },
  other: { scope: 3, kind: "manual" },
};

/** Refrigerants and F-gases offered (GWP looked up in the chosen AR set; blends from their components). */
export const GASES = ["R-410A", "R-407C", "R-404A", "R-507A", "HFC-134a", "HFC-32", "HFC-125", "HFC-143a", "SF6"] as const;

/** Carbonates and their stoichiometric factor, t CO2 per t of carbonate (IPCC 2006, Vol. 3). */
export const CARBONATES = { dolomite: 0.477, magnesite: 0.522, calcite: 0.44 } as const;
export type Carbonate = keyof typeof CARBONATES;

/** The only grid offered today: Algeria (generation basis, see the factor library note). */
export const COUNTRY = "DZA";

export type Row = {
  id: string;
  qty: string;
  dq: Dq;
  evidence: string;
  factorId?: string;      // factor sections
  gas?: string;           // refrigerants
  carbonate?: Carbonate;  // process: material, carbonate content %, calcination %
  contentPct?: string;
  calcinationPct?: string;
  supplierEF?: string;    // electricity: g CO2e/kWh, certificates %
  certPct?: string;
};

export type OrgFields = { name: string; year: string; output: string; revenue: string; fte: string; previousTotal: string };

export type Form = {
  org: OrgFields;
  gwpSet: "ar5" | "ar6";
  scope2Method: "lb" | "mb";
  rows: Record<SectionKey, Row[]>;
};

export const emptyForm = (): Form => ({
  org: { name: "", year: String(new Date().getFullYear() - 1), output: "", revenue: "", fte: "", previousTotal: "" },
  gwpSet: "ar6",
  scope2Method: "lb",
  rows: Object.fromEntries(SECTIONS.map(s => [s, []])) as unknown as Record<SectionKey, Row[]>,
});

/** A new row for a section, with that section's first choice preselected. */
export function newRow(section: SectionKey, id: string, firstFactorId?: string): Row {
  const base: Row = { id, qty: "", dq: "M", evidence: "" };
  const kind = SECTION_DEFS[section].kind;
  if (kind === "factor") return { ...base, factorId: firstFactorId };
  if (kind === "gas") return { ...base, gas: GASES[0] };
  if (kind === "process") return { ...base, dq: "C", carbonate: "dolomite", contentPct: "100", calcinationPct: "100" };
  if (kind === "elec") return { ...base, supplierEF: "", certPct: "0" };
  return { ...base, dq: "E" };
}

/** A field error: which row (or org field) and the engine's message. */
export type FieldError = { where: string; error: string };

/* Optional number: "" → undefined; otherwise strictly parsed (comma/space rules of the engine). */
function optNum(text: string, where: string, errors: FieldError[]): number | undefined {
  const p = CarbonEngine.parseNumber(text);
  if (!p.ok) { errors.push({ where, error: p.error }); return undefined; }
  return p.empty ? undefined : p.value;
}

/* Percentage 0–100 → fraction 0–1. */
function pct(text: string | undefined, where: string, errors: FieldError[], fallback: number): number {
  const v = optNum(text ?? "", where, errors);
  if (v === undefined) return fallback;
  if (v > 100) { errors.push({ where, error: "must be between 0 and 100" }); return fallback; }
  return v / 100;
}

/** Form → engine study. Rows with an empty quantity, or with a bad percentage or
    supplier factor, are left out; those errors are returned (by row id, or
    "org.<field>"). Quantity errors come from the engine. */
export function toStudy(form: Form): { study: Study; errors: FieldError[] } {
  const errors: FieldError[] = [];
  const o = form.org;
  const study: Study = {
    org: {
      name: o.name.trim(),
      year: optNum(o.year, "org.year", errors),
      output: optNum(o.output, "org.output", errors),
      outputUnit: "t product",
      revenue: optNum(o.revenue, "org.revenue", errors),
      currency: "DZD",
      fte: optNum(o.fte, "org.fte", errors),
      previousTotal: optNum(o.previousTotal, "org.previousTotal", errors) ?? null,
    },
    settings: { gwpSet: form.gwpSet, scope2Method: form.scope2Method, autoWTT: true },
    lines: [],
  };

  for (const section of SECTIONS) {
    const def = SECTION_DEFS[section];
    for (const r of form.rows[section] ?? []) {
      if (r.qty.trim() === "") continue;
      const before = errors.length;
      const line: StudyLine = { id: r.id, section, scope: def.scope, kind: def.kind, qty: r.qty, dq: r.dq, evidence: r.evidence };
      if (def.kind === "factor") line.factorId = r.factorId;
      else if (def.kind === "gas") line.gas = r.gas;
      else if (def.kind === "process") {
        line.efStoich = CARBONATES[r.carbonate ?? "dolomite"];
        line.fraction = pct(r.contentPct, r.id, errors, 1);
        line.calcination = pct(r.calcinationPct, r.id, errors, 1);
      } else if (def.kind === "elec") {
        line.country = COUNTRY;
        line.supplierEF = optNum(r.supplierEF ?? "", r.id, errors) ?? null;
        line.certPct = pct(r.certPct, r.id, errors, 0) * 100;
      }
      if (errors.length === before) study.lines.push(line);  // a line with a bad field is not counted
    }
  }
  return { study, errors };
}

/** Reads a saved or imported form; anything that is not a form gives null. */
export function parseForm(json: unknown): Form | null {
  if (!json || typeof json !== "object") return null;
  const f = json as Partial<Form>;
  if (!f.org || !f.rows || typeof f.rows !== "object") return null;
  const base = emptyForm();
  return {
    org: { ...base.org, ...f.org },
    gwpSet: f.gwpSet === "ar5" ? "ar5" : "ar6",
    scope2Method: f.scope2Method === "mb" ? "mb" : "lb",
    rows: Object.fromEntries(SECTIONS.map(s => [s, Array.isArray(f.rows![s]) ? f.rows![s] : []])) as unknown as Record<SectionKey, Row[]>,
  };
}
