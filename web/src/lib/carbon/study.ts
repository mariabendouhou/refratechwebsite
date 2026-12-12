/* Carbon calculator form ↔ engine study (implementation guide, sections 3 and 9.4).
   Pure functions, no DOM: the form state is what the page edits and saves in
   localStorage; toStudy() turns it into the study JSON carbon-engine.js reads.
   Tested by tests/carbon/study.test.ts. */
import CarbonEngine, { type Dq, type Factor, type Library, type Result, type Study, type StudyLine } from "./carbon-engine.js";

/** Form sections, in questionnaire order. */
export const SECTIONS = ["stationary", "vehicles", "refrigerants", "process", "binders", "elec", "heat", "materials", "supplier", "packaging", "freight", "travel", "commuting", "waste", "water", "other"] as const;
export type SectionKey = (typeof SECTIONS)[number];

type SectionDef = { scope: 1 | 2 | 3; kind: StudyLine["kind"]; cats?: string[] };
/** How each section is calculated; `cats` are the factor-library categories offered in it. */
export const SECTION_DEFS: Record<SectionKey, SectionDef> = {
  stationary: { scope: 1, kind: "factor", cats: ["stationary"] },
  vehicles: { scope: 1, kind: "factor", cats: ["vehicle-fuel", "vehicle-km"] },
  refrigerants: { scope: 1, kind: "gas" },
  process: { scope: 1, kind: "process" },
  binders: { scope: 1, kind: "process" },
  elec: { scope: 2, kind: "elec" },
  heat: { scope: 2, kind: "factor", cats: ["heat"] },
  materials: { scope: 3, kind: "factor", cats: ["material"] },
  supplier: { scope: 3, kind: "manual" },
  packaging: { scope: 3, kind: "factor", cats: ["packaging"] },
  freight: { scope: 3, kind: "factor", cats: ["freight"] },
  travel: { scope: 3, kind: "factor", cats: ["travel"] },
  commuting: { scope: 3, kind: "factor", cats: ["commuting"] },
  waste: { scope: 3, kind: "factor", cats: ["waste"] },
  water: { scope: 3, kind: "factor", cats: ["water"] },
  other: { scope: 3, kind: "manual" },
};

/** Refrigerants and F-gases offered (GWP looked up in the chosen AR set; blends from their components). */
export const GASES = ["R-410A", "R-407C", "R-404A", "R-507A", "HFC-134a", "HFC-32", "HFC-125", "HFC-143a", "SF6"] as const;

/** Carbonates and their stoichiometric factor, t CO2 per t of carbonate (IPCC 2006, Vol. 3). */
export const CARBONATES = { dolomite: 0.477, magnesite: 0.522, calcite: 0.44 } as const;
export type Carbonate = keyof typeof CARBONATES;
/** A process line: a carbonate fed to the kiln (input method), or the clinker made (output method). */
export type ProcessMaterial = Carbonate | "clinker";
/** Clinker output method (IPCC 2006 Vol. 3 eq. 2.4, GCCA protocol): t CO2 per t of CaO and of MgO in the
    clinker, from the molar masses CO2 44.010, CaO 56.078, MgO 40.304. */
export const CO2_PER_CAO = 44.01 / 56.078;
export const CO2_PER_MGO = 44.01 / 40.304;
/** The unit of the per-GJ fuel factors; a net calorific value (GJ per tonne) turns tonnes into GJ. */
export const GJ_UNIT = "GJ (Net CV)";

/** t CO2 per t of carbon burned: molar masses CO2 / C = 44 / 12. */
export const CO2_PER_C = 44 / 12;

/** Working days a year used when a commuting line leaves the field empty. */
export const COMMUTE_DAYS = "220";

/** The grid in the library: Algeria (generation basis, see the factor library note). */
export const COUNTRY = "DZA";
/** Grid code used when the visitor enters their own country's factor (g CO2e/kWh). */
export const CUSTOM_GRID = "USER";

/** Process sections that only make sense for plants firing minerals (kilns, refractories, cement, lime, glass, ceramics). */
export const PROCESS_SECTIONS: readonly SectionKey[] = ["process", "binders"];

/** What "output" is counted in, for the intensity per unit. */
export const OUTPUT_UNITS = ["tonnes", "units", "m2", "nights", "km", "tkm", "meals"] as const;
export type OutputUnit = (typeof OUTPUT_UNITS)[number];
export const CURRENCIES = ["DZD", "EUR", "USD", "MAD", "TND", "GBP", "SAR", "AED", "XOF"] as const;

/** Names of the supplier-factor lines a template adds (translated by the page). */
export const TEMPLATE_LABELS = ["tplRawMaterials", "tplGoodsResale", "tplServices", "tplOutsourced"] as const;
export type TemplateLabel = (typeof TEMPLATE_LABELS)[number];
type TemplateLine = readonly [SectionKey, string?, TemplateLabel?];

/** Business sectors: the output unit they usually report, the lines a one-click
    template adds (the usually significant sources of that sector, by scope), and the
    Scope 3 categories that usually matter but cannot be counted with the library's
    factors: those are marked "relevant, not estimated yet" in the screening.
    Sources: GHG Protocol Scope 3 Standard and Technical Guidance (category relevance),
    ADEME Bilan Carbone sector guides. */
