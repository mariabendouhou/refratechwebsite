/* Types for carbon-engine.js (the GHG inventory engine from the implementation
   guide, kept as plain JS so it stays byte-identical to the tested kit). Only the
   parts the calculator page uses are typed. */

export type Dq = "M" | "C" | "E";

export type StudyLine = {
  id: string;
  section: string;
  scope?: 1 | 2 | 3;
  kind: "factor" | "gas" | "process" | "elec" | "manual";
  qty: string | number;
  dq?: Dq;
  evidence?: string;
  factorId?: string;
  gas?: string;
  fraction?: number;
  efStoich?: number;
  calcination?: number;
  country?: string;
  supplierEF?: number | null;
  certPct?: number;
  /** Not read by the engine: biomass CO2 (t) of a mixed fuel counted with the visitor's biomass share. */
  bioT?: number;
};

export type Study = {
  org?: { name?: string; year?: number; output?: number; outputUnit?: string; revenue?: number; currency?: string; fte?: number; previousTotal?: number | null };
  settings?: { gwpSet?: "ar5" | "ar6"; scope2Method?: "lb" | "mb"; autoWTT?: boolean };
  overrides?: Record<string, number>;
  lines: StudyLine[];
};

export type LineResult = {
  id: string; section: string; scope: 1 | 2 | 3;
  t: number; tLB?: number; tMB?: number; tBio: number; mbBasis?: string; ef?: number; gwp?: number;
  wtt: { label: string; t: number }[]; errors: string[];
};

export type Result = {
  lines: LineResult[];
  bySection: Record<string, number>;
  byScope: { 1: number; 2: number; 3: number };
  scope2: { lb: number; mb: number };
  wtt: number; biogenic: number; removals: number;
  dq: { M: number; C: number; E: number; none: number };
  errors: string[];
  total: number;
  uncertaintyPct: number;
  intensity: { perUnit_kg: number | null; perMillionRevenue_t: number | null; perFTE_t: number | null; changeOnPrevPct: number | null };
  hotspots: { section: string; t: number; pct: number }[];
};

export type Factor = { id: string; scope: number; cat: string; name: string; unit: string; kgco2e: number; gases?: Record<string, number>; region?: string; source?: string; year?: number;
  /** Biomass CO2, kg per unit, reported outside the scopes. Mixed fuels: total CO2 per unit and the default biomass share (%). */
  co2_bio?: number; ef_total?: number; bio_pct?: number;
  /** A per-tonne fuel whose per-GJ factor (with the fuel's own calorific value) fits a kiln better. */
  prefer_gj?: string };
export type Grid = { iso: string; name: string; g_per_kwh: number; basis: "lifecycle" | "generation"; td_loss_pct?: number; wtt_g_per_kwh?: number; year: number | null; source: string };
export type Library = { version: string; factors: Factor[]; grids: Grid[]; gwp: Record<"ar5" | "ar6", Record<string, number>>; blends?: Record<string, Record<string, number>> };

export type Parsed = { ok: true; value: number; empty?: boolean } | { ok: false; error: string };

declare const CarbonEngine: {
  parseNumber(input: unknown): Parsed;
  calculate(study: Study, library: Library): Result;
  /** Linear path from the base year to the target (`pct` % below the base); null when the years or % make no sense. */
  target(baseTotal: number, baseYear: number, targetYear: number, pct: number, cut: number | null): {
    end: number; perYear: number; compoundPct: number; coveragePct: number | null; path: { year: number; ceiling: number }[];
  } | null;
};
export default CarbonEngine;
