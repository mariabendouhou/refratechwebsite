"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/flip";
import { SX_ICONS } from "./solution-icons";
import { CONTAINER, SECTION_TITLE_BASE } from "@/components/ui/shared";

export type SolutionSubView = { name: string; icon: string; image: string; dialog: string; lead: string };
export type SolutionView = { n: string; name: string; icon: string; image: string; dialog: string; lead: string; items?: SolutionSubView[] };
export type SolutionLabels = { more: string; expand: string; close: string; group: string };

/* ==========================================================================
   HOME — "Our Solutions" service explorer (port of assets/js/pages/solutions.js)
   Desktop (≥ 900 px): [service list] [featured photo + text + dots]; a row, a
   dot or ↑/↓ in the list shows that service (photo crossfade once loaded, text
   fade 180 ms). Phones: stacked cards, the one being read is highlighted.
   "View Details" buttons carry data-dialog (opened by SiteEffects).
   A service with sub-items ("Installation" → concrete / bricks / fibre) has a
   toggle instead: it opens a panel listing them (each with its photo, short
   text and its own "View Details" popup); the same button, the ✕ or Esc closes it.
   ========================================================================== */
const Icon = ({ k, cls }: { k: string; cls?: string }) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" dangerouslySetInnerHTML={{ __html: SX_ICONS[k] || "" }} />
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const Chevron = () => (
  <svg className="sx__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
);
const Cross = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
);

