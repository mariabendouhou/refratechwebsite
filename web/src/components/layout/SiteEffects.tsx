"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/* ==========================================================================
   Shared page behaviour — port of the static site's assets/js/main.js.
   The markup is server-rendered; these effects attach to it after every
   route change and are cleaned up on the next one:
   scroll reveal, animated counters, parallax, timelines, scroll-spy, lazy
   image wake-up, [data-dialog] detail dialogs and the page fade transition.
   ========================================================================== */

const $$ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<E>(s)];

export default function SiteEffects() {
  const pathname = usePathname();
  const router = useRouter();

  /* Page fade: once per mount (document-level), like the original click handler. */
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let timer = 0;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (/^\/(catalogue-ar|assets)\//.test(url.pathname)) return;      // static files: let the browser load them
      e.preventDefault();                                                  // next/link skips prevented clicks
      document.body.classList.add("is-leaving");
      clearTimeout(timer);
      timer = window.setTimeout(() => router.push(url.pathname + url.search + url.hash), 240);
    };
    window.addEventListener("click", onClick, true);                       // capture: runs before next/link
    return () => { window.removeEventListener("click", onClick, true); clearTimeout(timer); };
  }, [router]);

  useEffect(() => {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(ev: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      window.addEventListener(ev, fn, opts);
      cleanups.push(() => window.removeEventListener(ev, fn, opts));
    };

    /* new page shown: undo the fade-out and replay the page-in animation */
    const body = document.body;
    if (body.classList.contains("is-leaving")) {
      body.classList.remove("is-leaving");
      body.style.animation = "none"; void body.offsetHeight; body.style.animation = "";
    }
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
        const watch = el.matches(".field__media, .product__media") ? el.parentElement! : el;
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
        const dur = 1800, start = performance.now();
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

    /* ---------- Subtle parallax on [data-parallax] (page heroes) ---------- */
    const para = $$("[data-parallax]");
    if (para.length && !reduceMotion) {
      let ticking = false;
      const update = () => {
        para.forEach(el => {
          const speed = parseFloat(el.dataset.parallax || "") || 0.2;
          el.style.transform = `translate3d(0, ${window.scrollY * speed}px, 0)`;
        });
        ticking = false;
      };
      on("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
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
      const spy = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
      }, { rootMargin: "-45% 0px -50% 0px" });
      targets.forEach(t => spy.observe(t));
      cleanups.push(() => spy.disconnect());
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
        if (dlg) { wakeMedia(dlg); dlg.showModal(); }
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
