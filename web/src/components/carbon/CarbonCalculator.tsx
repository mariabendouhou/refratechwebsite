"use client";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Dq, Library, Result } from "@/lib/carbon/carbon-engine.js";
import libraryJson from "@/lib/carbon/factors-2026.1.json";
import {
  CARBONATES, CONSOLIDATION, GJ_UNIT, COUNTRY, CURRENCIES, GHG_CATS, GASES, OUTPUT_UNITS, PROCESS_SECTIONS, SECTIONS, SECTION_DEFS, SECTORS,
  applySector, calculateForm, cbam, emptyForm, newRow, ownFactorLines, ownFactorRatio, parseForm, reductionPlan, targetPath, comparedSaving, travelQty, OWN_FACTOR_WARN,
  type Carbonate, type Consolidation, type ProcessMaterial, type Form, type Product, type Screen, type OrgFields, type OutputUnit, type Row, type SectionKey, type SectorKey,
} from "@/lib/carbon/study";
import type { CarbonLabels } from "./labels";
import * as C from "./classes";
import CarbonReport from "./CarbonReport";
import CarbonMethod from "./CarbonMethod";
import InfoTip from "./InfoTip";
import { IconCalculator, IconDownload } from "@/components/ui/icons";
import { SITE_URL } from "@/lib/site-url";
import { downloadReportPdf } from "./pdf";

/* Carbon footprint calculator (implementation guide, docs in tests/carbon and
   src/lib/carbon). Browser-only: the form is kept in localStorage, the engine runs
   on every change; nothing is sent anywhere. All text arrives translated. */

const library = libraryJson as unknown as Library;
const STORAGE_KEY = "co2-study";
const grid = library.grids.find(g => g.iso === COUNTRY)!;
const newId = () => Math.random().toString(36).slice(2, 10);