export const SECTORS = {
  manufacturing: { unit: "tonnes", process: false, screen: [2, 9, 11, 12], lines: [
    ["stationary", "fuel.natural-gas.m3-dza"], ["vehicles", "vehicle.diesel-blend.litres"], ["refrigerants"], ["elec"],
    ["materials", "material.steel"], ["supplier", undefined, "tplRawMaterials"], ["packaging", "packaging.board"],
    ["freight", "freight.hgv-average"], ["travel", "travel.flight-medium-rf"], ["commuting", "commute.car-average"], ["waste", "waste.mixed-landfill"]] },
  heavy: { unit: "tonnes", process: true, screen: [2, 9, 12], lines: [
    ["stationary", "fuel.natural-gas.m3-dza"], ["process"], ["binders"], ["vehicles", "vehicle.diesel-blend.litres"], ["refrigerants"], ["elec"],
    ["supplier", undefined, "tplRawMaterials"], ["packaging", "packaging.wood"], ["freight", "freight.hgv-average"],
    ["commuting", "commute.car-average"], ["waste", "waste.mixed-landfill"]] },
  food: { unit: "tonnes", process: false, screen: [2, 9, 12], lines: [
    ["stationary", "fuel.natural-gas.m3-dza"], ["vehicles", "vehicle.diesel-blend.litres"], ["refrigerants"], ["elec"],
    ["materials", "material.food-drink"], ["packaging", "packaging.plastic-film"], ["freight", "freight.hgv-average"],
    ["commuting", "commute.car-average"], ["waste", "waste.food-landfill"], ["water", "water.supply"], ["water", "water.treatment"]] },
  transport: { unit: "tkm", process: false, screen: [1, 2], lines: [
    ["vehicles", "vehicle.diesel-blend.litres"], ["refrigerants"], ["stationary", "fuel.gas-oil.litres"], ["elec"],
    ["freight", "freight.hgv-average"], ["supplier", undefined, "tplOutsourced"], ["commuting", "commute.car-average"], ["waste", "waste.mixed-landfill"]] },
  offices: { unit: "m2", process: false, screen: [1, 2], lines: [
    ["stationary", "fuel.natural-gas.m3-dza"], ["vehicles", "vehicle.car-diesel.km"], ["refrigerants"], ["elec"],
    ["materials", "material.it-equipment"], ["supplier", undefined, "tplServices"], ["travel", "travel.flight-medium-rf"], ["travel", "travel.hotel-france"],
    ["commuting", "commute.car-average"], ["waste", "waste.mixed-landfill"]] },
  hospitality: { unit: "nights", process: false, screen: [1, 2], lines: [
    ["stationary", "fuel.natural-gas.m3-dza"], ["stationary", "fuel.propane.litres"], ["vehicles", "vehicle.diesel-blend.litres"], ["refrigerants"], ["elec"],
    ["materials", "material.food-drink"], ["supplier", undefined, "tplServices"], ["commuting", "commute.car-average"],
    ["waste", "waste.food-landfill"], ["water", "water.supply"], ["water", "water.treatment"]] },
  construction: { unit: "m2", process: false, screen: [2, 11, 12], lines: [
    ["vehicles", "vehicle.diesel-blend.litres"], ["stationary", "fuel.gas-oil.litres"], ["refrigerants"], ["elec"],
    ["materials", "material.concrete"], ["materials", "material.steel"], ["materials", "material.aggregates"], ["materials", "material.bricks"],
    ["freight", "freight.hgv-average"], ["commuting", "commute.car-average"], ["waste", "waste.inert-landfill"]] },
  retail: { unit: "m2", process: false, screen: [2, 11, 12], lines: [
    ["stationary", "fuel.natural-gas.m3-dza"], ["vehicles", "vehicle.van-diesel.km"], ["refrigerants"], ["elec"],
    ["supplier", undefined, "tplGoodsResale"], ["packaging", "packaging.board"], ["freight", "freight.hgv-average"],
    ["commuting", "commute.car-average"], ["waste", "waste.mixed-landfill"]] },
} as const satisfies Record<string, { unit: OutputUnit; process: boolean; screen: readonly number[]; lines: readonly TemplateLine[] }>;
export type SectorKey = keyof typeof SECTORS;

