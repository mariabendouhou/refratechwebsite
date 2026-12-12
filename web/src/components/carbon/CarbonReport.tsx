"use client";
import { useState } from "react";
import type { Result } from "@/lib/carbon/carbon-engine.js";
import { GHG_CATS, SECTION_DEFS, cbam as cbamOf, reductionPlan, type Categories, type TargetPath, type Screen, type SectionKey } from "@/lib/carbon/study";
import type { CarbonLabels } from "./labels";
import * as C from "./classes";
import { IconCalculator, IconDownload } from "@/components/ui/icons";
import { LOGO_HORIZONTAL } from "@/content/site";

/* The results report under the calculator: headline tiles, scope split, ranked
   sources, both Scope 2 methods, data quality, the CBAM intensities per tonne, a
   reduction plan, the detail tables and the lines counted with the user's own factors.
   Colours (dataviz method, validated with validate_palette.js on #fff):
   - scopes: categorical slots 1–3 (all-pairs CVD ΔE ≥ 12.6); two sit under 3:1
     on white, so every mark has a visible label and the table repeats the data;
   - data quality: a one-hue gray ordinal ramp (Estimated → Measured).
   "Download PDF" prints this section alone (globals.css, html[data-print="co2"]):
   the print-only header and notes below turn it into a stand-alone document. */

const SCOPE_COLOR = { 1: "#257de0", 2: "#f47230", 3: "#00b894" } as const;
const DQ_COLOR = { E: "#a9a9b1", C: "#6b6b75", M: "#2e2e35" } as const;
type Scope = 1 | 2 | 3;

type Tip = { x: number; y: number; title: string; value: string } | null;
type Nf = (v: number, d?: number) => string;

const trendOf = (v: number) => (v < 0 ? "down" : v > 0 ? "up" : undefined);
const scopeOf = (section: string): Scope => (section === "wtt-auto" ? 3 : SECTION_DEFS[section as SectionKey]?.scope ?? 3);