/** The grouped solutions (photo + title + short text + "View Details"), shared by the desktop panel and the phone card. */
function SubItems({ items, more, cls }: { items: SolutionSubView[]; more: string; cls: string }) {
  return (
    <ul className={cls}>
      {items.map((x, k) => (
        <li key={x.dialog} className="sx-sub__item" style={{ "--k": k }}>
          <div className="sx-sub__media">
            {/* eslint-disable-next-line @next/next/no-img-element -- small photo, cropped by CSS */}
            <img src={x.image} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="sx-sub__body">
            <h4 className="sx-sub__title"><Icon k={x.icon} cls="sx-sub__icon" />{x.name}</h4>
            <p className="sx-sub__lead">{x.lead}</p>
            <button className="sx-sub__more" type="button" data-dialog={x.dialog} aria-haspopup="dialog">{more}<Arrow /></button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function SolutionsExplorer({ data, title, labels }: { data: SolutionView[]; title: string; labels: SolutionLabels }) {
  const more = labels.more;
  const [active, setActive] = useState(0);     // row / dot highlight
  const [shown, setShown] = useState(0);       // text currently displayed
  const [swapping, setSwapping] = useState(false);
  const [subOpen, setSubOpen] = useState(false);                    // desktop: sub-items panel
  const [cardOpen, setCardOpen] = useState<number | null>(null);   // phones: card whose sub-items are shown
  const root = useRef<HTMLElement>(null);
  const layerA = useRef<HTMLImageElement>(null), layerB = useRef<HTMLImageElement>(null);
  const subToggle = useRef<HTMLButtonElement>(null), subClose = useRef<HTMLButtonElement>(null);
  const front = useRef(0);
  const token = useRef(0);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);

  /* the two image layers are driven imperatively, as in the original: load into
     the back layer, then crossfade (never shows a half-loaded photo) */
  const swapImage = (src: string, instant: boolean, my: number) => {
    const layers = [layerA.current, layerB.current];
    const back = layers[1 - front.current], cur = layers[front.current];
    if (!back || !cur) return;
    const swap = () => {
      if (my !== token.current) return;
      back.classList.add("is-front"); cur.classList.remove("is-front"); front.current = 1 - front.current;
    };
    if (back.getAttribute("src") !== src) back.src = src;
    // img.decode() can stay pending forever on some WebP encodes: race the load event
    const ready = (back.complete && back.naturalWidth > 0) ? Promise.resolve()
      : Promise.race([new Promise(res => back.addEventListener("load", res, { once: true })), new Promise(res => setTimeout(res, 4000))]);
    if (instant) swap(); else ready.catch(() => {}).then(swap);
  };

  const show = (i: number) => {
    if (i === active) return;
    setSubOpen(false);
    setActive(i);
    const my = ++token.current, instant = reducedMotion();
    swapImage(data[i].image, instant, my);
    if (instant) { setShown(i); return; }
    setSwapping(true);
    setTimeout(() => { if (my !== token.current) return; setShown(i); setSwapping(false); }, 180);
  };

  /* panel opened → focus its close button; closed with ✕ / Esc → focus back on the toggle */
  const openSub = () => { setSubOpen(true); requestAnimationFrame(() => subClose.current?.focus({ preventScroll: true })); };
  const closeSub = (refocus: boolean) => { setSubOpen(false); if (refocus) requestAnimationFrame(() => subToggle.current?.focus({ preventScroll: true })); };

  useEffect(() => {
    if (front.current === 0 && !layerB.current?.getAttribute("src")) swapImage(data[0].image, true, ++token.current);
    const el = root.current!;
    /* preload all photos once the section gets close */
    const pre = new IntersectionObserver((en, obs) => {
      if (!en[0].isIntersecting) return;
      data.forEach(d => [d.image, ...(d.items || []).map(x => x.image)].forEach(src => { const im = new Image(); im.src = src; }));
      obs.disconnect();
    }, { rootMargin: "800px 0px" });
    pre.observe(el);
    /* phones: highlight the card being read */
    const cardIO = new IntersectionObserver(en => en.forEach(e => e.target.classList.toggle("is-active", e.isIntersecting)),
      { rootMargin: "-45% 0px -45% 0px" });
    el.querySelectorAll(".sx-card").forEach(c => cardIO.observe(c));
    return () => { pre.disconnect(); cardIO.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const d = data[shown];
  const group = data[active].items ? data[active] : null;
  return (
    <section className="sx" id="solutions" aria-labelledby="solutions-title" data-sx="" ref={root} style={{ "--sx-count": data.length }}>
      <div className={CONTAINER + " sx__head"} data-reveal=""><h2 className={SECTION_TITLE_BASE + " text-(color:--sx-ink) after:bg-(--sx-red)"} id="solutions-title">{title}</h2></div>
      {/* desktop / tablet: 2-column frame */}
      <div className="sx__track" translate="no">
        <div className={CONTAINER + " sx__grid"}>
          <nav className="sx__list-wrap" aria-label={title}>
            <div className="sx__list" onKeyDown={e => {
              // ↑/↓ inside the list moves between rows (Tab still leaves the list)
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              const i = rows.current.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
              e.preventDefault();
              const n = Math.min(data.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)));
              rows.current[n]?.focus(); show(n);
            }}>
              {data.map((s, i) => (
                <button key={i} className="sx__row" type="button" data-i={i} aria-current={i === active}
                  ref={el => { rows.current[i] = el; }} onClick={() => show(i)}>
                  <span className="sx__num">{s.n}</span><Icon k={s.icon} cls="sx__icon" />
                  <span className="sx__name">{s.name}</span><Icon k="arrow" cls="sx__go" />
                </button>
              ))}
            </div>
          </nav>
          <div className={"sx__stage" + (swapping ? " is-swapping" : "") + (subOpen ? " has-sub" : "")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- crossfade layers whose src is swapped imperatively */}
            <img className="sx__img is-front" src="/assets/img/solutions/inspection.webp" alt="" decoding="async" ref={layerA} />
            {/* eslint-disable-next-line @next/next/no-img-element -- crossfade layer */}
            <img className="sx__img" alt="" decoding="async" ref={layerB} />
            <div className="sx__content" aria-live="polite" inert={subOpen}>
              <span className="sx__n">{d.n}</span>
              <h3 className="sx__title">{d.name}</h3>
              <p className="sx__lead">{d.lead}</p>
              {d.items ? (
                <button className="btn sx__more sx__toggle" type="button" ref={subToggle} aria-expanded={subOpen} aria-controls="sx-sub"
                  onClick={() => (subOpen ? closeSub(false) : openSub())}>
                  {labels.expand + " "}
                  <Chevron />
                </button>
              ) : (
                <button className="btn sx__more" type="button" data-dialog={d.dialog} aria-haspopup="dialog">
                  {more + " "}
                  <Arrow />
                </button>
              )}
              <div className="sx__dots">
                {data.map((s, i) => (
                  <button key={i} className="sx__dot" type="button" data-i={i} aria-label={s.n} aria-current={i === active} onClick={() => show(i)} />
                ))}
              </div>
            </div>
            {/* sub-items panel (Installation): slides up over the photo */}
            {group && (
              <div className={"sx__sub" + (subOpen ? " is-open" : "")} id="sx-sub" role="region" aria-label={labels.group}
                inert={!subOpen} onKeyDown={e => { if (e.key === "Escape") { e.stopPropagation(); closeSub(true); } }}>
                <div className="sx__sub-head">
                  <p className="sx__sub-title"><span>{group.n}</span>{group.name}</p>
                  <button className="sx__sub-close" type="button" ref={subClose} onClick={() => closeSub(true)}>
                    {labels.close}<Cross />
                  </button>
                </div>
                <SubItems items={group.items!} more={more} cls="sx__sub-list" />
              </div>
            )}
          </div>
        </div>
      </div>
      {/* phones: the services as stacked cards */}
      <div className={CONTAINER + " sx__cards"} translate="no">
        {data.map((s, i) => (
          <article key={i} className={"sx-card" + (cardOpen === i ? " is-open" : "")}>
            <div className="sx-card__media">
              {/* eslint-disable-next-line @next/next/no-img-element -- card photo, cropped by CSS */}
              <img src={s.image} alt="" loading="lazy" decoding="async" />
              <span className="sx-card__n">{s.n}</span>
            </div>
            <div className="sx-card__body">
              <h3 className="sx-card__title"><Icon k={s.icon} cls="sx-card__icon" />{s.name}</h3>
              <p className="sx-card__lead">{s.lead}</p>
              {s.items ? (
                <button className="btn btn--sm sx-card__more sx__toggle" type="button" aria-expanded={cardOpen === i} aria-controls={`sx-card-sub-${i}`}
                  onClick={() => setCardOpen(o => (o === i ? null : i))}>
                  {cardOpen === i ? labels.close : labels.expand}
                  <Chevron />
                </button>
              ) : (
                <button className="btn btn--sm sx-card__more" type="button" data-dialog={s.dialog} aria-haspopup="dialog">
                  {more} <Icon k="arrow" />
                </button>
              )}
            </div>
            {s.items && (
              <div className={"sx-card__sub" + (cardOpen === i ? " is-open" : "")} id={`sx-card-sub-${i}`} role="region" aria-label={labels.group} inert={cardOpen !== i}>
                <div className="sx-card__sub-inner">
                  <SubItems items={s.items} more={more} cls="sx-card__sub-list" />
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