export type Row = {
  id: string;
  qty: string;
  dq: Dq;
  evidence: string;
  factorId?: string;      // factor sections
  gas?: string;           // refrigerants
  carbonate?: ProcessMaterial;  // process: material, carbonate content %, calcination %;
  contentPct?: string;          //   clinker: tonnes of clinker, CaO % (contentPct), MgO % from carbonates,
  calcinationPct?: string;      //   dust (CKD) leaving the kiln system, % of clinker, counted as calcined
  mgoPct?: string;
  ckdPct?: string;
  ncv?: string;           // per-GJ fuels: net calorific value, GJ per tonne (then qty is in tonnes)
  bioPct?: string;        // mixed fuels (RDF, tyres…): biomass share of the CO2, % (from the fuel's analysis)
  supplierEF?: string;    // electricity: g CO2e/kWh, certificates %
  certPct?: string;
  kmOneWay?: string;      // commuting: qty = employees, one-way km, working days
  days?: string;
  label?: string;         // supplier factor: what was bought, its unit and kg CO2e per unit
  unitText?: string;
  efKg?: string;
  cat?: string;           // Scope 3 category 1–15: freight (4 or 9) and other lines ("" = not chosen)
  travellers?: string;    // business travel: qty = distance per trip (or nights for hotels);
  trips?: string;         //   × 2 for a return trip × trips × travellers (passenger-km modes only),
  roundTrip?: boolean;    //   or nights × rooms for hotels. Rows saved before these fields: qty as entered.
  rooms?: string;
  ownEF?: string;         // library sections: the visitor's own factor, kg CO2e per unit of the chosen factor
  ownSource?: string;     //   (supplier, EPD, ADEME, a national factor), and where it comes from
};

/** A product made on site, for the per-product (CBAM) intensities: tonnes made in the
    year and, optionally, its share of the site's energy and process emissions (%). */
export type Product = {
  id: string; name: string; tonnes: string; sharePct: string;
  precT?: string;     // CBAM precursors bought and used for it (clinker, pig iron, ferro-alloys…), tonnes,
  precSee?: string;   //   and their embedded emissions, t CO2e per tonne (supplier's figure or EU default)
};

export type OrgFields = {
  name: string; year: string; output: string; revenue: string; fte: string; previousTotal: string; baseYear: string; baseTotal: string;
  targetYear: string; targetPct: string;   // reduction target: year, and % below the base year
};

/** Organisational boundary (GHG Protocol chapter 3, ISO 14064-1 clause 5.1). */
export const CONSOLIDATION = ["operational", "financial", "equity"] as const;
export type Consolidation = (typeof CONSOLIDATION)[number];

/** The 15 Scope 3 categories of the GHG Protocol Scope 3 Standard. */
export const GHG_CATS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;
/** ISO 14064-1:2018 indirect category of each Scope 3 category (3 transport, 4 products used, 5 use of products sold, 6 other). */
export const ISO_OF_GHG: Record<number, 3 | 4 | 5 | 6> = { 1: 4, 2: 4, 3: 4, 4: 3, 5: 4, 6: 3, 7: 3, 8: 4, 9: 3, 10: 5, 11: 5, 12: 5, 13: 5, 14: 6, 15: 6 };
/** Screening answer for a category with nothing counted: not relevant (with a reason) or relevant but not estimated yet. */
export type Screen = { status: "" | "na" | "todo"; reason: string };

export type Form = {
  org: OrgFields;
  sector: SectorKey | "";
  outputUnit: OutputUnit;
  currency: string;
  showProcess: boolean;   // carbonate and binder sections
  consolidation: Consolidation;
  equityPct: string;      // equity share approach: the share applied to every line
  screening: Record<string, Screen>;   // by Scope 3 category "1"–"15"
  gridEF: string;         // "" = Algerian grid; otherwise the visitor's own grid factor, g CO2e/kWh
  gwpSet: "ar5" | "ar6";
  scope2Method: "lb" | "mb";
  /** What the previous-year and base-year totals cover: the same scopes as this footprint, or Scopes 1 and 2 only (as in most SECR / Bilan GES reports). */
  refScope: "all" | "s12";
  rows: Record<SectionKey, Row[]>;
  products: Product[];
  planPct: Record<string, string>;   // reduction plan: the visitor's own expected saving, % by section ("" = usual value)
};

export const emptyForm = (): Form => ({
  org: { name: "", year: String(new Date().getFullYear() - 1), output: "", revenue: "", fte: "", previousTotal: "", baseYear: "", baseTotal: "", targetYear: "", targetPct: "" },
  sector: "",
  outputUnit: "tonnes",
  currency: "DZD",
  showProcess: false,
  consolidation: "operational",
  equityPct: "",
  screening: {},
  gridEF: "",
  gwpSet: "ar6",
  scope2Method: "lb",
  refScope: "all",
  rows: Object.fromEntries(SECTIONS.map(s => [s, []])) as unknown as Record<SectionKey, Row[]>,
  products: [],
  planPct: {},
});

/** Chooses a sector: sets its usual output unit, shows the process sections for
    heavy industry, adds the template's lines that are not there yet (a line is
    there when its section already has a row with that factor or that name, or any
    row for sections without factors), and marks the sector's usually significant
    Scope 3 categories in the screening. Nothing already entered is changed or removed. */
export function applySector(form: Form, sector: SectorKey, makeId: () => string, labelText: (k: TemplateLabel) => string = k => k): Form {
  const def = SECTORS[sector];
  const rows = { ...form.rows };
  for (const [section, factorId, labelKey] of def.lines as readonly TemplateLine[]) {
    const label = labelKey && labelText(labelKey);
    const has = label ? rows[section].some(r => r.label === label)
      : factorId ? rows[section].some(r => r.factorId === factorId) : rows[section].length > 0;
    if (!has) rows[section] = [...rows[section], { ...newRow(section, makeId(), factorId), ...(label ? { label } : {}) }];
  }
  // categories that usually matter in this sector: "relevant, not estimated yet", unless already answered
  const screening = { ...form.screening };
  for (const n of def.screen) if (!screening[n]?.status) screening[n] = { status: "todo", reason: "" };
  return { ...form, sector, outputUnit: def.unit, showProcess: form.showProcess || def.process, rows, screening };
}

