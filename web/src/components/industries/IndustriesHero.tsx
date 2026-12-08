"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { CONTAINER } from "@/components/ui/shared";
import * as H from "./hero-classes";

/* ==========================================================================
   Industries hero — full-width photo + interactive industry selector.
   Every industry's photo and text are rendered up front (SEO, translations
   resolved on the server); selecting one only toggles which is visible and
   cross-fades the photos. "View Details" opens the industry's full
   description in a card dialog. Class strings: ./hero-classes.
   ========================================================================== */

export type HeroIndustry = {
  id: string;            // also the URL hash that pre-selects it (/industries#oil)
  num: string;           // "01"
  name: string;          // translated label
  summary: string;       // translated one-line description
  text: string;          // translated full description (details dialog)
  image: { src: string; srcSet: string; width: number; height: number };
  icon: string;
  projectsHref: string;  // "See Projects" destination for this industry
};

type Props = {
  eyebrow: string;
  title: string;
  lead: string;
  projectsLabel: string;
  detailsLabel: string;
  closeLabel: string;
  selectorLabel: string;
  industries: HeroIndustry[];
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export default function IndustriesHero({ eyebrow, title, lead, projectsLabel, detailsLabel, closeLabel, selectorLabel, industries }: Props) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = industries[active];

  /* /industries#steel (links from the home page) pre-selects that industry */
  useEffect(() => {
    const fromHash = () => {
      const i = industries.findIndex(ind => "#" + ind.id === decodeURIComponent(location.hash));
      if (i >= 0) setActive(i);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [industries]);

  /* Arrow keys / Home / End move between tabs (WAI-ARIA tabs pattern); RTL aware. */
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const rtl = document.documentElement.dir === "rtl";
    const last = industries.length - 1;
    let next: number | null = null;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = active === last ? 0 : active + 1;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  /* click on the dimmed backdrop (outside the card) closes the dialog */
  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  };

  return (
    <section className={H.HERO} aria-labelledby="page-title">
      <div className={H.HERO_MEDIA} aria-hidden="true">
        {industries.map((ind, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- responsive srcSet kept identical to the static site
          <img
            key={ind.id}
            className={H.HERO_IMG + (i === active ? " is-active" : "")}
            src={ind.image.src}
            srcSet={ind.image.srcSet}
            sizes="100vw"
            width={ind.image.width}
            height={ind.image.height}
            alt=""
            fetchPriority={i === 0 ? "high" : "low"}
            decoding="async"
          />
        ))}
      </div>

      {/* big outlined index number of the selected industry (decorative) */}
      <div className={H.BIGNUMS} aria-hidden="true">
        {industries.map((ind, i) => (
          <span key={ind.id} className={H.BIGNUM + (i === active ? " is-active" : "")}>{ind.num}</span>
        ))}
      </div>

      <div className={CONTAINER + " " + H.BODY}>
        <p className={H.EYEBROW}>{eyebrow}</p>
        <h1 className={H.TITLE} id="page-title">{title}</h1>
        <p className={H.LEAD}>{lead}</p>

        {industries.map((ind, i) => (
          <div
            key={ind.id}
            className={H.PANEL}
            role="tabpanel"
            id={`ind-panel-${ind.id}`}
            aria-labelledby={`ind-tab-${ind.id}`}
            hidden={i !== active}
          >
            <p className={H.PANEL_INDUSTRY}><span className={H.PANEL_NUM}>{ind.num}</span>{ind.name}</p>
            <p className={H.PANEL_SUMMARY}>{ind.summary}</p>
          </div>
        ))}

        <div className={H.ACTIONS}>
          <Link className={H.CTA} href={current.projectsHref}>{projectsLabel}<Arrow /></Link>
          <button className={H.LINK} type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
            {detailsLabel}<Arrow />
          </button>
        </div>
      </div>

      <div className={H.BAR}>
        <div className={CONTAINER + " lte-640:px-0"}>
          <div className={H.SELECTOR} role="tablist" aria-label={selectorLabel}>
            {industries.map((ind, i) => (
              <button
                key={ind.id}
                ref={el => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`ind-tab-${ind.id}`}
                aria-selected={i === active}
                aria-controls={`ind-panel-${ind.id}`}
                tabIndex={i === active ? 0 : -1}
                className={H.TAB}
                onClick={() => setActive(i)}
                onKeyDown={onKey}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- small decorative icon, recoloured white in CSS */}
                <img src={ind.icon} alt="" width={56} height={56} />
                <span>{ind.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Industry details: same card as the former "Our Fields" sections */}
      <dialog ref={dialog} className={H.DETAIL} aria-labelledby="ind-detail-title" onClick={onDialogClick}>
        <article className={H.DETAIL_CARD}>
          <button className={H.DETAIL_CLOSE} type="button" aria-label={closeLabel} onClick={() => dialog.current?.close()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
          <div className={H.DETAIL_ICON} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- small decorative icon */}
            <img src={current.icon} alt="" width={30} height={30} />
          </div>
          <h2 className={H.DETAIL_TITLE} id="ind-detail-title">{current.name}</h2>
          <p className={H.DETAIL_TEXT}>{current.text}</p>
          <Link className="btn" href={current.projectsHref}>{projectsLabel}<Arrow /></Link>
        </article>
      </dialog>
    </section>
  );
}
