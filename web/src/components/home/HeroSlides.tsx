"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_DOT, HERO_DOTS, HERO_FURNACE, HERO_FURNACE_BG, HERO_MEDIA, HERO_SLIDE } from "./home-classes";

/* Home hero photos, cross-faded every 8 s; three dots under the photo switch by hand
   (a click restarts the 8 s count).
   The first slide stays the refinery engineer: hero-fire-engine.js reads the
   first ".hero__media img" for its flames, so the fire layers are hidden while
   another photo shows (class "is-alt-slide" on the hero section, see globals.css).
   No autoplay with reduced motion. The other two photos are only requested once the page has
   loaded, so they never compete with the first photo (the largest paint). */

const INTERVAL = 8000;

/** The furnace (cut out of its light backdrop) sits whole on the right of the red panel. */
const FURNACE = { src: "/assets/img/hero/furnace-cutaway-crop.webp", width: 860, height: 819 };
const COAST = { src: "/assets/img/hero/refinery-coast.webp", width: 1672, height: 941 };

export default function HeroSlides({ labels }: { labels: string[] }) {
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const count = 3;
  const [later, setLater] = useState(false);

  useEffect(() => {
    const go = () => setLater(true);
    if (document.readyState === "complete") { const id = setTimeout(go, 0); return () => clearTimeout(id); }
    addEventListener("load", go, { once: true });
    return () => removeEventListener("load", go);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex(i => (i + 1) % count), INTERVAL);
    return () => clearTimeout(id);
  }, [index, count]);

  useEffect(() => {
    root.current?.closest(".hero")?.classList.toggle("is-alt-slide", index !== 0);
  }, [index]);

  return (
    <>
    <div ref={root} className={HERO_MEDIA} aria-hidden="true">
      <picture className={HERO_SLIDE + (index === 0 ? " opacity-100" : " opacity-0")}>
        <source media="(max-width: 760px)" srcSet="/assets/img/hero/refinery-engineer-phone.webp" />
        <img src="/assets/img/hero/refinery-engineer.webp" srcSet="/assets/img/hero/refinery-engineer-1100.webp 1100w, /assets/img/hero/refinery-engineer.webp 1536w" sizes="100vw" alt="" width="1536" height="1024" fetchPriority="high" />
      </picture>
      <div className={HERO_SLIDE + " " + HERO_FURNACE_BG + (index === 1 ? " opacity-100" : " opacity-0")}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP */}
        {later && <img src={FURNACE.src} alt="" width={FURNACE.width} height={FURNACE.height} decoding="async" className={HERO_FURNACE} />}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP */}
      {later && <img src={COAST.src} alt="" width={COAST.width} height={COAST.height} decoding="async"
        className={HERO_SLIDE + " [object-position:center]!" + (index === 2 ? " opacity-100" : " opacity-0")} />}
    </div>
    <div className={HERO_DOTS}>
      {labels.slice(0, count).map((label, i) => (
        <button key={i} type="button" className={HERO_DOT} aria-label={label}
          aria-current={index === i} onClick={() => setIndex(i)} />
      ))}
    </div>
    </>
  );
}