/** A new row for a section, with that section's first choice preselected. */
export function newRow(section: SectionKey, id: string, firstFactorId?: string): Row {
  const base: Row = { id, qty: "", dq: "M", evidence: "" };
  const kind = SECTION_DEFS[section].kind;
  if (section === "commuting") return { ...base, dq: "E", factorId: firstFactorId, kmOneWay: "", days: COMMUTE_DAYS };
  if (section === "freight") return { ...base, factorId: firstFactorId, cat: "4" };
  if (section === "travel") return { ...base, factorId: firstFactorId, travellers: "1", trips: "1", roundTrip: true, rooms: "1" };
  if (kind === "factor") return { ...base, factorId: firstFactorId };
  if (kind === "gas") return { ...base, gas: GASES[0] };
  if (section === "binders") return { ...base, dq: "C", contentPct: "", calcinationPct: "100" };
  if (kind === "process") return { ...base, dq: "C", carbonate: "dolomite", contentPct: "100", calcinationPct: "100" };
  if (kind === "elec") return { ...base, supplierEF: "", certPct: "0" };
  if (section === "supplier") return { ...base, dq: "C", label: "", unitText: "", efKg: "" };
  if (section === "other") return { ...base, dq: "E", cat: "" };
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

/** Business travel line → quantity in the factor's unit. Transport: distance per trip,
    × 2 for a return trip, × number of trips, × travellers for modes counted per
    passenger (planes, trains, buses, taxis, ferries); a car or motorbike counts per
    vehicle-km, whoever is in it. Hotels: nights × rooms. Empty multipliers count as 1.
    Returns null when a field is not a number (the errors go to `errors`). */
export function travelQty(r: Row, unit: string | undefined, errors: FieldError[] = []): number | null {
  const before = errors.length;
  const q = optNum(r.qty, r.id, errors) ?? 0;
  const times = (v: string | undefined) => optNum(v ?? "", r.id, errors) ?? 1;
  const qty = unit === "room.night" ? q * times(r.rooms)
    : q * (r.roundTrip ? 2 : 1) * times(r.trips) * (unit === "passenger.km" ? times(r.travellers) : 1);
  return errors.length === before ? qty : null;
}

/** Form → engine study. Rows with an empty quantity, or with a bad percentage or
    supplier factor, are left out; those errors are returned (by row id, or
    "org.<field>"). Quantity errors come from the engine. Business travel needs the
    library (the unit of the chosen factor) to apply its multipliers. */
export function toStudy(form: Form, library?: Library): { study: Study; errors: FieldError[] } {
  const unitOf = new Map(library?.factors.map(f => [f.id, f.unit]));
  const factorOf = new Map(library?.factors.map(f => [f.id, f]));
  const errors: FieldError[] = [];
  const o = form.org;
  const study: Study = {
    org: {
      name: o.name.trim(),
      year: optNum(o.year, "org.year", errors),
      output: optNum(o.output, "org.output", errors),
      outputUnit: form.outputUnit,
      revenue: optNum(o.revenue, "org.revenue", errors),
      currency: form.currency,
      fte: optNum(o.fte, "org.fte", errors),
      previousTotal: optNum(o.previousTotal, "org.previousTotal", errors) ?? null,
    },
    settings: { gwpSet: form.gwpSet, scope2Method: form.scope2Method, autoWTT: true },
    lines: [],
  };
  optNum(o.baseYear, "org.baseYear", errors);
  optNum(o.baseTotal, "org.baseTotal", errors);
  // reduction target: a % from 0 to 100, a year after the base year (or the reporting year when there is no base year)
  const targetPct = optNum(o.targetPct, "org.targetPct", errors);
  if (targetPct !== undefined && targetPct > 100) errors.push({ where: "org.targetPct", error: "must be between 0 and 100" });
  const targetYear = optNum(o.targetYear, "org.targetYear", errors);
  const from = optNum(o.baseYear, "", []) ?? optNum(o.year, "", []);
  if (targetYear !== undefined && from !== undefined && targetYear <= from) errors.push({ where: "org.targetYear", error: "must be after the base year" });
  // equity share approach: every line counts for the company's share only
  const share = form.consolidation === "equity" ? pct(form.equityPct, "equityPct", errors, 1) : 1;

  for (const section of SECTIONS) {
    const def = SECTION_DEFS[section];
    if (PROCESS_SECTIONS.includes(section) && !form.showProcess) continue;   // hidden sections are not counted
    for (const r of form.rows[section] ?? []) {
      if (r.qty.trim() === "") continue;
      const before = errors.length;
      const line: StudyLine = { id: r.id, section, scope: def.scope, kind: def.kind, qty: r.qty, dq: r.dq, evidence: r.evidence };
      if (def.kind === "factor") line.factorId = r.factorId;
      if (section === "commuting") {
        // employees × one-way km × 2 (there and back) × working days = km travelled
        const staff = optNum(r.qty, r.id, errors), km = optNum(r.kmOneWay ?? "", r.id, errors);
        const days = optNum(r.days ?? "", r.id, errors) ?? Number(COMMUTE_DAYS);
        if (errors.length === before && (km === undefined || staff === undefined)) continue;  // not filled in yet
        line.qty = (staff ?? 0) * (km ?? 0) * 2 * days;
      } else if (section === "travel" && library) {
        line.qty = travelQty(r, unitOf.get(r.factorId ?? ""), errors) ?? 0;
      } else if (section === "supplier") {
        // quantity × the supplier's own factor (kg CO2e per unit) → tonnes CO2e
        const q = optNum(r.qty, r.id, errors), ef = optNum(r.efKg ?? "", r.id, errors);
        if (errors.length === before && ef === undefined) continue;   // factor not filled in yet
        line.qty = (q ?? 0) * (ef ?? 0) / 1000;
      } else if (section === "binders") {
        // tonnes of binder × carbon content × 44/12 × share of that carbon burned off
        line.efStoich = CO2_PER_C;
        line.fraction = pct(r.contentPct, r.id, errors, 1);
        line.calcination = pct(r.calcinationPct, r.id, errors, 1);
      } else if (def.kind === "gas") line.gas = r.gas;
      else if (def.kind === "process" && r.carbonate === "clinker") {
        // tonnes of clinker × (CaO × 44/56 + MgO × 44/40) × (1 + kiln dust leaving the system)
        line.efStoich = pct(r.contentPct, r.id, errors, 0) * CO2_PER_CAO + pct(r.mgoPct, r.id, errors, 0) * CO2_PER_MGO;
        line.fraction = 1;
        line.calcination = 1 + pct(r.ckdPct, r.id, errors, 0);
      } else if (def.kind === "process") {
        line.efStoich = CARBONATES[(r.carbonate ?? "dolomite") as Carbonate];   // clinker is handled above
        line.fraction = pct(r.contentPct, r.id, errors, 1);
        line.calcination = pct(r.calcinationPct, r.id, errors, 1);
      } else if (def.kind === "elec") {
        line.country = form.gridEF.trim() ? CUSTOM_GRID : COUNTRY;
        line.supplierEF = optNum(r.supplierEF ?? "", r.id, errors) ?? null;
        line.certPct = pct(r.certPct, r.id, errors, 0) * 100;
      }
      // per-GJ fuels: tonnes × net calorific value (GJ/t) when one is entered
      const factor: Factor | undefined = factorOf.get(r.factorId ?? "");
      if (def.kind === "factor" && factor?.unit === GJ_UNIT && (r.ncv ?? "").trim() !== "") {
        const ncv = optNum(r.ncv!, r.id, errors), q = CarbonEngine.parseNumber(line.qty);
        if (q.ok && ncv !== undefined) line.qty = (q.empty ? 0 : q.value) * ncv;
      }
      // mixed fuels (RDF, tyres…): the biomass share from the fuel's analysis in place of the default;
      // the fossil part is counted, the biomass part reported outside the scopes
      if (def.kind === "factor" && factor?.ef_total !== undefined && !ownFactor(r) && (r.bioPct ?? "").trim() !== "" && errors.length === before) {
        const bio = pct(r.bioPct, r.id, errors, 0), q = CarbonEngine.parseNumber(line.qty);
        if (q.ok && errors.length === before) {
          const gj = q.empty ? 0 : q.value;
          line.kind = "manual";
          line.qty = gj * factor.ef_total * (1 - bio) / 1000;
          line.bioT = gj * factor.ef_total * bio / 1000;
          delete line.factorId;
        }
      }
      // the visitor's own factor in place of the library's: quantity in the factor's unit × kg CO2e per unit
      if (def.kind === "factor" && ownFactor(r) && errors.length === before) {
        const ef = optNum(r.ownEF!, r.id, errors), q = CarbonEngine.parseNumber(line.qty);
        if (q.ok && ef !== undefined) {
          line.kind = "manual";
          line.qty = (q.empty ? 0 : q.value) * ef / 1000;
          delete line.factorId;
        }   // a bad quantity stays for the engine to report
      }
      if (errors.length === before) {                        // a line with a bad field is not counted
        if (share !== 1) {
          const q = CarbonEngine.parseNumber(line.qty);
          if (q.ok && !q.empty) line.qty = q.value * share;    // a bad quantity is left for the engine to report
          if (line.bioT) line.bioT *= share;
        }
        study.lines.push(line);
      }
    }
  }
  return { study, errors };
}

/** The library with the visitor's own grid added when they entered one. It counts
    as a life-cycle factor, so no Algerian losses or upstream are added on top. */
export function libraryFor(form: Form, library: Library, errors: FieldError[] = []): Library {
  const ef = optNum(form.gridEF, "gridEF", errors);
  if (ef === undefined) return library;
  return { ...library, grids: [...library.grids, { iso: CUSTOM_GRID, name: "", g_per_kwh: ef, basis: "lifecycle", year: null, source: "user" }] };
}

/** Form → result: toStudy, the visitor's grid, and the engine. Heat and steam
    bought is Scope 2 too, with one factor for both methods, so it is added to the
    location-based and market-based totals. */
/** This year's total on the scopes the past-year totals cover (Form.refScope): Scopes 1 and 2
    (Scope 2 by the chosen method), or everything counted. */
export function comparedTotal(form: Form, result: Result): number {
  return form.refScope === "s12" ? result.byScope[1] + (form.scope2Method === "mb" ? result.scope2.mb : result.scope2.lb) : result.total;
}

/** The part of the reduction plan's saving that falls within those scopes. */
export function comparedSaving(form: Form, steps: { section: SectionKey; saved: number }[]): number {
  return steps.filter(s => form.refScope !== "s12" || SECTION_DEFS[s.section].scope !== 3).reduce((a, s) => a + s.saved, 0);
}

export function calculateForm(form: Form, library: Library): {
  result: Result; errors: FieldError[]; categories: Categories; baseChangePct: number | null;
} {
  const { study, errors } = toStudy(form, library);
  const raw = CarbonEngine.calculate(study, libraryFor(form, library, errors));
  const heat = raw.bySection.heat ?? 0;
  // biomass CO2 of mixed fuels counted with the visitor's biomass share (the engine only sees their fossil part)
  const bioT = study.lines.reduce((a, l) => a + (l.bioT ?? 0), 0);
  const result = { ...raw, biogenic: raw.biogenic + bioT, scope2: { lb: raw.scope2.lb + heat, mb: raw.scope2.mb + heat } };
  // changes on past years: on the same scopes as the totals entered for them
  const now = comparedTotal(form, result);
  const prev = CarbonEngine.parseNumber(form.org.previousTotal);
  if (form.refScope === "s12") result.intensity = { ...result.intensity,
    changeOnPrevPct: prev.ok && !prev.empty && prev.value > 0 ? (now - prev.value) / prev.value * 100 : null };
  const base = CarbonEngine.parseNumber(form.org.baseTotal);
  const baseChangePct = base.ok && !base.empty && base.value > 0 ? (now - base.value) / base.value * 100 : null;
  return { result, errors, categories: categoryTotals(form, result, library), baseChangePct };
}

/** Totals by Scope 3 category (0 = an "other" line with no category chosen) and by ISO 14064-1 category. */
export type Categories = { ghg: Record<number, number>; iso: Record<1 | 2 | 3 | 4 | 5 | 6, number> };

/** Splits a result by GHG Protocol Scope 3 category and ISO 14064-1 category.
    A line's category: the one chosen on the line (freight, other), 1 for supplier
    factors, else its library factor's. Automatic upstream lines are category 3. */
export function categoryTotals(form: Form, result: Result, library: Library): Categories {
  const ghg: Record<number, number> = {};
  const iso = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const add = (cat: number, t: number) => {
    ghg[cat] = (ghg[cat] ?? 0) + t;
    iso[ISO_OF_GHG[cat] ?? 6] += t;
  };
  const factorCat = new Map(library.factors.map(f => [f.id, (f as { ghgp_cat?: number }).ghgp_cat]));
  for (const line of result.lines) {
    const wtt = line.wtt.reduce((a, w) => a + w.t, 0);
    if (wtt) add(3, wtt);
    if (!line.t) continue;
    if (line.scope === 1) { iso[1] += line.t; continue; }
    if (line.scope === 2) { iso[2] += line.t; continue; }
    const row = form.rows[line.section as SectionKey]?.find(r => r.id === line.id);
    const chosen = Number(row?.cat);
    const cat = chosen >= 1 && chosen <= 15 ? chosen : line.section === "supplier" ? 1 : factorCat.get(row?.factorId ?? "") ?? 0;
    add(cat, line.t);
  }
  return { ghg, iso };
}

/** A library line counted with the visitor's own factor. */
export const ownFactor = (r: Row) => (r.ownEF ?? "").trim() !== "";

/** How far the visitor's own factor is from the library's (own ÷ library), to catch
    a factor in tonnes or grams instead of kg; null when it cannot be compared. */
export function ownFactorRatio(r: Row, library: Library): number | null {
  const f = library.factors.find(x => x.id === r.factorId);
  const p = CarbonEngine.parseNumber(r.ownEF ?? "");
  if (!f || !(f.kgco2e > 0) || !p.ok || p.empty || !(p.value > 0)) return null;
  return p.value / f.kgco2e;
}
/** Own factors more than this many times above or below the library's get a warning. */
export const OWN_FACTOR_WARN = 10;

/** The lines counted with the visitor's own factor, for the report: section, the
    library factor it replaces, the factor entered and its source. */
export function ownFactorLines(form: Form): { id: string; section: SectionKey; factorId?: string; ef: string; source: string }[] {
  return SECTIONS.filter(s => SECTION_DEFS[s].kind === "factor" && (form.showProcess || !PROCESS_SECTIONS.includes(s)))
    .flatMap(s => form.rows[s].filter(r => r.qty.trim() !== "" && ownFactor(r))
      .map(r => ({ id: r.id, section: s, factorId: r.factorId, ef: r.ownEF!.trim(), source: (r.ownSource ?? "").trim() })));
}

/** Embedded emissions of the goods made, the way the EU Carbon Border Adjustment
    Mechanism counts them (Regulation (EU) 2023/956, Annex IV; Implementing Regulation
    (EU) 2023/1773): direct = the site's fuels and process emissions plus heat bought
    (heat is counted where it is used); indirect = electricity used, at the grid
    factor (location-based). Vehicles, refrigerants and Scope 3 are outside CBAM.
    Per tonne: shared between the products by their share of energy and process
    emissions when every product has one, else by tonnes made. Null when there is no
    tonnage. Whole-site average: CBAM itself asks for each production process apart.
    Precursors (CBAM goods bought and used, e.g. clinker in cement, pig iron or
    ferro-alloys in steel): tonnes × their embedded emissions per tonne, added to the
    product that uses them (Implementing Regulation (EU) 2023/1773, Annex III). */
export const CBAM_DIRECT: readonly SectionKey[] = ["stationary", "process", "binders", "heat"];
export type CbamProduct = { id: string; name: string; tonnes: number; sharePct: number; direct: number; indirect: number; precursors: number };
export function cbam(form: Form, result: Result): { direct: number; indirect: number; precursors: number; tonnes: number; products: CbamProduct[]; byShare: boolean } | null {
  const direct = CBAM_DIRECT.reduce((a, s) => a + (result.bySection[s] ?? 0), 0);
  const indirect = result.lines.filter(l => l.section === "elec").reduce((a, l) => a + (l.tLB ?? 0), 0);
  const num = (s: string) => { const p = CarbonEngine.parseNumber(s); return p.ok && !p.empty ? p.value : NaN; };
  const list = form.products.map(p => {
    const pre = num(p.precT ?? "") * num(p.precSee ?? "");   // t CO2e; NaN when either is missing
    return { ...p, t: num(p.tonnes), share: num(p.sharePct), pre: pre > 0 ? pre : 0 };
  }).filter(p => p.t > 0);
  const precursors = list.reduce((a, p) => a + p.pre, 0);
  let tonnes = list.reduce((a, p) => a + p.t, 0);
  if (!list.length) {                                      // no product list: the whole output, when it is in tonnes
    const out = num(form.org.output);
    if (form.outputUnit !== "tonnes" || !(out > 0)) return null;
    tonnes = out;
  }
  if (direct + indirect + precursors <= 0) return null;
  const sumShare = list.reduce((a, p) => a + (p.share > 0 ? p.share : 0), 0);
  const byShare = list.length > 0 && list.every(p => p.share >= 0) && sumShare > 0;
  const products = list.map(p => {
    const share = byShare ? p.share / sumShare : p.t / tonnes;
    return { id: p.id, name: p.name.trim(), tonnes: p.t, sharePct: share * 100, direct: direct * share / p.t, indirect: indirect * share / p.t, precursors: p.pre / p.t };
  });
  return { direct, indirect, precursors, tonnes, products, byShare };
}

/** The reduction target and its path: a straight line from the base year (its total,
    or this year's when no base total is given and the base year is the reporting year;
    the reporting year when there is no base year) down to the target in the target
    year, the ceiling for the reporting year, the cut still needed from this year's
    total and the share of it the reduction plan covers. Null until the target is filled in. */
export type TargetPath = {
  baseYear: number; baseTotal: number; targetYear: number; pct: number; end: number; perYear: number; compoundPct: number;
  path: { year: number; ceiling: number }[]; year: number | null; total: number; ceiling: number | null; gap: number; coveragePct: number | null;
};
export function targetPath(form: Form, result: Result, planSaved: number): TargetPath | null {
  const o = form.org;
  const int = (s: string) => { const p = CarbonEngine.parseNumber(s); return p.ok && !p.empty && Number.isInteger(p.value) ? p.value : null; };
  const num = (s: string) => { const p = CarbonEngine.parseNumber(s); return p.ok && !p.empty ? p.value : null; };
  const year = int(o.year), targetYear = int(o.targetYear), pct = num(o.targetPct);
  const baseYear = int(o.baseYear) ?? year;
  const givenBase = num(o.baseTotal);
  const now = comparedTotal(form, result);
  const baseTotal = givenBase != null && givenBase > 0 ? givenBase : baseYear === year ? now : null;
  if (baseYear == null || baseTotal == null || !(baseTotal > 0) || targetYear == null || pct == null) return null;
  const t = CarbonEngine.target(baseTotal, baseYear, targetYear, pct, null);
  if (!t) return null;
  const ceiling = year == null || year < baseYear ? null : year >= targetYear ? t.end : t.path[year - baseYear].ceiling;
  const gap = Math.max(0, now - t.end);
  return { baseYear, baseTotal, targetYear, pct, end: t.end, perYear: t.perYear, compoundPct: t.compoundPct, path: t.path,
    year, total: now, ceiling, gap, coveragePct: gap > 0 ? planSaved / gap * 100 : null };
}

/** What can usually be done about each source, and a cautious share of it that
    such actions typically save (orders of magnitude, to be confirmed by an energy
    audit or quotes). The page translates the action key. */
export const LEVERS: Record<SectionKey, { action: string; pct: number }> = {
  stationary: { action: "leverStationary", pct: 10 }, vehicles: { action: "leverVehicles", pct: 10 },
  refrigerants: { action: "leverRefrigerants", pct: 30 }, process: { action: "leverProcess", pct: 5 },
  binders: { action: "leverBinders", pct: 10 }, elec: { action: "leverElec", pct: 15 },
  heat: { action: "leverHeat", pct: 10 }, materials: { action: "leverMaterials", pct: 10 },
  supplier: { action: "leverSupplier", pct: 5 }, packaging: { action: "leverPackaging", pct: 15 },
  freight: { action: "leverFreight", pct: 15 }, travel: { action: "leverTravel", pct: 20 },
  commuting: { action: "leverCommuting", pct: 15 }, waste: { action: "leverWaste", pct: 30 },
  water: { action: "leverWater", pct: 10 }, other: { action: "leverOther", pct: 5 },
};

/** The reduction plan: the `top` largest sources (the automatic upstream lines
    follow fuels and electricity, so they are left out), each with its usual action
    and expected saving, and the total after those savings. `own`: the visitor's
    percentages by section (from an audit or quotes); empty or not 0–100 = the usual one. */
export function reductionPlan(result: Result, own: Record<string, string> = {}, top = 3): {
  steps: { section: SectionKey; t: number; pct: number; usual: number; action: string; saved: number }[]; saved: number; after: number;
} {
  const steps = result.hotspots.filter(h => h.t > 0 && h.section in LEVERS).slice(0, top).map(h => {
    const lv = LEVERS[h.section as SectionKey];
    const p = CarbonEngine.parseNumber(own[h.section] ?? "");
    const pct = p.ok && !p.empty && p.value <= 100 ? p.value : lv.pct;
    return { section: h.section as SectionKey, t: h.t, pct, usual: lv.pct, action: lv.action, saved: h.t * pct / 100 };
  });
  const saved = steps.reduce((a, s) => a + s.saved, 0);
  return { steps, saved, after: result.total - saved };
}

/** Reads a saved or imported form; anything that is not a form gives null. */
export function parseForm(json: unknown): Form | null {
  if (!json || typeof json !== "object") return null;
  const f = json as Partial<Form>;
  if (!f.org || !f.rows || typeof f.rows !== "object") return null;
  const base = emptyForm();
  const hasProcess = PROCESS_SECTIONS.some(s => Array.isArray(f.rows![s]) && f.rows![s].length > 0);
  return {
    org: { ...base.org, ...f.org },
    sector: typeof f.sector === "string" && f.sector in SECTORS ? f.sector : "",
    outputUnit: OUTPUT_UNITS.includes(f.outputUnit as OutputUnit) ? f.outputUnit! : base.outputUnit,
    currency: CURRENCIES.includes(f.currency as (typeof CURRENCIES)[number]) ? f.currency! : base.currency,
    showProcess: typeof f.showProcess === "boolean" ? f.showProcess : hasProcess,   // forms saved before the toggle
    consolidation: CONSOLIDATION.includes(f.consolidation as Consolidation) ? f.consolidation! : base.consolidation,
    equityPct: typeof f.equityPct === "string" ? f.equityPct : "",
    screening: f.screening && typeof f.screening === "object" ? Object.fromEntries(Object.entries(f.screening)
      .filter(([k]) => GHG_CATS.includes(Number(k) as (typeof GHG_CATS)[number]))
      .map(([k, v]) => [k, { status: v?.status === "na" || v?.status === "todo" ? v.status : "", reason: typeof v?.reason === "string" ? v.reason : "" }])) : {},
    gridEF: typeof f.gridEF === "string" ? f.gridEF : "",
    gwpSet: f.gwpSet === "ar5" ? "ar5" : "ar6",
    scope2Method: f.scope2Method === "mb" ? "mb" : "lb",
    refScope: f.refScope === "s12" ? "s12" : "all",
    rows: Object.fromEntries(SECTIONS.map(s => [s, Array.isArray(f.rows![s])
      ? f.rows![s].filter(r => r && typeof r === "object" && typeof r.id === "string" && typeof r.qty === "string")
        .map(r => ({ ...r, dq: (["M", "C", "E"] as const).includes(r.dq) ? r.dq : "E", evidence: typeof r.evidence === "string" ? r.evidence : "" }))
      : []])) as unknown as Record<SectionKey, Row[]>,
    products: Array.isArray(f.products) ? f.products.filter(p => p && typeof p === "object" && typeof p.id === "string")
      .map(p => ({ id: p.id, name: String(p.name ?? ""), tonnes: String(p.tonnes ?? ""), sharePct: String(p.sharePct ?? ""),
        ...(p.precT != null ? { precT: String(p.precT) } : {}), ...(p.precSee != null ? { precSee: String(p.precSee) } : {}) })) : [],
    planPct: f.planPct && typeof f.planPct === "object" ? Object.fromEntries(Object.entries(f.planPct)
      .filter(([k, v]) => k in LEVERS && typeof v === "string")) : {},
  };
}
