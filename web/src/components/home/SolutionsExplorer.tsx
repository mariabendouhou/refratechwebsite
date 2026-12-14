"use client";

import { useEffect, useRef, useState } from "react";
import { SX_ICONS } from "./solution-icons";
import { CONTAINER } from "@/components/ui/shared";
import * as C from "./home-classes";

export type SolutionSubView = { name: string; icon: string; image: string; dialog: string; lead: string };
export type SolutionView = { n: string; name: string; icon: string; image: string; dialog: string; lead: string; items?: SolutionSubView[] };
export type SolutionLabels = { more: string };

/* ==========================================================================
   HOME — "Our Solutions": the services in project order.
   Desktop: the list beside the selected service (a photo card with its text, "View Details",
   or a group's solutions). With motion allowed the section pins under the header
   and the scroll walks the list, one service per step, with a hold on the first
   and the last (as the fields of activity do). Nothing changes height while it
   runs: the selected service's panel only fades in over the previous one. A click
   on a row scrolls to that service's step; without pinning it selects it directly.
   Below 1025 px: rows that open in place (<details>, one at a time).
   "View Details" buttons carry data-dialog (opened by SiteEffects).
   ========================================================================== */
const HOLD_START = 0.08, HOLD_END = 0.08;   // share of the pinned scroll held on the first / last service

const Icon = ({ k, cls }: { k: string; cls?: string }) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" dangerouslySetInnerHTML={{ __html: SX_ICONS[k] || "" }} />
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

/** Text and action of one service: on the desktop card's light-red panel (`on`) or in the phone row. */
function Detail({ s, more, on }: { s: SolutionView; more: string; on?: boolean }) {
  return (
    <>
      {s.lead && <p className={on ? C.SX_LEAD_ON : C.SX_LEAD}>{s.lead}</p>}
      {s.items ? (
        <ul className={on ? C.SX_SUBS_ON : C.SX_SUBS}>
          {s.items.map(x => (
            <li key={x.dialog}>
              <button className={on ? C.SX_SUB_ON : C.SX_SUB} type="button" data-dialog={x.dialog} aria-haspopup="dialog">
                <Icon k={x.icon} />{x.name}<Arrow />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <button className={on ? C.SX_BTN_ON : C.SX_BTN} type="button" data-dialog={s.dialog} aria-haspopup="dialog">{more}<Arrow /></button>
      )}
    </>
  );
}

/** The card shows each photo at about 600 px: use the 800 px copy of the solution photos
    (assets/img/solutions/<name>-800.webp) instead of the 1920 px original. */
const card = (src: string) => src.replace(/(assets\/img\/solutions\/[\w-]+)\.webp$/, "$1-800.webp");

export default function SolutionsExplorer({ data, title, labels }: { data: SolutionView[]; title: string; labels: SolutionLabels }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const mq = useRef<MediaQueryList | null>(null);

  /* pinned geometry: the section, the sticky offset under the header, and the pinned scroll length */
  const geometry = () => {
    const sec = root.current!, top = parseFloat(getComputedStyle(sticky.current!).top) || 0;
    return { sec, top, span: Math.max(1, sec.offsetHeight - (innerHeight - top)) };
  };

  useEffect(() => {
    mq.current = matchMedia("(min-width: 1025px) and (prefers-reduced-motion: no-preference)");
    let raf = 0;
    const frame = () => {
      raf = 0;
      if (!mq.current!.matches) return;
      const { sec, top, span } = geometry();
      const raw = (top - sec.getBoundingClientRect().top) / span;
      const p = Math.min(1, Math.max(0, (raw - HOLD_START) / (1 - HOLD_START - HOLD_END)));
      setActive(Math.min(data.length - 1, Math.floor(p * data.length)));   // React skips the render when unchanged
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    tick();
    addEventListener("scroll", tick, { passive: true });
    addEventListener("resize", tick);
    return () => { removeEventListener("scroll", tick); removeEventListener("resize", tick); cancelAnimationFrame(raf); };
  }, [data.length]);

  /* pinned: scroll to the middle of that service's step; otherwise select it */
  const pick = (i: number) => {
    if (!mq.current?.matches) { setActive(i); return; }
    const { sec, top, span } = geometry();
    const raw = HOLD_START + (i + 0.5) / data.length * (1 - HOLD_START - HOLD_END);
    scrollTo({ top: sec.getBoundingClientRect().top + scrollY - top + raw * span, behavior: "smooth" });
  };

  return (
    <section className={C.SX} id="solutions" aria-labelledby="solutions-title" ref={root} style={{ "--sx-count": data.length }}>
      <div className={C.SX_STICKY} ref={sticky}>
        <div className={CONTAINER}>
          <h2 className={C.STATS_TITLE} id="solutions-title" data-reveal="">{title}</h2>

          {/* desktop: list + selected service */}
          <div className={C.SX_GRID} translate="no">
            <ul className={C.SX_LIST} data-reveal="" style={{ "--reveal-delay": "60ms" }}>
              {data.map((s, i) => (
                <li key={s.dialog || s.name}>
                  <button className={C.SX_ROW} type="button" aria-current={i === active} onClick={() => pick(i)}>
                    <span className={C.SX_HEAD}>
                      <span className={C.SX_LINE} aria-hidden="true" />
                      <Icon k={s.icon} cls={C.SX_ICON} /><span className={C.SX_NAME}>{s.name}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className={C.SX_STAGE} data-reveal="" style={{ "--reveal-delay": "120ms" }}>
              {data.map((s, i) => (
                <div key={s.dialog || s.name} className={C.SX_PANE} data-on={i === active || undefined} inert={i !== active}>
                  <div className={C.SX_CARD}>
                    <div className={C.SX_CARD_MEDIA}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- stacked panels, each with its own photo */}
                      <img src={card(s.image)} alt="" loading="lazy" decoding="async" />
                    </div>
                    <div className={C.SX_CARD_TEXT}>
                      <h3 className={C.SX_TITLE}>{s.name}</h3>
                      <Detail s={s} more={labels.more} on />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* below 1025 px: rows that open in place */}
          <ul className={C.SX_ACC} translate="no">
            {data.map((s, i) => (
              <li key={s.dialog || s.name} data-reveal="" style={{ "--reveal-delay": `${Math.min(i, 3) * 40}ms` }}>
                <details className={C.SX_ACC_ROW} name="sx" open={i === 0}>
                  <summary className={C.SX_ACC_SUM}>
                    <span className={C.SX_HEAD + " flex-1"}>
                      <span className={C.SX_ACC_LINE} aria-hidden="true" />
                      <Icon k={s.icon} cls={C.SX_ACC_ICON} /><span className={C.SX_ACC_NAME}>{s.name}</span>
                    </span>
                    <svg className={C.SX_ACC_CHEV} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </summary>
                  <div className={C.SX_ACC_BODY}><Detail s={s} more={labels.more} /></div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
