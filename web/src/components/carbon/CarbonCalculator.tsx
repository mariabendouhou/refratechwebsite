"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import CarbonEngine, { type Dq, type Library, type Result } from "@/lib/carbon/carbon-engine.js";
import libraryJson from "@/lib/carbon/factors-2026.1.json";
import {
  CARBONATES, COUNTRY, GASES, SECTIONS, SECTION_DEFS, emptyForm, newRow, parseForm, toStudy,
  type Carbonate, type Form, type OrgFields, type Row, type SectionKey,
} from "@/lib/carbon/study";
import type { CarbonLabels } from "./labels";
import * as C from "./classes";
import CarbonReport from "./CarbonReport";
import CarbonMethod from "./CarbonMethod";
import InfoTip from "./InfoTip";
import { IconCalculator } from "@/components/ui/icons";

/* Carbon footprint calculator (implementation guide, docs in tests/carbon and
   src/lib/carbon). Browser-only: the form is kept in localStorage, the engine runs
   on every change; nothing is sent anywhere. All text arrives translated. */

const library = libraryJson as unknown as Library;
const STORAGE_KEY = "co2-study";
const grid = library.grids.find(g => g.iso === COUNTRY)!;
const newId = () => Math.random().toString(36).slice(2, 10);

const SCOPES: { key: "scope1" | "scope2" | "scope3"; sections: SectionKey[] }[] = [
  { key: "scope1", sections: ["stationary", "vehicles", "refrigerants", "process"] },
  { key: "scope2", sections: ["elec"] },
  { key: "scope3", sections: ["materials", "freight", "travel", "waste", "water", "other"] },
];
const HELP: Partial<Record<SectionKey, keyof CarbonLabels>> = {
  stationary: "stationaryHelp", vehicles: "vehiclesHelp", refrigerants: "refrigerantsHelp", process: "processHelp",
  elec: "elecHelp", freight: "freightHelp", other: "otherHelp",
};
const ORG_FIELDS: (keyof OrgFields)[] = ["name", "year", "output", "revenue", "fte", "previousTotal"];
const ORG_LABEL: Record<keyof OrgFields, keyof CarbonLabels> = {
  name: "orgName", year: "year", output: "output", revenue: "revenue", fte: "fte", previousTotal: "previousTotal",
};
/** Profile fields that get an "i" explanation. */
const ORG_TIP: Partial<Record<keyof OrgFields, keyof CarbonLabels>> = { output: "tipOutput", fte: "tipFte", previousTotal: "tipPrevious" };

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

  const { result, fieldErrors } = useMemo(() => {
    const { study, errors } = toStudy(form);
    return { result: CarbonEngine.calculate(study, library), fieldErrors: errors };
  }, [form]);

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

  const reset = () => { if (window.confirm(L.resetConfirm)) setForm(emptyForm()); };

  const lineById = new Map(result.lines.map(l => [l.id, l]));
  // engine and study.ts messages → translated text (anything else is shown as is)
  const ERR: Record<string, string> = {
    "ambiguous separator: write 1234.5 or 1234,5": L.errAmbiguous, "not a number": L.errNaN,
    "negative values are not allowed": L.errNegative, "must be between 0 and 100": L.errRange,
  };
  const tr = (e: string) => ERR[e] ?? e;
  const errorOf = (id: string) => [
    ...fieldErrors.filter(e => e.where === id).map(e => e.error),
    ...(lineById.get(id)?.errors ?? []),
  ].map(tr);
  const sectionName = (s: string) => (s === "wtt-auto" ? L.wttAuto : L[s as SectionKey] ?? s);

  const fill = (str: string, v: Record<string, string>) => str.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const subtitle = [form.org.name.trim(), form.org.year.trim(), fill(L.totalNote, { method: form.scope2Method === "mb" ? L.mb : L.lb })]
    .filter(Boolean).join(" · ");

  return (
    <>
    <div className={C.LAYOUT}>
      <div className={C.STACK}>
        {/* ---------- Profile and method ---------- */}
        <section className={C.CARD} aria-labelledby="co2-profile">
          <h2 className={C.SCOPE_TITLE} id="co2-profile">{L.profileTitle}</h2>
          <div className={C.PROFILE_GRID + " mt-4"}>
            {ORG_FIELDS.map(k => {
              const bad = fieldErrors.some(e => e.where === "org." + k);
              const tip = ORG_TIP[k];
              return (
                <div key={k} className={C.FIELD}>
                  <span className={C.LABEL_ROW}>
                    <label htmlFor={"co2-org-" + k} className={C.LABEL} title={L[ORG_LABEL[k]]}>{L[ORG_LABEL[k]]}</label>
                    {tip && <InfoTip text={L[tip]} field={L[ORG_LABEL[k]]} about={L.infoAbout} />}
                  </span>
                  <input id={"co2-org-" + k} className={C.CONTROL} value={form.org[k]} onChange={e => setOrg(k, e.target.value)}
                    inputMode={k === "name" ? "text" : "decimal"} aria-invalid={bad || undefined} />
                </div>
              );
            })}
          </div>
          <div className={C.LABEL_ROW + " mt-6"}>
            <h3 className={C.SECTION_NAME}>{L.settingsTitle}</h3>
            <InfoTip text={L.tipMethod} field={L.settingsTitle} about={L.infoAbout} />
          </div>
          <div className={C.PROFILE_GRID + " mt-3"}>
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
          </div>
        </section>

        {/* ---------- Scopes 1, 2, 3 ---------- */}
        {SCOPES.map(sc => (
          <section key={sc.key} className={C.CARD} aria-labelledby={"co2-" + sc.key}>
            <h2 className={C.SCOPE_TITLE} id={"co2-" + sc.key}>{L[sc.key]}</h2>
            {sc.sections.map(s => (
              <div key={s} className={C.SECTION_BLOCK}>
                <h3 className={C.SECTION_NAME}>{L[s]}</h3>
                {HELP[s] && <p className={C.HELP}>{L[HELP[s]!]}</p>}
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
          </section>
        ))}
      </div>

      <Results result={result} L={L} nf={nf} form={form}
        profileBad={fieldErrors.some(e => e.where.startsWith("org."))}
        rowErrors={SECTIONS.flatMap(s => form.rows[s].filter(r => r.qty.trim() && errorOf(r.id).length > 0)
          .map(r => ({ id: r.id, text: `${L[s]}: ${errorOf(r.id).join(" · ")}` })))}
        onReset={reset} onMethod={openMethod} fill={fill} />
    </div>
    {result.lines.length > 0 && result.total > 0 && <CarbonReport r={result} L={L} nf={nf} subtitle={subtitle} sectionName={sectionName} onMethod={openMethod} />}
    <CarbonMethod dialogRef={methodRef} L={L} gridNote={fill(L.noteGrid, { value: nf(grid.g_per_kwh, 0), year: String(grid.year) })} />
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
  const factor = factors.find(f => f.id === row.factorId);
  const qtyUnit = kind === "factor" ? (factor ? unitNames[factor.unit] ?? factor.unit : "")
    : kind === "gas" ? "kg" : kind === "process" ? unitNames.tonnes ?? "t" : kind === "elec" ? "kWh" : L.tco2e;
  const bad = errors.length > 0 || undefined;
  // 4-column layout per kind, so each row fills evenly: wide quantity where units are long
  const qtyClass = kind === "factor" || kind === "gas" ? " " + C.WIDE : "";
  const evidenceClass = " " + (kind === "factor" ? C.SPAN_3 : kind === "process" || kind === "manual" ? C.WIDE : C.FILL);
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
          <span className={C.LABEL}>{L.source}</span>
          <select className={C.SELECT} value={row.factorId} onChange={e => onChange({ factorId: e.target.value })}>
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
      {kind === "process" && (
        <label className={C.FIELD + " " + C.WIDE}>
          <span className={C.LABEL}>{L.carbonate}</span>
          <select className={C.SELECT} value={row.carbonate} onChange={e => onChange({ carbonate: e.target.value as Carbonate })}>
            {(Object.keys(CARBONATES) as Carbonate[]).map(c => <option key={c} value={c}>{L[c]}</option>)}
          </select>
        </label>
      )}
      {num(kind === "process" ? L.rawMaterial : L.quantity, qtyUnit, row.qty, "qty", qtyClass)}
      {kind === "process" && num(L.contentPct, "%", row.contentPct, "contentPct", "", L.tipContent)}
      {kind === "process" && num(L.calcinationPct, "%", row.calcinationPct, "calcinationPct", "", L.tipCalcination)}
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
      {errors.length > 0 && <p className={C.ROW_ERROR} role="alert">{errors.join(" · ")}</p>}
      <div className={C.ROW_FOOT}>
        <span>{L.lineResult}: <span className={C.ROW_RESULT}>{t != null && errors.length === 0 ? `${nf(t, 2)} ${L.tco2e}` : "—"}</span></span>
        <button type="button" className={C.REMOVE_BTN} onClick={onRemove}>{L.removeLine}</button>
      </div>
    </div>
  );
}

/* Side panel: headline total by scope, input errors, clear, method button. */
function Results({ result: r, L, nf, form, profileBad, rowErrors, onReset, onMethod, fill }: {
  result: Result; L: CarbonLabels; nf: Nf; form: Form; profileBad: boolean;
  rowErrors: { id: string; text: string }[]; onReset: () => void; onMethod: () => void;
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
        <button type="button" className={C.ACTION_GHOST} onClick={onReset}>{L.reset}</button>
      </div>

      <button type="button" className={C.METHOD_BTN} onClick={onMethod} aria-haspopup="dialog">
        <span>{L.methodButton}</span>
        <IconCalculator />
      </button>
      <p className={C.SMALL_MUTED + " mt-3"}>{L.notePrivacy}</p>
    </aside>
  );
}
