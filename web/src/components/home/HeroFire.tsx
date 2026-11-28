"use client";

import { useEffect, useLayoutEffect } from "react";
import { startHeroFire } from "./hero-fire-engine";

/* Starts the furnace ignition (hero-fire-engine.js, the static site's
   hero-fire.js) on the server-rendered .hero of the Home page.
   - Full page load: the <head> script of the layout already set html.hero-intro.
   - Client navigation to Home: gate the entrance here, before paint, with the
     same rules (once per session, not with a #hash or reduced motion).
   The running engine survives React Strict Mode's mount → unmount → mount
   (the stop is deferred one tick and cancelled by the re-mount). */
let running: { hero: Element; stop?: () => void } | null = null;
let pendingStop: ReturnType<typeof setTimeout> | undefined;

export default function HeroFire() {
  useLayoutEffect(() => {
    const d = document.documentElement;
    if (running || d.classList.contains("hero-intro")) return;
    try {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !location.hash &&
          sessionStorage.getItem("rt-hero-intro") !== "1") {
        d.classList.add("hero-intro");
        setTimeout(() => d.classList.remove("hero-intro"), 4000);
      }
    } catch { /* storage blocked: no entrance */ }
  }, []);

  useEffect(() => {
    const hero = document.querySelector(".page-home .hero");
    if (!hero) return;
    if (running && running.hero === hero) clearTimeout(pendingStop);
    else {
      running?.stop?.();
      running = { hero, stop: startHeroFire(hero) };
    }
    return () => {
      pendingStop = setTimeout(() => { running?.stop?.(); running = null; }, 0);
    };
  }, []);

  return null;
}