const SCOPES: { key: "scope1" | "scope2" | "scope3"; sections: SectionKey[] }[] = [
  { key: "scope1", sections: ["stationary", "vehicles", "refrigerants", "process", "binders"] },
  { key: "scope2", sections: ["elec", "heat"] },
  { key: "scope3", sections: ["materials", "supplier", "packaging", "freight", "travel", "commuting", "waste", "water", "other"] },
];
const HELP: Partial<Record<SectionKey, keyof CarbonLabels>> = {
  stationary: "stationaryHelp", vehicles: "vehiclesHelp", refrigerants: "refrigerantsHelp", process: "processHelp",
  binders: "bindersHelp", elec: "elecHelp", heat: "heatHelp", supplier: "supplierHelp", packaging: "packagingHelp", freight: "freightHelp", commuting: "commutingHelp", other: "otherHelp",
};
/** Which scope an ambiguous source belongs to (generator, rented car, staff bus). */
const SCOPE_NOTE: Partial<Record<SectionKey, keyof CarbonLabels>> = {
  stationary: "stationaryScope", vehicles: "vehiclesScope", elec: "elecScope",
};
// the company itself, then the optional past totals and target (only for a company that already has a study)
const ORG_GROUPS: (keyof OrgFields)[][] = [["name", "year", "output", "revenue", "fte"], ["previousTotal", "baseYear", "baseTotal", "targetYear", "targetPct"]];
const ORG_LABEL: Record<keyof OrgFields, keyof CarbonLabels> = {
  name: "orgName", year: "year", output: "output", revenue: "revenue", fte: "fte", previousTotal: "previousTotal",
  baseYear: "baseYear", baseTotal: "baseTotal", targetYear: "targetYear", targetPct: "targetPct",
};
const CONS_LABEL: Record<Consolidation, keyof CarbonLabels> = { operational: "consOperational", financial: "consFinancial", equity: "consEquity" };
const catLabel = (n: number) => `cat${n}` as keyof CarbonLabels;
const SECTOR_LABEL: Record<SectorKey, keyof CarbonLabels> = {
  manufacturing: "sectorManufacturing", heavy: "sectorHeavy", food: "sectorFood", transport: "sectorTransport",
  offices: "sectorOffices", hospitality: "sectorHospitality", construction: "sectorConstruction", retail: "sectorRetail",
};
const UNIT_LABEL: Record<OutputUnit, keyof CarbonLabels> = {
  tonnes: "unitTonnes", units: "unitUnits", m2: "unitM2", nights: "unitNights", km: "unitKm", tkm: "unitTkm", meals: "unitMeals",
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Profile fields that get an "i" explanation. */
const ORG_TIP: Partial<Record<keyof OrgFields, keyof CarbonLabels>> = {
  output: "tipOutput", fte: "tipFte", previousTotal: "tipPrevious", baseYear: "tipBaseYear", baseTotal: "tipBaseTotal",
  targetYear: "tipTargetYear", targetPct: "tipTargetPct",
};

/** The calculator. `factorNames` / `unitNames` are the translated library names, by factor id and unit. */
export default function CarbonCalculator({ L, locale, factorNames, unitNames }: {
  L: CarbonLabels; locale: string; factorNames: Record<string, string>; unitNames: Record<string, string>;
}) {
  const [form, setForm] = useState<Form>(emptyForm);
  const [loaded, setLoaded] = useState(false);
  const methodRef = useRef<HTMLDialogElement>(null);
  const openMethod = () => methodRef.current?.showModal();

  // load once after mount (the static HTML renders the empty form), then save every change
  useEffect(() => {
    try {
      const saved = parseForm(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
      if (saved) setForm(saved);
    } catch { /* unreadable storage: start empty */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) try { localStorage.setItem(STORAGE_KEY, JSON.stringify(form)); } catch { /* storage full or blocked */ }
  }, [form, loaded]);

  const { result, fieldErrors, categories, baseChangePct } = useMemo(() => {
    const { result, errors, categories, baseChangePct } = calculateForm(form, library);
    return { result, fieldErrors: errors, categories, baseChangePct };
  }, [form]);
  const [applied, setApplied] = useState<SectorKey | "">("");

  const nf = useMemo(() => {
    const tag = locale === "ar" ? "ar-DZ-u-nu-latn" : locale;
    return (v: number, d = 1) => new Intl.NumberFormat(tag, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  }, [locale]);

  const factorsBySection = useMemo(() => Object.fromEntries(SECTIONS.map(s => {
    const cats = SECTION_DEFS[s].cats;
    return [s, cats ? library.factors.filter(f => cats.includes(f.cat)) : []];
  })) as Record<SectionKey, Library["factors"]>, []);

  const setOrg = (k: keyof OrgFields, v: string) => setForm(f => ({ ...f, org: { ...f.org, [k]: v } }));
  const setRow = (s: SectionKey, id: string, patch: Partial<Row>) =>
    setForm(f => ({ ...f, rows: { ...f.rows, [s]: f.rows[s].map(r => (r.id === id ? { ...r, ...patch } : r)) } }));
  const addRow = (s: SectionKey) =>
    setForm(f => ({ ...f, rows: { ...f.rows, [s]: [...f.rows[s], newRow(s, newId(), factorsBySection[s][0]?.id)] } }));
  const removeRow = (s: SectionKey, id: string) =>
    setForm(f => ({ ...f, rows: { ...f.rows, [s]: f.rows[s].filter(r => r.id !== id) } }));

  const reset = () => { if (window.confirm(L.resetConfirm)) { setForm(emptyForm()); setApplied(""); } };

  const setProduct = (id: string, patch: Partial<Product>) =>
    setForm(f => ({ ...f, products: f.products.map(p => (p.id === id ? { ...p, ...patch } : p)) }));
  const addProduct = () => setForm(f => ({ ...f, products: [...f.products, { id: newId(), name: "", tonnes: "", sharePct: "" }] }));
  const removeProduct = (id: string) => setForm(f => ({ ...f, products: f.products.filter(p => p.id !== id) }));
  const pickSector = (k: SectorKey) => { setForm(f => applySector(f, k, newId, t => L[t])); setApplied(k); };

  /* "Download PDF": the report is turned into a PDF file in the browser and
     downloaded (pdf.ts). Should that fail (very old browser), the print window
     opens instead, set to print the report alone (globals.css, html[data-print="co2"]);
     the page title is then the suggested file name. */
  const [pdfBusy, setPdfBusy] = useState(false);
  const printPdf = (name: string) => {
    const html = document.documentElement, title = document.title;
    html.dataset.print = "co2";
    document.title = name;
    const done = () => { delete html.dataset.print; document.title = title; window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  };
  const exportPdf = async () => {
    const report = document.querySelector<HTMLElement>("[data-report]");
    if (!report || pdfBusy) return;
    const name = [L.pdfFileName, form.org.name.trim(), form.org.year.trim()].filter(Boolean).join(" - ");
    setPdfBusy(true);
    try {
      await downloadReportPdf(report, name);
    } catch (e) {
      console.error("PDF download failed, opening the print window instead", e);
      printPdf(name);
    } finally {
      setPdfBusy(false);
    }
  };

  const lineById = new Map(result.lines.map(l => [l.id, l]));
  // engine and study.ts messages → translated text (anything else is shown as is)
  const ERR: Record<string, string> = {
    "ambiguous separator: write 1234.5 or 1234,5": L.errAmbiguous, "not a number": L.errNaN,
    "negative values are not allowed": L.errNegative, "must be between 0 and 100": L.errRange,
    "must be after the base year": L.errTargetYear,
  };
  const tr = (e: string) => ERR[e] ?? e;
  const errorOf = (id: string) => [
    ...fieldErrors.filter(e => e.where === id).map(e => e.error),
    ...(lineById.get(id)?.errors ?? []),
  ].map(tr);
  const sectionName = (s: string) => (s === "wtt-auto" ? L.wttAuto : L[s as SectionKey] ?? s);

  const fill = (str: string, v: Record<string, string>) => str.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const gridNote = fill(L.noteGrid, { value: nf(grid.g_per_kwh, 0), year: String(grid.year), wtt: nf(grid.wtt_g_per_kwh ?? 0, 1) });
  const ownGrid = form.gridEF.trim() !== "" && !fieldErrors.some(e => e.where === "gridEF");
  const printDate = new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ-u-nu-latn" : locale, { dateStyle: "long" }).format(new Date());
  const equity = form.consolidation === "equity" && form.equityPct.trim() !== "" && !fieldErrors.some(e => e.where === "equityPct");
  const boundaryNote = equity ? fill(L.noteEquity, { pct: form.equityPct.trim() }) : fill(L.noteBoundary, { approach: L[CONS_LABEL[form.consolidation]] });
  // lines with the visitor's own factor (only those counted without error), the CBAM view and the reduction plan
  const ownLines = ownFactorLines(form).filter(o => lineById.has(o.id) && errorOf(o.id).length === 0).map(o => {
    const f = library.factors.find(x => x.id === o.factorId);
    return { id: o.id, section: L[o.section], factor: f ? factorNames[f.id] ?? f.name : "", unit: f ? unitNames[f.unit] ?? f.unit : "",
      ef: o.ef, source: o.source || L.noSource };
  });
  const cbamView = useMemo(() => cbam(form, result), [form, result]);
  const plan = useMemo(() => reductionPlan(result, form.planPct), [result, form.planPct]);
  const target = useMemo(() => targetPath(form, result, comparedSaving(form, plan.steps)), [form, result, plan]);
  const setPlanPct = (section: string, v: string) => setForm(f => ({ ...f, planPct: { ...f.planPct, [section]: v } }));
  const printNotes = [boundaryNote, L.noteFactors, ...(ownLines.length ? [fill(L.noteOwnFactors, { n: String(ownLines.length) })] : []),
    ownGrid ? fill(L.noteOwnGrid, { value: form.gridEF.trim() }) : gridNote, L.noteGwp,
    ...(form.org.baseYear.trim() || form.org.baseTotal.trim() ? [L.noteBase] : []),
    fill(L.pdfSource, { url: `${SITE_URL}/${locale}/carbon-calculator` })];
  // past-year totals on Scopes 1 and 2 only: every comparison says so
  const s12Tag = form.refScope === "s12" ? " " + L.scopes12Tag : "";
  const baseChange = baseChangePct == null ? null : {
    label: (fill(L.changeBase, { year: form.org.baseYear.trim() }).trim() + s12Tag), value: (baseChangePct > 0 ? "+" : "") + nf(baseChangePct) + "%",
    trend: baseChangePct < 0 ? "down" : baseChangePct > 0 ? "up" : undefined,
  };
  const setScreen = (cat: number, patch: Partial<Screen>) => setForm(f => ({
    ...f, screening: { ...f.screening, [cat]: { ...(f.screening[cat] ?? { status: "", reason: "" }), ...patch } },
  }));
  // intensity labels in the visitor's unit and currency
  const RL: CarbonLabels = { ...L, change: L.change + s12Tag, targetPath: L.targetPath + s12Tag, perTonne: fill(L.perTonne, { unit: L[UNIT_LABEL[form.outputUnit]] }), perRevenue: fill(L.perRevenue, { currency: form.currency }) };
  const shown = (s: SectionKey) => form.showProcess || !PROCESS_SECTIONS.includes(s);
  const subtitle = [form.org.name.trim(), form.org.year.trim(), L[CONS_LABEL[form.consolidation]].replace(/ \(.*\)$/, ""), fill(L.totalNote, { method: form.scope2Method === "mb" ? L.mb : L.lb })]
    .filter(Boolean).join(" · ");

  return (
    <>
    <div className={C.LAYOUT}>
      <div className={C.STACK}>
        {/* ---------- Profile and method ---------- */}
        <section className={C.CARD} aria-labelledby="co2-profile">
          <h2 className={C.SCOPE_TITLE} id="co2-profile">{L.profileTitle}</h2>
          <fieldset className="mt-4 min-w-0 border-0 p-0">
            <legend className={C.SECTION_NAME + " p-0"}>{L.sectorTitle}</legend>
            <p className={C.HELP}>{L.sectorHelp}</p>
            <div className={C.SECTOR_GRID}>
              {(Object.keys(SECTORS) as SectorKey[]).map(k => (
                <button key={k} type="button" className={C.SECTOR_BTN} aria-pressed={form.sector === k} onClick={() => pickSector(k)}>
                  {L[SECTOR_LABEL[k]]}
                </button>
              ))}
            </div>
            <p className={C.SMALL_MUTED + " mt-2 min-h-4"} role="status">{applied && fill(L.sectorApplied, { sector: L[SECTOR_LABEL[applied]] })}</p>
          </fieldset>
          {ORG_GROUPS.map((fields, g) => (
          <Fragment key={g}>
          {g === 1 && (
            <>
              <h3 className={C.SECTION_NAME + " mt-6"}>{L.compareTitle}</h3>
              <p className={C.SMALL_MUTED + " mt-1"}>{L.compareHint}</p>
            </>
          )}
          <div className={C.PROFILE_GRID + (g === 0 ? " mt-4" : " mt-3")}>
            {fields.map(k => {
              const bad = fieldErrors.some(e => e.where === "org." + k);
              // offices counted per m²: the "output" is the floor area, so say so
              const area = k === "output" && form.sector === "offices" && form.outputUnit === "m2";
              const label = area ? L.outputArea : L[ORG_LABEL[k]];
              const tip = area ? "tipOutputArea" : ORG_TIP[k];
              return (
                <Fragment key={k}>
                <div className={C.PROFILE_FIELD}>
                  <span className={C.LABEL_ROW}>
                    <label htmlFor={"co2-org-" + k} className={C.LABEL_WRAP} title={label}>{label}</label>
                    {tip && <InfoTip text={L[tip]} field={label} about={L.infoAbout} />}
                  </span>
                  <input id={"co2-org-" + k} className={C.CONTROL} value={form.org[k]} onChange={e => setOrg(k, e.target.value)}
                    inputMode={k === "name" ? "text" : "decimal"} aria-invalid={bad || undefined} />
                </div>
                {k === "output" && (
                  <div className={C.PROFILE_FIELD}>
                    <label htmlFor="co2-unit" className={C.LABEL_WRAP} title={form.sector === "offices" ? L.outputUnitRef : L.outputUnit}>{form.sector === "offices" ? L.outputUnitRef : L.outputUnit}</label>
                    <select id="co2-unit" className={C.SELECT} value={form.outputUnit} onChange={e => setForm(f => ({ ...f, outputUnit: e.target.value as OutputUnit }))}>
                      {OUTPUT_UNITS.map(u => <option key={u} value={u}>{cap(L[UNIT_LABEL[u]])}</option>)}
                    </select>
                  </div>
                )}
                {k === "baseTotal" && (
                  <div className={C.PROFILE_FIELD}>
                    <span className={C.LABEL_ROW}>
                      <label htmlFor="co2-refscope" className={C.LABEL_WRAP} title={L.refScope}>{L.refScope}</label>
                      <InfoTip text={L.tipRefScope} field={L.refScope} about={L.infoAbout} />
                    </span>
                    <select id="co2-refscope" className={C.SELECT} value={form.refScope} onChange={e => setForm(f => ({ ...f, refScope: e.target.value as Form["refScope"] }))}>
                      <option value="all">{L.refScopeAll}</option>
                      <option value="s12">{L.refScopeS12}</option>
                    </select>
                  </div>
                )}
                {k === "revenue" && (
                  <div className={C.PROFILE_FIELD}>
                    <label htmlFor="co2-currency" className={C.LABEL_WRAP}>{L.currency}</label>
                    <select id="co2-currency" className={C.SELECT} value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                      {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                )}
                </Fragment>
              );
            })}
          </div>
          </Fragment>
          ))}
          <div className={C.LABEL_ROW + " mt-6"}>
            <h3 className={C.SECTION_NAME}>{L.settingsTitle}</h3>
            <InfoTip text={L.tipMethod} field={L.settingsTitle} about={L.infoAbout} />
          </div>
          <div className={C.PROFILE_GRID + " mt-3"}>
            <div className={C.FIELD}>
              <span className={C.LABEL_ROW}>
                <label htmlFor="co2-cons" className={C.LABEL} title={L.consolidation}>{L.consolidation}</label>
                <InfoTip text={L.tipConsolidation} field={L.consolidation} about={L.infoAbout} />
              </span>
              <select id="co2-cons" className={C.SELECT} value={form.consolidation} onChange={e => setForm(f => ({ ...f, consolidation: e.target.value as Consolidation }))}>
                {CONSOLIDATION.map(c => <option key={c} value={c}>{L[CONS_LABEL[c]]}</option>)}
              </select>
            </div>
            {form.consolidation === "equity" && (
              <div className={C.FIELD}>
                <span className={C.LABEL_ROW}>
                  <label htmlFor="co2-equity" className={C.LABEL} title={L.equityPct}>{L.equityPct}</label>
                  <InfoTip text={L.tipEquity} field={L.equityPct} about={L.infoAbout} />
                </span>
                <span className={C.UNIT_BOX}>
                  <input id="co2-equity" className={C.UNIT_INPUT} value={form.equityPct} inputMode="decimal"
                    aria-invalid={fieldErrors.some(e => e.where === "equityPct") || undefined} onChange={e => setForm(f => ({ ...f, equityPct: e.target.value }))} />
                  <span className={C.UNIT} aria-hidden="true">%</span>
                </span>
              </div>
            )}
            <div className={C.FIELD}>
              <span className={C.LABEL_ROW}>
                <label htmlFor="co2-gwp" className={C.LABEL}>{L.gwpSet}</label>
                <InfoTip text={L.tipGwp} field={L.gwpSet} about={L.infoAbout} />
              </span>
              <select id="co2-gwp" className={C.SELECT} value={form.gwpSet} onChange={e => setForm(f => ({ ...f, gwpSet: e.target.value as Form["gwpSet"] }))}>
                <option value="ar6">{L.gwpAr6}</option>
                <option value="ar5">{L.gwpAr5}</option>
              </select>
            </div>
            <div className={C.FIELD}>
              <span className={C.LABEL_ROW}>
                <label htmlFor="co2-s2" className={C.LABEL}>{L.scope2Method}</label>
                <InfoTip text={L.tipScope2} field={L.scope2Method} about={L.infoAbout} />
              </span>
              <select id="co2-s2" className={C.SELECT} value={form.scope2Method} onChange={e => setForm(f => ({ ...f, scope2Method: e.target.value as Form["scope2Method"] }))}>
                <option value="lb">{L.lb}</option>
                <option value="mb">{L.mb}</option>
              </select>
            </div>
            <div className={C.FIELD}>
              <span className={C.LABEL_ROW}>
                <label htmlFor="co2-grid" className={C.LABEL} title={L.gridEF}>{L.gridEF}<span className="sr-only"> (g CO2e/kWh)</span></label>
                <InfoTip text={fill(L.tipGridEF, { value: nf(grid.g_per_kwh, 0) })} field={L.gridEF} about={L.infoAbout} />
              </span>
              <span className={C.UNIT_BOX}>
                <input id="co2-grid" className={C.UNIT_INPUT} value={form.gridEF} inputMode="decimal" placeholder={fill(L.gridHint, { value: nf(grid.g_per_kwh, 0) })}
                  aria-invalid={fieldErrors.some(e => e.where === "gridEF") || undefined} onChange={e => setForm(f => ({ ...f, gridEF: e.target.value }))} />
                <span className={C.UNIT} aria-hidden="true">g/kWh</span>
              </span>
            </div>
          </div>
        </section>

        {/* ---------- Scopes 1, 2, 3 ---------- */}
        {SCOPES.map(sc => (
          <section key={sc.key} className={C.CARD} aria-labelledby={"co2-" + sc.key}>
            <h2 className={C.SCOPE_TITLE} id={"co2-" + sc.key}>{L[sc.key]}</h2>
            {sc.sections.filter(shown).map(s => (
              <div key={s} className={C.SECTION_BLOCK}>
                <h3 className={C.SECTION_NAME}>{L[s]}</h3>
                {HELP[s] && <p className={C.HELP}>{L[HELP[s]!]}</p>}
                {SCOPE_NOTE[s] && <p className={C.SCOPE_NOTE}>{L[SCOPE_NOTE[s]!]}</p>}
                {!HELP[s] && <div className="mb-3" />}
                {form.rows[s].map(r => (
                  <LineRow key={r.id} section={s} row={r} L={L} factors={factorsBySection[s]} factorNames={factorNames}
                    unitNames={unitNames} t={lineById.get(r.id)?.t} errors={errorOf(r.id)} nf={nf}
                    onChange={p => setRow(s, r.id, p)} onRemove={() => removeRow(s, r.id)} />
                ))}
                <button type="button" className={C.ADD_BTN} onClick={() => addRow(s)}>
                  <span aria-hidden="true">+</span> {L.addLine}
                  <span className="sr-only"> — {L[s]}</span>
                </button>
              </div>
            ))}
            {sc.key === "scope1" && (
              <div className={C.SECTION_BLOCK}>
                <label className={C.CHECK}>
                  <input type="checkbox" checked={form.showProcess} onChange={e => setForm(f => ({ ...f, showProcess: e.target.checked }))} />
                  <span><span className={C.SECTION_NAME}>{L.showProcess}</span><span className={C.HELP + " block"}>{L.showProcessHelp}</span></span>
                </label>
              </div>
            )}
          </section>
        ))}

        {/* ---------- Products: per-product and CBAM intensities (output in tonnes) ---------- */}
        {(form.outputUnit === "tonnes" || form.products.length > 0) && (
          <section className={C.CARD} aria-labelledby="co2-products">
            <h2 className={C.SCOPE_TITLE} id="co2-products">{L.productsTitle}</h2>
            <p className={C.HELP}>{L.productsHelp}</p>
            {form.products.map(p => {
              const id = (k: string) => `co2-p-${p.id}-${k}`;
              const per = cbamView?.products.find(x => x.id === p.id);
              return (
                <div key={p.id} className={C.ROW}>
                  <div className={C.FIELD + " " + C.WIDE}>
                    <label htmlFor={id("name")} className={C.LABEL}>{L.productName}</label>
                    <input id={id("name")} className={C.CONTROL} value={p.name} placeholder={L.productNameHint} onChange={e => setProduct(p.id, { name: e.target.value })} />
                  </div>
                  <div className={C.FIELD}>
                    <label htmlFor={id("t")} className={C.LABEL}>{L.productTonnes}</label>
                    <span className={C.UNIT_BOX}>
                      <input id={id("t")} className={C.UNIT_INPUT} value={p.tonnes} inputMode="decimal" onChange={e => setProduct(p.id, { tonnes: e.target.value })} />
                      <span className={C.UNIT} aria-hidden="true">t</span>
                    </span>
                  </div>
                  <div className={C.FIELD}>
                    <span className={C.LABEL_ROW}>
                      <label htmlFor={id("s")} className={C.LABEL} title={L.productShare}>{L.productShare}</label>
                      <InfoTip text={L.tipProductShare} field={L.productShare} about={L.infoAbout} />
                    </span>
                    <span className={C.UNIT_BOX}>
                      <input id={id("s")} className={C.UNIT_INPUT} value={p.sharePct} inputMode="decimal" onChange={e => setProduct(p.id, { sharePct: e.target.value })} />
                      <span className={C.UNIT} aria-hidden="true">%</span>
                    </span>
                  </div>
                  {([["precT", L.precT, L.tipPrecT, "t"], ["precSee", L.precSee, L.tipPrecSee, "t CO2e/t"]] as const).map(([k, label, tip, unit]) => (
                    <div key={k} className={C.FIELD + " " + C.WIDE}>
                      <span className={C.LABEL_ROW}>
                        <label htmlFor={id(k)} className={C.LABEL} title={label}>{label}</label>
                        <InfoTip text={tip} field={label} about={L.infoAbout} />
                      </span>
                      <span className={C.UNIT_BOX}>
                        <input id={id(k)} className={C.UNIT_INPUT} value={p[k] ?? ""} inputMode="decimal" onChange={e => setProduct(p.id, { [k]: e.target.value })} />
                        <span className={C.UNIT} aria-hidden="true">{unit}</span>
                      </span>
                    </div>
                  ))}
                  <div className={C.ROW_FOOT}>
                    <span>{per && <>{per.precursors > 0 ? L.total : L.cbamTotal}: <span className={C.ROW_RESULT}>{nf(per.direct + per.indirect + per.precursors, 3)} {L.cbamUnit}</span></>}</span>
                    <button type="button" className={C.REMOVE_BTN} onClick={() => removeProduct(p.id)}>{L.removeProduct}</button>
                  </div>
                </div>
              );
            })}
            <button type="button" className={C.ADD_BTN} onClick={addProduct}><span aria-hidden="true">+</span> {L.addProduct}</button>
          </section>
        )}

        {/* ---------- Scope 3 screening: the 15 categories ---------- */}
        <section className={C.CARD} aria-labelledby="co2-screen">
          <h2 className={C.SCOPE_TITLE} id="co2-screen">{L.screenTitle}</h2>
          <p className={C.HELP}>{L.screenHelp}</p>
          <ul className={C.SCREEN_LIST}>
            {GHG_CATS.map(n => {
              const t = categories.ghg[n] ?? 0, sc = form.screening[n] ?? { status: "", reason: "" };
              return (
                <li key={n} className={C.SCREEN_ROW}>
                  <span className="text-sm font-medium text-text">{L[catLabel(n)]}</span>
                  {t > 0 ? (
                    <span className={C.SCREEN_COUNTED}>{L.screenCounted} · {nf(t)} {L.tco2e}</span>
                  ) : (
                    <span className="grid gap-2">
                      <select className={C.SELECT} aria-label={`${L.colStatus}: ${L[catLabel(n)]}`} value={sc.status}
                        onChange={e => setScreen(n, { status: e.target.value as Screen["status"] })}>
                        <option value="">{L.screenNotAssessed}</option>
                        <option value="na">{L.screenNa}</option>
                        <option value="todo">{L.screenTodo}</option>
                      </select>
                      {sc.status === "na" && (
                        <input className={C.CONTROL} aria-label={`${L.screenReason}: ${L[catLabel(n)]}`} placeholder={L.screenReasonHint}
                          value={sc.reason} onChange={e => setScreen(n, { reason: e.target.value })} />
                      )}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {(categories.ghg[0] ?? 0) > 0 && <p className={C.SMALL_MUTED + " mt-3"}>{L.screenCountedOther}</p>}
        </section>
      </div>

      <Results result={result} L={L} nf={nf} form={form}
        profileBad={fieldErrors.some(e => e.where.startsWith("org.") || e.where === "gridEF")}
        rowErrors={SECTIONS.filter(shown).flatMap(s => form.rows[s].filter(r => r.qty.trim() && errorOf(r.id).length > 0)
          .map(r => ({ id: r.id, text: `${L[s]}: ${errorOf(r.id).join(" · ")}` })))}
        onReset={reset} onMethod={openMethod} onPdf={exportPdf} pdfBusy={pdfBusy} fill={fill} />
    </div>
    {result.lines.length > 0 && result.total > 0 && <CarbonReport r={result} L={RL} nf={nf} subtitle={subtitle} sectionName={sectionName} onMethod={openMethod}
      categories={categories} screening={form.screening} baseChange={baseChange} onPdf={exportPdf} pdfBusy={pdfBusy} printDate={printDate} printNotes={printNotes}
      ownLines={ownLines} cbam={cbamView} plan={plan} planPct={form.planPct} onPlanPct={setPlanPct} target={target} />}
    <CarbonMethod dialogRef={methodRef} L={L} gridNote={gridNote} />
    </>
  );
}

type Nf = (v: number, d?: number) => string;

/* One input line; its fields depend on the section's kind. */
function LineRow({ section, row, L, factors, factorNames, unitNames, t, errors, nf, onChange, onRemove }: {
  section: SectionKey; row: Row; L: CarbonLabels; factors: Library["factors"]; factorNames: Record<string, string>;
  unitNames: Record<string, string>; t: number | undefined; errors: string[]; nf: Nf;
  onChange: (p: Partial<Row>) => void; onRemove: () => void;
}) {
  const kind = SECTION_DEFS[section].kind;
  const binder = section === "binders", commute = section === "commuting", supplier = section === "supplier";
  const freight = section === "freight", other = section === "other";
  const factor = factors.find(f => f.id === row.factorId);
  // kiln fuels per GJ: an optional net calorific value turns the quantity into tonnes; mixed fuels: biomass share
  const perGJ = kind === "factor" && factor?.unit === GJ_UNIT, mixed = kind === "factor" && factor?.ef_total !== undefined;
  const inTonnes = perGJ && (row.ncv ?? "").trim() !== "";
  const clinker = kind === "process" && !binder && row.carbonate === "clinker";
  // business travel: a hotel (nights × rooms) or a trip (distance × return × trips × travellers)
  const hotel = section === "travel" && factor?.unit === "room.night";
  const trip = section === "travel" && !!factor && !hotel, perPassenger = trip && factor?.unit === "passenger.km";
  const travelTotal = section === "travel" && row.qty.trim() ? travelQty(row, factor?.unit) : null;
  const qtyUnit = commute ? "" : trip ? "km" : inTonnes ? unitNames.tonnes ?? "t" : kind === "factor" ? (factor ? unitNames[factor.unit] ?? factor.unit : "")
    : kind === "gas" ? "kg" : kind === "process" ? unitNames.tonnes ?? "t" : kind === "elec" ? "kWh" : supplier ? row.unitText?.trim() ?? "" : L.tco2e;
  const bad = errors.length > 0 || undefined;
  // own factor far from the library's: probably in grams or tonnes instead of kg
  const ratio = kind === "factor" && row.ownEF !== undefined ? ownFactorRatio(row, library) : null;
  // 4-column layout per kind, so each row fills evenly: wide quantity where units are long
  const qtyClass = (kind === "factor" && !commute && section !== "travel") || kind === "gas" || binder ? " " + C.WIDE : "";
  const evidenceClass = " " + (perPassenger || clinker || mixed ? "" : perGJ ? C.WIDE : trip ? C.WIDE : freight ? "" : other ? C.FILL : binder ? C.SPAN_3 : kind === "factor" && !commute ? C.SPAN_3 : kind === "process" || kind === "manual" || commute ? C.WIDE : C.FILL);
  // free-text field (supplier lines: what was bought, its unit)
  const text = (label: string, value: string | undefined, key: keyof Row, placeholder: string, extra = "") => (
    <div className={C.FIELD + extra}>
      {head(label, key)}
      <input id={idOf(key)} className={C.CONTROL} value={value ?? ""} placeholder={placeholder} onChange={e => onChange({ [key]: e.target.value })} />
    </div>
  );
  const idOf = (key: string) => `co2-${row.id}-${key}`;
  // a label, with its "i" explanation when there is one
  const head = (label: string, key: string, tip?: string, unit?: string) => (
    <span className={C.LABEL_ROW}>
      <label htmlFor={idOf(key)} className={C.LABEL} title={label}>{label}{unit && <span className="sr-only"> ({unit})</span>}</label>
      {tip && <InfoTip text={tip} field={label} about={L.infoAbout} />}
    </span>
  );
  // number field, its unit inside at the end
  const num = (label: string, unit: string, value: string | undefined, key: keyof Row, extra = "", tip?: string) => (
    <div className={C.FIELD + extra}>
      {head(label, key, tip, unit)}
      <span className={C.UNIT_BOX}>
        <input id={idOf(key)} className={C.UNIT_INPUT} value={value ?? ""} inputMode="decimal" aria-invalid={bad}
          onChange={e => onChange({ [key]: e.target.value })} />
        <span className={C.UNIT} title={unit} aria-hidden="true">{unit}</span>
      </span>
    </div>
  );
  return (
    <div className={C.ROW}>
      {kind === "factor" && (
        <label className={C.FIELD + " " + C.WIDE}>
          <span className={C.LABEL}>{commute ? L.mode : L.source}</span>
          <select className={C.SELECT} value={row.factorId} onChange={e => {
            // a factor flagged as an estimate (e.g. hotel night in a country with no factor) makes the line Estimated
            const estimate = (factors.find(f => f.id === e.target.value) as { estimate?: boolean } | undefined)?.estimate;
            onChange({ factorId: e.target.value, ...(estimate ? { dq: "E" as const } : {}) });
          }}>
            {factors.map(f => <option key={f.id} value={f.id}>{factorNames[f.id] ?? f.name}</option>)}
          </select>
        </label>
      )}
      {kind === "gas" && (
        <label className={C.FIELD}>
          <span className={C.LABEL}>{L.gas}</span>
          <select className={C.SELECT} value={row.gas} onChange={e => onChange({ gas: e.target.value })}>
            {GASES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
      )}
      {kind === "process" && !binder && (
        <label className={C.FIELD + " " + C.WIDE}>
          <span className={C.LABEL}>{L.carbonate}</span>
          <select className={C.SELECT} value={row.carbonate} onChange={e => {
            // the clinker method reads CaO % where the input method reads carbonate content %
            const to = e.target.value as ProcessMaterial;
            onChange(to === "clinker" ? { carbonate: to, contentPct: "65", mgoPct: "", ckdPct: "" }
              : row.carbonate === "clinker" ? { carbonate: to, contentPct: "100", calcinationPct: "100" } : { carbonate: to });
          }}>
            {(Object.keys(CARBONATES) as Carbonate[]).map(c => <option key={c} value={c}>{L[c]}</option>)}
            <option value="clinker">{L.clinkerMethod}</option>
          </select>
        </label>
      )}
      {other && (
        <div className={C.FIELD + " " + C.WIDE}>
          {head(L.s3cat, "cat")}
          <select id={idOf("cat")} className={C.SELECT} value={row.cat ?? ""} aria-invalid={!row.cat && row.qty.trim() !== "" || undefined}
            onChange={e => onChange({ cat: e.target.value })}>
            <option value="">{L.noCat}</option>
            {GHG_CATS.map(n => <option key={n} value={String(n)}>{L[catLabel(n)]}</option>)}
          </select>
        </div>
      )}
      {supplier && text(L.supplierLabel, row.label, "label", L.supplierLabelHint, " " + C.WIDE)}
      {num(binder ? L.binderQty : commute ? L.employees : trip ? L.tripKm : hotel ? L.nights : clinker ? L.clinkerQty : kind === "process" ? L.rawMaterial : L.quantity, qtyUnit, row.qty, "qty", qtyClass, trip ? L.tipTripKm : perGJ ? L.tipGJQty : factor?.unit === "thermie" ? L.tipThermie : undefined)}
      {perGJ && num(L.ncv, "GJ/t", row.ncv, "ncv", "", L.tipNcv)}
      {mixed && num(L.bioPct, "%", row.bioPct, "bioPct", "", L.tipBioPct.replace("{def}", String(factor?.bio_pct ?? 0)))}
      {trip && (
        <div className={C.FIELD}>
          <label className={C.CHECK + " min-h-11 items-center"}>
            <input type="checkbox" checked={!!row.roundTrip} onChange={e => onChange({ roundTrip: e.target.checked })} />
            <span className={C.LABEL}>{L.roundTrip}</span>
          </label>
        </div>
      )}
      {perPassenger && num(L.travellers, L.peopleUnit, row.travellers, "travellers", "", L.tipTravellers)}
      {trip && num(L.trips, L.tripsUnit, row.trips, "trips", "", L.tipTrips)}
      {hotel && num(L.rooms, L.roomsUnit, row.rooms, "rooms", "", L.tipRooms)}
      {binder && num(L.carbonPct, "%", row.contentPct, "contentPct", "", L.tipCarbon)}
      {binder && num(L.burnOffPct, "%", row.calcinationPct, "calcinationPct", "", L.tipBurnOff)}
      {clinker && num(L.caoPct, "%", row.contentPct, "contentPct", "", L.tipCao)}
      {clinker && num(L.mgoPct, "%", row.mgoPct, "mgoPct", "", L.tipMgo)}
      {clinker && num(L.ckdPct, "%", row.ckdPct, "ckdPct", "", L.tipCkd)}
      {kind === "process" && !binder && !clinker && num(L.contentPct, "%", row.contentPct, "contentPct", "", L.tipContent)}
      {kind === "process" && !binder && !clinker && num(L.calcinationPct, "%", row.calcinationPct, "calcinationPct", "", L.tipCalcination)}
      {commute && num(L.kmOneWay, "km", row.kmOneWay, "kmOneWay", "", L.tipKmOneWay)}
      {commute && num(L.days, L.daysUnit, row.days, "days", "", L.tipDays)}
      {supplier && text(L.supplierUnit, row.unitText, "unitText", L.supplierUnitHint)}
      {supplier && num(L.supplierEfKg, `kg CO2e/${row.unitText?.trim() || "u"}`, row.efKg, "efKg", "", L.tipSupplierEf)}
      {freight && (
        <div className={C.FIELD + " " + C.WIDE}>
          {head(L.direction, "cat")}
          <select id={idOf("cat")} className={C.SELECT} value={row.cat ?? "4"} onChange={e => onChange({ cat: e.target.value })}>
            <option value="4">{L.dirUp}</option>
            <option value="9">{L.dirDown}</option>
          </select>
        </div>
      )}
      {kind === "elec" && num(L.supplierEF, "g/kWh", row.supplierEF, "supplierEF", "", L.tipSupplier)}
      {kind === "elec" && num(L.certPct, "%", row.certPct, "certPct", "", L.tipCert)}
      <div className={C.FIELD}>
        {head(L.dq, "dq", L.tipDq)}
        <select id={idOf("dq")} className={C.SELECT} value={row.dq} onChange={e => onChange({ dq: e.target.value as Dq })}>
          <option value="M">{L.dqM}</option>
          <option value="C">{L.dqC}</option>
          <option value="E">{L.dqE}</option>
        </select>
      </div>
      <div className={C.FIELD + evidenceClass}>
        {head(L.evidence, "evidence", L.tipEvidence)}
        <input id={idOf("evidence")} className={C.CONTROL} value={row.evidence} placeholder={L.evidenceHint} onChange={e => onChange({ evidence: e.target.value })} />
      </div>
      {/* the visitor's own factor in place of the library's (supplier EPD, ADEME, a national factor) */}
      {kind === "factor" && (
        <div className={C.FIELD + " " + C.FILL}>
          <label className={C.CHECK}>
            <input type="checkbox" checked={row.ownEF !== undefined}
              onChange={e => onChange(e.target.checked ? { ownEF: "", ownSource: "" } : { ownEF: undefined, ownSource: undefined })} />
            <span className={C.LABEL}>{L.ownFactor}</span>
          </label>
        </div>
      )}
      {kind === "factor" && row.ownEF !== undefined && num(L.ownEF, `kg CO2e/${factor ? unitNames[factor.unit] ?? factor.unit : "u"}`, row.ownEF, "ownEF", " " + C.WIDE, L.tipOwnEF)}
      {kind === "factor" && row.ownEF !== undefined && text(L.ownSource, row.ownSource, "ownSource", L.ownSourceHint, " " + C.WIDE)}
      {ratio != null && factor && (ratio >= OWN_FACTOR_WARN || ratio <= 1 / OWN_FACTOR_WARN) && (
        <p className={C.WARN_NOTE + " " + C.FILL} role="status">
          {(ratio >= 1 ? L.ownWarnHigh : L.ownWarnLow).replace("{ratio}", nf(ratio >= 1 ? ratio : 1 / ratio, 0))
            .replace("{lib}", nf(factor.kgco2e, factor.kgco2e < 1 ? 4 : 2)).replaceAll("{unit}", unitNames[factor.unit] ?? factor.unit)}
        </p>
      )}
      {/* a UK average per tonne for a kiln fuel: point to the per-GJ factor with the fuel's own calorific value */}
      {kind === "factor" && factor?.prefer_gj && row.ownEF === undefined && (
        <p className={C.WARN_NOTE + " " + C.FILL}>{L.warnPerTonne.replace("{gj}", factorNames[factor.prefer_gj] ?? factor.prefer_gj)}</p>
      )}
      {errors.length > 0 && <p className={C.ROW_ERROR} role="alert">{errors.join(" · ")}</p>}
      <div className={C.ROW_FOOT}>
        <span>{L.lineResult}: <span className={C.ROW_RESULT}>{t != null && errors.length === 0 ? `${nf(t, 2)} ${L.tco2e}` : "—"}</span>
          {travelTotal != null && travelTotal > 0 && errors.length === 0 && <span className="text-text-muted"> ({L.travelTotal} {nf(travelTotal, 0)} {factor ? unitNames[factor.unit] ?? factor.unit : ""})</span>}</span>
        <button type="button" className={C.REMOVE_BTN} onClick={onRemove}>{L.removeLine}</button>
      </div>
    </div>
  );
}

/* Side panel: headline total by scope, input errors, clear, method button. */
function Results({ result: r, L, nf, form, profileBad, rowErrors, onReset, onMethod, onPdf, pdfBusy, fill }: {
  result: Result; L: CarbonLabels; nf: Nf; form: Form; profileBad: boolean;
  rowErrors: { id: string; text: string }[]; onReset: () => void; onMethod: () => void; onPdf: () => void; pdfBusy: boolean;
  fill: (s: string, v: Record<string, string>) => string;
}) {
  const method = form.scope2Method === "mb" ? L.mb : L.lb;
  const hasData = r.lines.length > 0;
  return (
    <aside className={C.RESULTS} aria-labelledby="co2-results" aria-live="polite">
      <h2 className={C.SCOPE_TITLE} id="co2-results">{L.resultsTitle}</h2>
      {!hasData && <p className={C.SMALL_MUTED + " mt-3"}>{L.empty}</p>}
      {hasData && (
        <>
          <p className={C.TOTAL}>{nf(r.total)}<span className={C.TOTAL_UNIT}>{L.tco2e}</span></p>
          <p className={C.SMALL_MUTED}>{fill(L.totalNote, { method })}</p>
          <h3 className={C.SUBTITLE}>{L.total}</h3>
          <div className={C.KV}><span>{L.scope1}</span><span>{nf(r.byScope[1])}</span></div>
          <div className={C.KV}><span>{L.scope2}</span><span>{nf(r.byScope[2])}</span></div>
          <p className={C.SMALL_MUTED}>{fill(L.scope2Both, { lb: nf(r.scope2.lb), mb: nf(r.scope2.mb) })}</p>
          <div className={C.KV}><span>{L.scope3}</span><span>{nf(r.byScope[3])}</span></div>
          {r.biogenic > 0 && <div className={C.KV}><span>{L.biogenic}</span><span>{nf(r.biogenic)}</span></div>}
          {r.total > 0 && <a className={C.REPORT_LINK} href="#co2-report">{L.seeReport} <span aria-hidden="true">↓</span></a>}
        </>
      )}

      {(profileBad || rowErrors.length > 0) && (
        <div className={C.ERRORS} role="alert">
          <p>{L.errorsTitle}</p>
          <ul>
            {profileBad && <li>{L.errProfile}</li>}
            {rowErrors.map(e => <li key={e.id}>{e.text}</li>)}
          </ul>
        </div>
      )}

      <div className={C.ACTIONS}>
        {hasData && r.total > 0 && (
          <button type="button" className={C.ACTION_PRIMARY} onClick={onPdf} title={L.pdfHint} disabled={pdfBusy} aria-busy={pdfBusy}>
            <IconDownload className="size-4 flex-none" />{pdfBusy ? L.pdfBusy : L.pdfButton}
          </button>
        )}
        <button type="button" className={C.ACTION_GHOST} onClick={onReset}>{L.reset}</button>
      </div>
      {hasData && r.total > 0 && <p className={C.SMALL_MUTED + " mt-2"}>{L.pdfHint}</p>}

      <button type="button" className={C.METHOD_BTN} onClick={onMethod} aria-haspopup="dialog">
        <span>{L.methodButton}</span>
        <IconCalculator />
      </button>
      <p className={C.SMALL_MUTED + " mt-3"}>{L.notePrivacy}</p>
    </aside>
  );
}
