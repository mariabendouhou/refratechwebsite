"use client";
import { useState } from "react";
import type { Result } from "@/lib/carbon/carbon-engine.js";
import { SECTION_DEFS, type SectionKey } from "@/lib/carbon/study";
import type { CarbonLabels } from "./labels";
import * as C from "./classes";
import { IconCalculator } from "@/components/ui/icons";

/* The results report under the calculator: headline tiles, scope split, ranked
   sources, both Scope 2 methods, data quality and a detail table.
   Colours (dataviz method, validated with validate_palette.js on #fff):
   - scopes: categorical slots 1–3 (all-pairs CVD ΔE ≥ 12.6); two sit under 3:1
     on white, so every mark has a visible label and the table repeats the data;
   - data quality: a one-hue gray ordinal ramp (Estimated → Measured). */

const SCOPE_COLOR = { 1: "#257de0", 2: "#f47230", 3: "#00b894" } as const;
const DQ_COLOR = { E: "#a9a9b1", C: "#6b6b75", M: "#2e2e35" } as const;
type Scope = 1 | 2 | 3;

type Tip = { x: number; y: number; title: string; value: string } | null;
type Nf = (v: number, d?: number) => string;

const scopeOf = (section: string): Scope => (section === "wtt-auto" ? 3 : SECTION_DEFS[section as SectionKey]?.scope ?? 3);

/** Full report of a calculated footprint; only rendered when there is data. */
export default function CarbonReport({ r, L, nf, subtitle, sectionName, onMethod }: {
  r: Result; L: CarbonLabels; nf: Nf; subtitle: string; sectionName: (s: string) => string; onMethod: () => void;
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
    i.changeOnPrevPct != null && { label: L.change, value: (i.changeOnPrevPct > 0 ? "+" : "") + nf(i.changeOnPrevPct) + "%" },
  ].filter(Boolean) as { label: string; value: string }[];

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
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className={C.SCOPE_TITLE} id="co2-report">{L.reportTitle}</h2>
          {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
        </div>
        <button type="button" className={C.ACTION_GHOST + " inline-flex items-center gap-2"} onClick={onMethod} aria-haspopup="dialog">
          <IconCalculator className="size-4 flex-none text-red" />
          {L.methodButton}
        </button>
      </header>

      {/* ---------- Headline tiles ---------- */}
      <div className={C.TILES}>
        <div className={C.TILE + " " + C.TILE_HERO}>
          <p className={C.TILE_LABEL + " text-text-inv-muted"}>{L.total}</p>
          <p className={C.TILE_VALUE + " text-[2.25rem]"}>{nf(total)}</p>
          <p className="text-sm text-text-inv-muted">{L.tco2e} · {L.uncertainty} ±{nf(r.uncertaintyPct, 0)}%</p>
        </div>
        {scopes.map(sc => (
          <div key={sc.s} className={C.TILE}>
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
              {dq.map(d => <span key={d.k} className={C.SEG} style={{ flexGrow: d.t, background: DQ_COLOR[d.k] }} {...hover(d.name, tval(d.t))} />)}
            </div>
            <ul className={C.LEGEND}>
              {dq.map(d => (
                <li key={d.k}><span className={C.SWATCH} style={{ background: DQ_COLOR[d.k] }} aria-hidden="true" />{d.name}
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
                <div key={x.label}><dt className="text-xs text-text-muted">{x.label}</dt><dd className="font-heading text-xl font-semibold tabular-nums mt-1">{x.value}</dd></div>
              ))}
            </dl>
          </div>
        )}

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
      </div>

      {tip && (
        <div className={C.TOOLTIP} style={{ left: tip.x, top: tip.y }} role="presentation">
          <strong className="block">{tip.title}</strong>
          <span className="tabular-nums">{tip.value}</span>
        </div>
      )}
    </section>
  );
}
