"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { CONTAINER } from "@/components/ui/shared";

/* ==========================================================================
   Industries hero — full-width photo + interactive industry selector.
   Every industry's photo and text are rendered up front (SEO, translations
   resolved on the server); selecting one only toggles which is visible and
   cross-fades the photos. "View Details" opens the industry's full
   description in a card dialog. Same markup/classes as static industries.html.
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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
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
    <section className="ind-hero" aria-labelledby="page-title">
      <div className="ind-hero__media" aria-hidden="true">
        {industries.map((ind, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- responsive srcSet kept identical to the static site
          <img
            key={ind.id}
            className={"ind-hero__img" + (i === active ? " is-active" : "")}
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
      <div className="ind-hero__bignums" aria-hidden="true">
        {industries.map((ind, i) => (
          <span key={ind.id} className={"ind-hero__bignum" + (i === active ? " is-active" : "")}>{ind.num}</span>
        ))}
      </div>

      <div className={CONTAINER + " ind-hero__body"}>
        <p className="ind-hero__eyebrow">{eyebrow}</p>
        <h1 className="ind-hero__title" id="page-title">{title}</h1>
        <p className="ind-hero__lead">{lead}</p>

        {industries.map((ind, i) => (
          <div
            key={ind.id}
            className="ind-hero__panel"
            role="tabpanel"
            id={`ind-panel-${ind.id}`}
            aria-labelledby={`ind-tab-${ind.id}`}
            hidden={i !== active}
          >
            <p className="ind-hero__industry"><span className="ind-hero__num">{ind.num}</span>{ind.name}</p>
            <p className="ind-hero__summary">{ind.summary}</p>
          </div>
        ))}

        <div className="ind-hero__actions">
          <Link className="btn ind-hero__cta" href={current.projectsHref}>{projectsLabel}<Arrow /></Link>
          <button className="ind-hero__link" type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
            {detailsLabel}<Arrow />
          </button>
        </div>
      </div>

      <div className="ind-hero__bar">
        <div className={CONTAINER + " lte-640:px-0"}>
          <div className="ind-hero__selector" role="tablist" aria-label={selectorLabel}>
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
                className="ind-hero__tab"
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
      <dialog ref={dialog} className="ind-detail" aria-labelledby="ind-detail-title" onClick={onDialogClick}>
        <article className="ind-detail__card">
          <button className="ind-detail__close" type="button" aria-label={closeLabel} onClick={() => dialog.current?.close()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
          <div className="ind-detail__icon" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- small decorative icon */}
            <img src={current.icon} alt="" width={30} height={30} />
          </div>
          <h2 className="ind-detail__title" id="ind-detail-title">{current.name}</h2>
          <p className="ind-detail__text">{current.text}</p>
          <Link className="btn" href={current.projectsHref}>{projectsLabel}<Arrow /></Link>
        </article>
      </dialog>
    </section>
  );
}
