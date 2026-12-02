"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/flip";
import * as C from "./home-classes";

/* ==========================================================================
   "Business figures development" bar chart (port of the chart in main.js).
   Data copied from the live site; growth % between consecutive years is
   computed exactly like the original chart. The trend line goes through the
   bars' FINAL tops, measured in plot pixels (layout sizes, not rects: the
   chart is still scaled by its "zoom" reveal), so it follows RTL and resizes.
   ========================================================================== */
const YEARS = ["2018", "2019", "2020", "2021", "2022", "2023", "2024"];
const DATA = [3, 9.8, 3.5, 5.6, 3.8, 7.1, 11.8];
const MAX = 14;
const TICKS = [0, 2, 4, 6, 8, 10, 12, 14];

type Pt = [number, number];

export default function FiguresChart() {
  const chart = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const [trend, setTrend] = useState<{ w: number; h: number; pts: Pt[] } | null>(null);

  useEffect(() => {
    const pl = plot.current!, ch = chart.current!;
    const draw = () => {
      const pw = pl.clientWidth, ph = pl.clientHeight;
      if (!pw) return;
      const pts = [...pl.querySelectorAll<HTMLElement>(".bar")].map((bar, i): Pt => {
        const content = bar.clientHeight - parseFloat(getComputedStyle(bar).paddingBottom);   // minus year strip
        return [bar.offsetLeft + bar.offsetWidth / 2, bar.offsetTop + content * (1 - DATA[i] / MAX)];
      });
      setTrend({ w: pw, h: ph, pts });
    };
    draw();
    const ro = "ResizeObserver" in window ? new ResizeObserver(draw) : null;
    ro?.observe(pl);
    let io: IntersectionObserver | undefined;
    /* class set imperatively: the reveal effect also adds classes to this element */
    if (reducedMotion()) ch.classList.add("is-drawn");
    else {
      io = new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) { ch.classList.add("is-drawn"); obs.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(ch);
    }
    return () => { ro?.disconnect(); io?.disconnect(); };
  }, []);

  return (
    <div className={C.CHART} id="figures-chart" data-reveal="zoom" ref={chart}>
      <div className={C.CHART_AXIS} aria-hidden="true">{TICKS.slice().reverse().map(t => <span key={t}>{t}</span>)}</div>
      <div className={C.CHART_PLOT} ref={plot}>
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
              <div key={i} className={C.BAR} style={{ "--h": `${(v / MAX) * 100}%`, "--i": i }}>
                <div className={C.BAR_COL} role="img" aria-label={`${YEARS[i]}: ${v}`}>{growth}</div>
                <span className={C.BAR_YEAR}>{YEARS[i]}</span>
              </div>
            );
          })}
        </div>
        <svg className={C.CHART_TREND} aria-hidden="true" viewBox={trend ? `0 0 ${trend.w} ${trend.h}` : undefined}>
          {trend && <>
            <polyline className={C.CHART_LINE} pathLength={1} points={trend.pts.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ")} />
            {trend.pts.map(([x, y], i) => <circle key={i} className={C.CHART_POINT} cx={x.toFixed(1)} cy={y.toFixed(1)} r="4.5" style={{ "--i": i }} />)}
          </>}
        </svg>
      </div>
    </div>
  );
}