/** Full report of a calculated footprint; only rendered when there is data. */
export default function CarbonReport({ r, L, nf, subtitle, sectionName, onMethod, onPdf, pdfBusy, printDate, printNotes, categories, screening, baseChange, ownLines, cbam, plan, planPct, onPlanPct, target }: {
  /** Lines counted with the visitor's own factor (names translated), the CBAM view (null: no tonnage), the reduction plan. */
  ownLines: { id: string; section: string; factor: string; unit: string; ef: string; source: string }[];
  cbam: ReturnType<typeof cbamOf>;
  plan: ReturnType<typeof reductionPlan>;
  /** The visitor's own expected saving by section (% text) and its setter. */
  planPct: Record<string, string>; onPlanPct: (section: string, v: string) => void;
  /** The reduction target and its path (null: no target entered). */
  target: TargetPath | null;
  r: Result; L: CarbonLabels; nf: Nf; subtitle: string; sectionName: (s: string) => string; onMethod: () => void;
  /** The same total by Scope 3 category and ISO 14064-1 category, the screening answers, and the change since the base year. */
  categories: Categories; screening: Record<string, Screen>; baseChange: { label: string; value: string; trend?: string } | null;
  /** Builds and downloads the PDF (CarbonCalculator, pdf.ts); `pdfBusy` while it runs. */
  onPdf: () => void;
  pdfBusy: boolean;
  /** Shown only in the PDF: the date it was made, and the sources and limits. */
  printDate: string; printNotes: string[];
}) {
  const [tip, setTip] = useState<Tip>(null);
  const total = r.total;
  const pct = (v: number) => (total > 0 ? (v / total) * 100 : 0);
  const scopes: { s: Scope; name: string; t: number }[] = [
    { s: 1, name: L.scope1Short, t: r.byScope[1] },
    { s: 2, name: L.scope2Short, t: r.byScope[2] },
    { s: 3, name: L.scope3Short, t: r.byScope[3] },
  ];
  const sources = r.hotspots.filter(h => h.t > 0).map(h => ({ ...h, scope: scopeOf(h.section), name: sectionName(h.section) }));
  const maxSource = Math.max(...sources.map(s => s.t), 0);
  const s2max = Math.max(r.scope2.lb, r.scope2.mb, 0);
  const dq = (["M", "C", "E"] as const).map(k => ({ k, name: L[`dq${k}`], t: r.dq[k] })).filter(d => d.t > 0);
  const i = r.intensity;
  const intensities = [
    i.perUnit_kg != null && { label: L.perTonne, value: nf(i.perUnit_kg) },
    i.perMillionRevenue_t != null && { label: L.perRevenue, value: nf(i.perMillionRevenue_t, 2) },
    i.perFTE_t != null && { label: L.perFte, value: nf(i.perFTE_t, 2) },
    i.changeOnPrevPct != null && { label: L.change, value: (i.changeOnPrevPct > 0 ? "+" : "") + nf(i.changeOnPrevPct) + "%", trend: trendOf(i.changeOnPrevPct) },
    baseChange,
  ].filter(Boolean) as { label: string; value: string; trend?: string }[];
  const iso = ([1, 2, 3, 4, 5, 6] as const).map(n => ({ n, name: L[`iso${n}`], t: categories.iso[n] }));
  // screening status of a category; `kind` colours it in the PDF
  const status = (n: number): { kind: "counted" | "na" | "todo" | "none"; text: string } => {
    if ((categories.ghg[n] ?? 0) > 0) return { kind: "counted", text: L.screenCounted };
    const sc = screening[n];
    if (sc?.status === "na") return { kind: "na", text: L.screenNa + (sc.reason.trim() ? `: ${sc.reason.trim()}` : "") };
    return sc?.status === "todo" ? { kind: "todo", text: L.screenTodo } : { kind: "none", text: L.screenNotAssessed };
  };
  const cat = (n: number) => L[`cat${n}` as keyof CarbonLabels];
  const pre = !!cbam && cbam.precursors > 0;   // CBAM precursors entered: their own column

  // hover / focus tooltip: positioned in the report box
  const show = (e: React.MouseEvent | React.FocusEvent, title: string, value: string) => {
    const box = (e.currentTarget as HTMLElement).closest("[data-report]")!.getBoundingClientRect();
    const at = "clientX" in e ? { x: e.clientX, y: e.clientY } : (() => {
      const b = (e.currentTarget as HTMLElement).getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top };
    })();
    setTip({ x: at.x - box.left, y: at.y - box.top, title, value });
  };
  const hover = (title: string, value: string) => ({
    onMouseMove: (e: React.MouseEvent) => show(e, title, value),
    onFocus: (e: React.FocusEvent) => show(e, title, value),
    onMouseLeave: () => setTip(null),
    onBlur: () => setTip(null),
    tabIndex: 0,
    "aria-label": `${title}: ${value}`,
  });
  const tval = (t: number) => `${nf(t)} ${L.tco2e} · ${nf(pct(t), 1)}%`;

  return (
    <section className={C.REPORT} data-report="" aria-labelledby="co2-report">
      {/* ---------- PDF only: letterhead ---------- */}
      <div className={C.PRINT_HEAD} data-pdf-show="flex">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, sized by CSS */}
        <img src={LOGO_HORIZONTAL} alt="REFRATECH" width={161} height={32} className="h-8 w-auto" />
        <span className="text-sm text-text-inv-muted">{L.pdfDate} {printDate}</span>
      </div>

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className={C.SCOPE_TITLE} id="co2-report">{L.reportTitle}</h2>
          {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap gap-3 print:hidden" data-pdf-hide="">
          <button type="button" className={C.ACTION_GHOST + " inline-flex items-center gap-2"} onClick={onMethod} aria-haspopup="dialog">
            <IconCalculator className="size-4 flex-none text-red" />
            {L.methodButton}
          </button>
          <button type="button" className={C.ACTION_PRIMARY} onClick={onPdf} title={L.pdfHint} disabled={pdfBusy} aria-busy={pdfBusy}>
            <IconDownload className="size-4 flex-none" />
            {pdfBusy ? L.pdfBusy : L.pdfButton}
          </button>
        </div>
      </header>

      {/* ---------- Headline tiles ---------- */}
      <div className={C.TILES}>
        <div className={C.TILE + " " + C.TILE_HERO}>
          <p className={C.TILE_LABEL + " text-text-inv-muted"}>{L.total}</p>
          <p className={C.TILE_VALUE + " text-[2.25rem]"}>{nf(total)}</p>
          <p className="text-sm text-text-inv-muted">{L.tco2e} · {L.uncertainty} ±{nf(r.uncertaintyPct, 0)}%</p>
        </div>
        {scopes.map(sc => (
          <div key={sc.s} className={C.TILE} data-tile="" style={{ "--sc": SCOPE_COLOR[sc.s] } as React.CSSProperties}>
            <p className={C.TILE_LABEL}><span className={C.SWATCH} style={{ background: SCOPE_COLOR[sc.s] }} aria-hidden="true" />{sc.name}</p>
            <p className={C.TILE_VALUE}>{nf(sc.t)}</p>
            <p className="text-sm text-text-muted">{L.tco2e} · {nf(pct(sc.t), 0)}%</p>
          </div>
        ))}
      </div>

      <div className={C.CHART_GRID}>
        {/* ---------- Scope split: one segmented bar ---------- */}
        <figure className={C.CHART_CARD + " " + C.CHART_FULL}>
          <figcaption className={C.CHART_TITLE}>{L.byScope}</figcaption>
          <div className={C.SEG_BAR} role="img" aria-label={scopes.map(sc => `${sc.name} ${nf(pct(sc.t), 0)}%`).join(", ")}>
            {scopes.filter(sc => sc.t > 0).map(sc => (
              <span key={sc.s} className={C.SEG} style={{ flexGrow: sc.t, background: SCOPE_COLOR[sc.s] }} {...hover(sc.name, tval(sc.t))} />
            ))}
          </div>
          <ul className={C.LEGEND}>
            {scopes.map(sc => (
              <li key={sc.s}><span className={C.SWATCH} style={{ background: SCOPE_COLOR[sc.s] }} aria-hidden="true" />{sc.name}
                <strong className="ms-1 text-text tabular-nums">{nf(pct(sc.t), 0)}%</strong></li>
            ))}
          </ul>
        </figure>

        {/* ---------- Ranked sources, coloured by their scope ---------- */}
        <figure className={C.CHART_CARD + " " + C.CHART_FULL}>
          <figcaption className={C.CHART_TITLE}>{L.bySource}</figcaption>
          <ul className="grid gap-3">
            {sources.map(s => (
              <li key={s.section} className={C.HBAR_ROW}>
                <span className={C.HBAR_NAME} title={s.name}>{s.name}</span>
                <span className={C.HBAR_TRACK}>
                  <span className={C.HBAR} style={{ width: `${maxSource ? (s.t / maxSource) * 100 : 0}%`, background: SCOPE_COLOR[s.scope] }}
                    {...hover(s.name, tval(s.t))} />
                </span>
                <span className={C.HBAR_VALUE}>{nf(s.t)} <span className="text-text-muted font-normal">· {nf(s.pct, 0)}%</span></span>
              </li>
            ))}
          </ul>
          <ul className={C.LEGEND + " mt-4"}>
            {scopes.map(sc => <li key={sc.s}><span className={C.SWATCH} style={{ background: SCOPE_COLOR[sc.s] }} aria-hidden="true" />{sc.name}</li>)}
          </ul>
        </figure>

        {/* ---------- Scope 2, both methods ---------- */}
        {s2max > 0 && (
          <figure className={C.CHART_CARD}>
            <figcaption className={C.CHART_TITLE}>{L.scope2Compare}</figcaption>
            <ul className="grid gap-3">
              {[{ name: L.lb, t: r.scope2.lb }, { name: L.mb, t: r.scope2.mb }].map(m => (
                <li key={m.name} className={C.HBAR_ROW}>
                  <span className={C.HBAR_NAME}>{m.name}</span>
                  <span className={C.HBAR_TRACK}>
                    <span className={C.HBAR} style={{ width: `${(m.t / s2max) * 100}%`, background: SCOPE_COLOR[2] }} {...hover(m.name, `${nf(m.t)} ${L.tco2e}`)} />
                  </span>
                  <span className={C.HBAR_VALUE}>{nf(m.t)}</span>
                </li>
              ))}
            </ul>
            <p className={C.SMALL_MUTED + " mt-3"}>{L.scope2Note}</p>
          </figure>
        )}

        {/* ---------- Data quality ---------- */}
        {total > 0 && (
          <figure className={C.CHART_CARD}>
            <figcaption className={C.CHART_TITLE}>{L.dqMix}</figcaption>
            <div className={C.SEG_BAR} role="img" aria-label={dq.map(d => `${d.name} ${nf(pct(d.t), 0)}%`).join(", ")}>
              {dq.map(d => <span key={d.k} className={C.SEG} data-dq={d.k} style={{ flexGrow: d.t, background: DQ_COLOR[d.k] }} {...hover(d.name, tval(d.t))} />)}
            </div>
            <ul className={C.LEGEND}>
              {dq.map(d => (
                <li key={d.k}><span className={C.SWATCH} data-dq={d.k} style={{ background: DQ_COLOR[d.k] }} aria-hidden="true" />{d.name}
                  <strong className="ms-1 text-text tabular-nums">{nf(pct(d.t), 0)}%</strong></li>
              ))}
            </ul>
            <p className={C.SMALL_MUTED + " mt-3"}>{L.dqNote}</p>
          </figure>
        )}

        {/* ---------- Intensities ---------- */}
        {intensities.length > 0 && (
          <div className={C.CHART_CARD + " " + C.CHART_FULL}>
            <h3 className={C.CHART_TITLE}>{L.intensities}</h3>
            <dl className={C.INTENSITY_GRID}>
              {intensities.map(x => (
                <div key={x.label}><dt className="text-xs text-text-muted">{x.label}</dt><dd className="font-heading text-xl font-semibold tabular-nums mt-1" data-trend={x.trend}>{x.value}</dd></div>
              ))}
            </dl>
          </div>
        )}

        {/* ---------- Embedded emissions per tonne, CBAM method ---------- */}
        {cbam && (
          <div className={C.CHART_CARD + " " + C.CHART_FULL}>
            <h3 className={C.CHART_TITLE}>{L.cbamTitle}</h3>
            <div className="overflow-x-auto">
              <table className={C.TABLE}>
                <thead><tr><th>{L.productName}</th><th className="text-end">{L.colTonnes}</th><th className="text-end">{L.cbamDirect}</th><th className="text-end">{L.cbamIndirect}</th>{pre && <th className="text-end">{L.cbamPrecursors}</th>}<th className="text-end">{pre ? L.total : L.cbamTotal}</th></tr></thead>
                <tbody>
                  {cbam.products.map(p => (
                    <tr key={p.id}><td>{p.name || "—"}</td><td className="text-end tabular-nums">{nf(p.tonnes, 0)}</td>
                      <td className="text-end tabular-nums">{nf(p.direct, 3)}</td><td className="text-end tabular-nums">{nf(p.indirect, 3)}</td>
                      {pre && <td className="text-end tabular-nums">{nf(p.precursors, 3)}</td>}
                      <td className="text-end tabular-nums">{nf(p.direct + p.indirect + p.precursors, 3)}</td></tr>
                  ))}
                </tbody>
                <tfoot><tr><td>{L.siteAverage}</td><td className="text-end tabular-nums">{nf(cbam.tonnes, 0)}</td>
                  <td className="text-end tabular-nums">{nf(cbam.direct / cbam.tonnes, 3)}</td><td className="text-end tabular-nums">{nf(cbam.indirect / cbam.tonnes, 3)}</td>
                  {pre && <td className="text-end tabular-nums">{nf(cbam.precursors / cbam.tonnes, 3)}</td>}
                  <td className="text-end tabular-nums">{nf((cbam.direct + cbam.indirect + cbam.precursors) / cbam.tonnes, 3)}</td></tr></tfoot>
              </table>
            </div>
            <p className={C.SMALL_MUTED + " mt-3"}>{L.cbamUnit}. {cbam.products.length > 1 ? (cbam.byShare ? L.cbamByShare : L.cbamByMass) + " " : ""}{L.cbamNote} {L.cbamGases}</p>
          </div>
        )}

        {/* ---------- Reduction plan: the largest sources first ---------- */}
        {plan.steps.length > 0 && (
          <div className={C.CHART_CARD + " " + C.CHART_FULL}>
            <h3 className={C.CHART_TITLE}>{L.planTitle}</h3>
            <div className="overflow-x-auto">
              <table className={C.TABLE}>
                <thead><tr><th>{L.source}</th><th>{L.colAction}</th><th className="text-end normal-case!">{L.tco2e}</th><th className="text-end">{L.colSaving}</th></tr></thead>
                <tbody>
                  {plan.steps.map(s => (
                    <tr key={s.section}><td>{sectionName(s.section)}</td><td className="whitespace-normal!">{L[s.action as keyof CarbonLabels]}</td>
                      <td className="text-end tabular-nums">{nf(s.t, 2)}</td><td className="text-end tabular-nums whitespace-nowrap">
                        <span dir="ltr">−{nf(s.saved, 2)} <span className="text-text-muted hidden print:inline" data-pdf-show="inline">({nf(s.pct, 0)}%)</span></span>
                        <span className="ms-2 inline-flex items-center gap-1 print:hidden" data-pdf-hide="">
                          <input className={C.CONTROL + " w-16! min-w-0 min-h-9! px-2! py-1! text-end"} inputMode="decimal" value={planPct[s.section] ?? ""} placeholder={String(s.usual)}
                            aria-label={`${L.planPctLabel}: ${sectionName(s.section)}`} onChange={e => onPlanPct(s.section, e.target.value)} />%
                        </span>
                      </td></tr>
                  ))}
                </tbody>
                <tfoot><tr><td colSpan={2}>{L.planAfter}</td><td className="text-end tabular-nums">{nf(plan.after, 2)}</td>
                  <td className="text-end tabular-nums whitespace-nowrap"><span dir="ltr">−{nf(plan.saved, 2)} <span className="text-text-muted">({nf(pct(plan.saved), 0)}%)</span></span></td></tr></tfoot>
              </table>
            </div>
            <p className={C.SMALL_MUTED + " mt-3"}>{L.planHelp} <span className="print:hidden" data-pdf-hide="">{L.planEditHint}</span></p>
          </div>
        )}

        {/* ---------- Reduction target: linear path from the base year ---------- */}
        {target && (() => {
          const tg = target, fillIn = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
          const status = tg.total <= tg.end ? { ok: true, text: fillIn(L.targetReached, { year: String(tg.year ?? "") }) }
            : tg.ceiling == null || tg.year == null ? null
            : tg.total <= tg.ceiling ? { ok: true, text: fillIn(L.targetOnTrack, { year: String(tg.year), ceiling: nf(tg.ceiling, 2) }) }
            : { ok: false, text: fillIn(L.targetOffTrack, { year: String(tg.year), ceiling: nf(tg.ceiling, 2), over: nf(tg.total - tg.ceiling, 2) }) };
          const tiles = [
            { label: fillIn(L.targetEnd, { year: String(tg.targetYear) }), value: nf(tg.end, 2) },
            { label: L.targetPerYear, value: nf(tg.perYear, 2) },
            { label: fillIn(L.targetGap, { year: String(tg.year ?? tg.baseYear) }), value: nf(tg.gap, 2) },
            ...(tg.coveragePct != null ? [{ label: L.targetCoverage, value: nf(Math.min(tg.coveragePct, 999), 0) + "%" }] : []),
          ];
          // chart geometry: years on x (always left to right), tonnes from 0 on y
          const W = 900, H = 200, X0 = 56, X1 = W - 8, Y0 = 10, Y1 = H - 26;
          const lastYear = Math.max(tg.targetYear, tg.year ?? tg.targetYear), firstYear = Math.min(tg.baseYear, tg.year ?? tg.baseYear);
          const top = Math.max(tg.baseTotal, tg.total), step = 10 ** Math.floor(Math.log10(top)) / 2;
          const maxY = Math.ceil(top * 1.05 / step) * step;   // a round top value
          const x = (yr: number) => X0 + (X1 - X0) * (yr - firstYear) / Math.max(1, lastYear - firstYear);
          const y = (t: number) => Y1 - (Y1 - Y0) * t / maxY;
          const pts = tg.path.map(p => `${x(p.year)},${y(p.ceiling)}`).join(" ");
          const years = [...new Set([firstYear, tg.year, lastYear].filter((v): v is number => v != null))];
          return (
            <div className={C.CHART_CARD + " " + C.CHART_FULL}>
              <h3 className={C.CHART_TITLE}>{L.targetTitle}</h3>
              <dl className={C.INTENSITY_GRID}>
                {tiles.map(t => (
                  <div key={t.label}><dt className="text-xs text-text-muted">{t.label}</dt><dd className="font-heading text-xl font-semibold tabular-nums mt-1">{t.value}</dd></div>
                ))}
              </dl>
              {status && <p className="mt-4 text-sm font-semibold" data-target={status.ok ? "on" : "off"}>{status.ok ? "✓ " : "▲ "}{status.text}</p>}
              <figure className="mt-4">
                <figcaption className="text-xs text-text-muted">{L.targetPath}</figcaption>
                <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full h-auto text-text-muted" style={{ direction: "ltr" }} role="img"
                  aria-label={`${L.targetPath}: ${tg.baseYear} ${nf(tg.baseTotal, 2)} → ${tg.targetYear} ${nf(tg.end, 2)}${tg.year != null ? `; ${tg.year} ${nf(tg.total, 2)}` : ""}`}>
                  {[0, maxY / 2, maxY].map(v => <line key={v} x1={X0} x2={X1} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.25} strokeWidth={1} />)}
                  {[0, maxY / 2, maxY].map(v => <text key={v} x={X0 - 6} y={y(v) + 4} textAnchor="end" fontSize={11} fill="currentColor">{nf(v, 0)}</text>)}
                  {years.map(yr => <text key={yr} x={x(yr)} y={H - 8} textAnchor={yr === firstYear ? "start" : yr === lastYear ? "end" : "middle"} fontSize={11} fill="currentColor">{yr}</text>)}
                  <polyline points={pts} fill="none" stroke={DQ_COLOR.C} strokeWidth={2} strokeLinejoin="round" />
                  {tg.path.map(p => (
                    <circle key={p.year} cx={x(p.year)} cy={y(p.ceiling)} r={10} fill="transparent"
                      {...hover(String(p.year), `${nf(p.ceiling, 2)} ${L.tco2e}`)} />
                  ))}
                  {tg.year != null && (
                    <circle cx={x(tg.year)} cy={y(tg.total)} r={5} fill={SCOPE_COLOR[1]} stroke="#fff" strokeWidth={2}
                      {...hover(`${L.targetActual} (${tg.year})`, `${nf(tg.total, 2)} ${L.tco2e}`)} />
                  )}
                </svg>
                <ul className={C.LEGEND}>
                  <li><span className={C.SWATCH} style={{ background: DQ_COLOR.C }} aria-hidden="true" />{L.targetPathLegend}</li>
                  {tg.year != null && <li><span className={C.SWATCH + " rounded-full"} style={{ background: SCOPE_COLOR[1] }} aria-hidden="true" />{L.targetActual}</li>}
                </ul>
              </figure>
              <p className={C.SMALL_MUTED + " mt-3"}>{fillIn(L.targetNote, { base: nf(tg.baseTotal, 2), baseYear: String(tg.baseYear), end: nf(tg.end, 2),
                targetYear: String(tg.targetYear), pct: nf(tg.pct, 0), compound: nf(tg.compoundPct, 1) })}</p>
            </div>
          );
        })()}

        {/* ---------- Table view (same data as the charts) ---------- */}
        <div className={C.CHART_CARD + " " + C.CHART_FULL}>
          <h3 className={C.CHART_TITLE}>{L.detailTable}</h3>
          <div className="overflow-x-auto">
            <table className={C.TABLE}>
              <thead><tr><th>{L.source}</th><th>{L.colScope}</th><th className="text-end normal-case!">{L.tco2e}</th><th className="text-end">{L.colShare}</th></tr></thead>
              <tbody>
                {sources.map(s => (
                  <tr key={s.section}>
                    <td>{s.name}</td>
                    <td><span className={C.SWATCH} style={{ background: SCOPE_COLOR[s.scope] }} aria-hidden="true" />{scopes[s.scope - 1].name}</td>
                    <td className="text-end tabular-nums">{nf(s.t, 2)}</td>
                    <td className="text-end tabular-nums">{nf(s.pct, 1)}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={2}>{L.total}</td><td className="text-end tabular-nums">{nf(total, 2)}</td><td className="text-end tabular-nums">100%</td></tr></tfoot>
            </table>
          </div>
        </div>

        {/* ---------- ISO 14064-1:2018 categories (same total) ---------- */}
        <div className={C.CHART_CARD + " " + C.CHART_FULL}>
          <h3 className={C.CHART_TITLE}>{L.isoTitle}</h3>
          <div className="overflow-x-auto">
            <table className={C.TABLE}>
              <thead><tr><th>{L.colCategory}</th><th className="text-end normal-case!">{L.tco2e}</th><th className="text-end">{L.colShare}</th></tr></thead>
              <tbody>
                {iso.map(c => (
                  <tr key={c.n}><td>{c.name}</td><td className="text-end tabular-nums">{nf(c.t, 2)}</td><td className="text-end tabular-nums">{nf(pct(c.t), 1)}%</td></tr>
                ))}
              </tbody>
              <tfoot><tr><td>{L.total}</td><td className="text-end tabular-nums">{nf(total, 2)}</td><td className="text-end tabular-nums">100%</td></tr></tfoot>
            </table>
          </div>
          <p className={C.SMALL_MUTED + " mt-3"}>{L.isoNote}</p>
        </div>

        {/* ---------- Scope 3: the 15 GHG Protocol categories and their screening ---------- */}
        <div className={C.CHART_CARD + " " + C.CHART_FULL}>
          <h3 className={C.CHART_TITLE}>{L.ghgTitle}</h3>
          <div className="overflow-x-auto">
            <table className={C.TABLE}>
              <thead><tr><th>{L.colCategory}</th><th>{L.colStatus}</th><th className="text-end normal-case!">{L.tco2e}</th></tr></thead>
              <tbody>
                {GHG_CATS.map(n => (
                  <tr key={n}><td>{cat(n)}</td><td><span data-status={status(n).kind}>{status(n).text}</span></td><td className="text-end tabular-nums">{(categories.ghg[n] ?? 0) > 0 ? nf(categories.ghg[n], 2) : "—"}</td></tr>
                ))}
                {(categories.ghg[0] ?? 0) > 0 && (
                  <tr><td>{L.cat0}</td><td><span data-status="counted">{L.screenCounted}</span></td><td className="text-end tabular-nums">{nf(categories.ghg[0], 2)}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ---------- Lines counted with the user's own factors ---------- */}
        {ownLines.length > 0 && (
          <div className={C.CHART_CARD + " " + C.CHART_FULL}>
            <h3 className={C.CHART_TITLE}>{L.ownTitle}</h3>
            <div className="overflow-x-auto">
              <table className={C.TABLE}>
                <thead><tr><th>{L.source}</th><th>{L.colReplaces}</th><th className="text-end">{L.colFactor}</th><th>{L.colFrom}</th></tr></thead>
                <tbody>
                  {ownLines.map(o => (
                    <tr key={o.id}><td>{o.section}</td><td>{o.factor}</td><td className="text-end tabular-nums">{o.ef}{o.unit && <span className="text-text-muted"> /{o.unit}</span>}</td><td>{o.source}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={C.SMALL_MUTED + " mt-3"}>{L.ownNote}</p>
          </div>
        )}
      </div>

      {/* ---------- PDF only: sources and limits ---------- */}
      <footer className={C.PRINT_NOTES} data-pdf-show="block">
        <h3 className="font-semibold text-text mb-2">{L.notesTitle}</h3>
        <ul className="list-disc ps-5 grid gap-1">
          {printNotes.map(n => <li key={n}>{n}</li>)}
        </ul>
        <p className="mt-3 font-semibold text-text">{L.noteScreening}</p>
      </footer>

      {tip && (
        <div className={C.TOOLTIP + " print:hidden"} data-pdf-hide="" style={{ left: tip.x, top: tip.y }} role="presentation">
          <strong className="block">{tip.title}</strong>
          <span className="tabular-nums">{tip.value}</span>
        </div>
      )}
    </section>
  );
}
