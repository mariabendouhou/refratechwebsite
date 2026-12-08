"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/* ==========================================================================
   Shared page behaviour — port of the static site's assets/js/main.js.
   The markup is server-rendered; these effects attach to it after every
   route change and are cleaned up on the next one:
   scroll reveal, animated counters, parallax, timelines, scroll-spy, lazy
   image wake-up and [data-dialog] detail dialogs. No page fade, no parallax.
   ========================================================================== */

const $$ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<E>(s)];

export default function SiteEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(ev: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      window.addEventListener(ev, fn, opts);
      cleanups.push(() => window.removeEventListener(ev, fn, opts));
    };

    /* hash targets after a client-side navigation (e.g. /industries#steel) */
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) requestAnimationFrame(() => target.scrollIntoView());
    }

    /* ---------- Scroll reveal ---------- */
    const revealEls = $$("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(el => el.classList.add("is-visible"));
    } else {
      /* Photos that wipe in start fully clipped (clip-path), which Chrome counts as
         "not intersecting" forever, so their parent is watched instead. */
      const targets = new Map<Element, Element[]>();
      revealEls.forEach(el => {
        const watch = el.matches(".product__media") ? el.parentElement! : el;
        targets.set(watch, [...(targets.get(watch) || []), el]);
      });
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          targets.get(entry.target)?.forEach(el => el.classList.add("is-visible"));
          io.unobserve(entry.target);
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
      targets.forEach((_, watch) => io.observe(watch));
      cleanups.push(() => io.disconnect());
    }

    /* ---------- Animated counters: <span data-count="317" data-suffix="+"> ---------- */
    const counters = $$("[data-count]");
    if (counters.length) {
      let raf = 0;
      const runCounter = (el: HTMLElement) => {
        const target = parseFloat(el.dataset.count || "0");
        const suffix = el.dataset.suffix || "";
        if (reduceMotion) { el.textContent = target + suffix; return; }
        const dur = 900, start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))) + suffix;
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      const cio = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target as HTMLElement);
          cio.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach(el => cio.observe(el));
      cleanups.push(() => { cio.disconnect(); cancelAnimationFrame(raf); });
    }

    /* ---------- Timelines: rail fills and nodes light up as you scroll ---------- */
    const timelines = $$("[data-timeline]");
    if (timelines.length) {
      const updateTimelines = () => {
        const mark = window.innerHeight * 0.6;
        timelines.forEach(tl => {
          const r = tl.getBoundingClientRect();
          const p = reduceMotion ? 1 : Math.min(Math.max((mark - r.top) / r.height, 0), 1);
          tl.style.setProperty("--progress", p.toFixed(3));
          $$("li", tl).forEach(li => li.classList.toggle("is-reached", reduceMotion || li.getBoundingClientRect().top + 10 < mark));
        });
      };
      let tTick = false;
      on("scroll", () => { if (!tTick) { requestAnimationFrame(() => { updateTimelines(); tTick = false; }); tTick = true; } }, { passive: true });
      on("resize", updateTimelines);
      updateTimelines();
    }

    /* ---------- Scroll-spy: <nav data-scrollspy> with links to #sections ---------- */
    $$("[data-scrollspy]").forEach(nav => {
      const links = $$<HTMLAnchorElement>('a[href*="#"]', nav);
      const idOf = (a: HTMLAnchorElement) => a.getAttribute("href")!.split("#")[1];
      const targets = links.map(a => document.getElementById(idOf(a))).filter((x): x is HTMLElement => !!x);
      const setActive = (id: string) => links.forEach(a => {
        const isOn = idOf(a) === id;
        a.setAttribute("aria-current", String(isOn));
        if (isOn) {
          const list = a.closest("ul");
          if (list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: a.offsetLeft - 16, behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
      /* The section on screen = the last one whose top has passed a line just under where a
         jumped-to section lands (its scroll-margin-top), or the last one at the bottom of the page.
         Read on scroll (not an IntersectionObserver band), so a jump past a section still counts.
         A click on a link marks its section at once and keeps that mark until the reader scrolls by
         hand (wheel, touch or keys), so the smooth scroll never steps through the sections in between,
         and a short section that can only scroll near the bottom keeps its own mark. */
      let current = "", raf = 0, held = false;
      const pick = () => {
        raf = 0;
        if (held || !targets.length) return;
        const line = Math.min(innerHeight * 0.5, (parseFloat(getComputedStyle(targets[0]).scrollMarginTop) || 0) + 48);
        let id = targets[0].id;
        for (const t of targets) if (t.getClientRects().length && t.getBoundingClientRect().top <= line) id = t.id;   // skips hidden sections
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = targets[targets.length - 1].id;
        if (id !== current) { current = id; setActive(id); }
      };
      const queue = () => { if (!raf) raf = requestAnimationFrame(pick); };
      links.forEach(a => {
        const onClick = () => { held = true; current = idOf(a); setActive(current); };
        a.addEventListener("click", onClick);
        cleanups.push(() => a.removeEventListener("click", onClick));
      });
      const unhold = () => { held = false; };
      for (const ev of ["wheel", "touchstart", "keydown"] as const) on(ev, unhold, { passive: true });
      pick();
      on("scroll", queue, { passive: true });
      on("resize", queue);
      cleanups.push(() => cancelAnimationFrame(raf));
    });

    /* ---------- Lazy <img> that never starts loading on some engines ---------- */
    const lazyWake = () => $$<HTMLImageElement>("img[loading='lazy']").forEach(im => {
      if (im.complete || im.currentSrc) return;
      const r = im.getBoundingClientRect();
      if (r.top < innerHeight + 400 && r.bottom > -400) { im.loading = "eager"; im.src = im.src; }
    });
    let lt = 0;
    const lazyTick = () => { const now = performance.now(); if (now - lt < 150) return; lt = now; lazyWake(); };
    lazyWake();
    on("scroll", lazyTick, { passive: true });
    on("resize", lazyTick, { passive: true });

    /* ---------- Detail dialogs: <button data-dialog="id"> opens <dialog id="id"> ---------- */
    const wakeMedia = (dlg: Element) => $$<HTMLImageElement>("img[loading='lazy']", dlg).forEach(im => {
      if (!im.complete && !im.currentSrc) { im.loading = "eager"; im.src = im.src; }
    });
    const onDocClick = (e: MouseEvent) => {
      const el = e.target as Element | null;
      const opener = el?.closest<HTMLElement>("[data-dialog]");
      if (opener) {
        const dlg = document.getElementById(opener.dataset.dialog!) as HTMLDialogElement | null;
        if (dlg) {
          opener.closest<HTMLDialogElement>("dialog[open]")?.close();   // a link inside a dialog replaces it
          wakeMedia(dlg); dlg.showModal();
        }
        return;
      }
      /* Shared dialog filled from a card (Services): <button data-card-detail="dialog-id">
         inside [data-card] with [data-card-title], [data-card-img] and [data-card-text].
         The target nodes are empty in the server markup, so React never re-renders them. */
      const cardBtn = el?.closest<HTMLElement>("[data-card-detail]");
      if (cardBtn) {
        const dlg = document.getElementById(cardBtn.dataset.cardDetail!) as HTMLDialogElement | null;
        const card = cardBtn.closest("[data-card]");
        if (!dlg || !card) return;
        dlg.querySelector<HTMLImageElement>(".detail__media img")!.src = card.querySelector<HTMLImageElement>("[data-card-img]")!.src;
        dlg.querySelector(".detail__media h2")!.textContent = card.querySelector("[data-card-title]")!.textContent;
        dlg.querySelector(".detail__body")!.innerHTML = card.querySelector("[data-card-text]")!.innerHTML;
        dlg.showModal();
        return;
      }
      const close = el?.closest(".detail__close");
      const dlg = close?.closest<HTMLDialogElement>("dialog.detail");
      if (dlg) { dlg.close(); return; }
      if (el instanceof HTMLDialogElement && el.matches("dialog.detail")) el.close();   // backdrop click
    };
    document.addEventListener("click", onDocClick);
    cleanups.push(() => document.removeEventListener("click", onDocClick));

    return () => cleanups.forEach(f => f());
  }, [pathname]);

  return null;
}
