"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { CONTAINER } from "@/components/ui/shared";
import { STATS_TITLE_TEXT } from "./home-classes";

export type SectorPanel = { id: string; name: string; summary: string; img: string; href: string };

/* ==========================================================================
   HOME — fields of activity as scroll-driven photo panels (CSS: .sx-* in globals.css).
   Desktop, motion allowed: the section pins under the header. While it enters,
   the row widens from the content width to the full viewport; while it stays
   pinned, the open panel slides from the first field to the last as you scroll.
   Every value follows the scroll position (no timed animation), so it is as
   fast or slow as the visitor's own scrolling.
   Tablet, phone or reduced motion: a plain grid, every summary shown.
   ========================================================================== */
const GROW = 1.9;      // extra share of the row the open panel takes
const EDGE = 12;       // px left at each side when the row is full width
const HOLD_START = 0.22; // share of the pinned scroll that keeps the first field open, so it can be read
const HOLD_END = 0.12;   // same for the last field before the section leaves

export default function SectorPanels({ title, panels }: { title: string; panels: SectorPanel[] }) {
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sec = root.current!, ul = list.current!;
    /* read the panels each frame, not once: a reorder (hot reload, new order) keeps the old elements */
    const panelsNow = () => [...ul.children] as HTMLElement[];
    const mq = matchMedia("(min-width: 1025px) and (prefers-reduced-motion: no-preference)");
    let raf = 0;

    const clear = () => {
      ul.style.removeProperty("--sx-inset"); ul.style.removeProperty("--sx-r");
      panelsNow().forEach(li => { li.style.removeProperty("flex-grow"); li.style.removeProperty("--o"); li.style.removeProperty("--w"); });
    };
    const frame = () => {
      raf = 0;
      if (!mq.matches) { clear(); return; }
      const vh = innerHeight, top = parseFloat(getComputedStyle(sec.querySelector(".sx-sticky")!).top) || 0;
      const r = sec.getBoundingClientRect();
      // 1. widen: from the content edge to EDGE px while the section top travels 70% of the viewport
      const enter = Math.min(1, Math.max(0, 1 - (r.top - top) / (vh * 0.7)));
      const h = head.current!.firstElementChild!.getBoundingClientRect(); // the title spans the content box
      const inset = h.left + (EDGE - h.left) * enter;
      ul.style.setProperty("--sx-inset", inset.toFixed(1) + "px");
      ul.style.setProperty("--sx-r", (16 - 4 * enter).toFixed(1) + "px");
      // 2. open panel: follows the pinned scroll, 0 → last
      const span = sec.offsetHeight - (vh - top);
      const raw = (top - r.top) / Math.max(1, span);
      const p = Math.min(1, Math.max(0, (raw - HOLD_START) / (1 - HOLD_START - HOLD_END)));
      const items = panelsNow();
      const pos = p * (items.length - 1);
      items.forEach((li, i) => {
        const w = Math.max(0, 1 - Math.abs(pos - i));      // 1 when this panel is the open one
        li.style.flexGrow = (1 + GROW * w).toFixed(3);
        li.style.setProperty("--o", Math.max(0, w * 2 - 1).toFixed(3)); // summary shows in the last half
        li.style.setProperty("--w", w.toFixed(3));                       // 1 = open: full brightness
      });
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    addEventListener("scroll", tick, { passive: true });
    addEventListener("resize", tick);
    mq.addEventListener("change", tick);
    return () => {
      removeEventListener("scroll", tick); removeEventListener("resize", tick); mq.removeEventListener("change", tick);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="sx-scroll" ref={root} aria-labelledby="sectors-title">
      <div className="sx-sticky">
        <div className={CONTAINER + " sx-head"} ref={head}>
          <h2 className={STATS_TITLE_TEXT} id="sectors-title">{title}</h2>
        </div>
        <ul className="sx-panels" ref={list}>
          {panels.map(s => (
            <li key={s.id} className="sx-panel">
              <Link className="sx-panel__link" href={s.href}>
                <Image className="sx-panel__img" src={s.img} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 60vw" />
                <span className="sx-panel__body">
                  <span className="sx-panel__name">{s.name}</span>
                  <span className="sx-panel__more">{s.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
