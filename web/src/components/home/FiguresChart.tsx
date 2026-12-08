"use client";

import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/flip";
import * as C from "./home-classes";

/* ==========================================================================
   Revenue bar chart. Data copied from the live site (the unit is not given
   there, so the axis shows the raw figures). The latest year carries the
   accent, the others sit in neutral steps; above each bar, the change vs the
   year before. One entrance: the bars grow together once in view.
   ========================================================================== */
const YEARS = ["2018", "2019", "2020", "2021", "2022", "2023", "2024"];
const DATA = [3, 9.8, 3.5, 5.6, 3.8, 7.1, 11.8];
const MAX = 14;
const TICKS = [0, 2, 4, 6, 8, 10, 12, 14];

export default function FiguresChart({ label }: { label: string }) {
  const chart = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ch = chart.current!;
    /* class set imperatively: the reveal effect also adds classes to this element */
    if (reducedMotion()) { ch.classList.add("is-drawn"); return; }
    const io = new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { ch.classList.add("is-drawn"); obs.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(ch);
    return () => io.disconnect();
  }, []);

  const last = DATA.length - 1;
  return (
    <div className={C.CHART} id="figures-chart" ref={chart} role="figure" aria-label={label}>
      <div className={C.CHART_AXIS} aria-hidden="true">{TICKS.slice().reverse().map(t => <span key={t}>{t}</span>)}</div>
      <div className={C.CHART_PLOT}>
        <div className={C.CHART_GRID} aria-hidden="true">{TICKS.map(t => <i key={t} />)}</div>
        <div className={C.CHART_BARS}>
          {DATA.map((v, i) => {
            let growth = null;
            if (i > 0) {
              const pct = ((v - DATA[i - 1]) / DATA[i - 1] * 100).toFixed(1);
              const up = parseFloat(pct) >= 0;
              growth = <span className={up ? C.BAR_GROWTH_UP : C.BAR_GROWTH_DOWN}>{(up ? "+" : "") + pct + "%"}</span>;
            }
            return (
              <div key={i} className={C.BAR} style={{ "--h": `${(v / MAX) * 100}%` }}>
                <div className={i === last ? C.BAR_COL_NOW : C.BAR_COL} role="img" aria-label={`${YEARS[i]}: ${v}`}>{growth}</div>
                <span className={C.BAR_YEAR}>{YEARS[i]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
