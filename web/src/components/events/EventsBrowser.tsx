"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IconArrow, IconCalendar, IconCamera, IconPin } from "@/components/ui/icons";
import { leave, play, reducedMotion, snap } from "@/lib/flip";
import { CONTAINER } from "@/components/ui/shared";

export type EventView = {
  idx: number; year: string; date: string; title: string; location: string; desc: string;
  photos: string[];            // cover first, already URL-encoded
  photosLabel: string;         // "N photos"
  photoLabels: string[];       // "Photo 1" …
};
export type EventsLabels = { all: string; more: string; filterAria: string; prev: string; next: string; close: string };

/* ==========================================================================
   EVENTS — port of assets/js/pages/events.js
   - Newest first, uniform grid; year chips synced with #year; FLIP filter.
   - Lightbox: cover + extra photos, prev/next (wrap), thumbnails,
     ← → keys (mirrored in RTL), swipe, full description.
   The lightbox markup lives in the page; this component only drives it.
   ========================================================================== */
export default function EventsBrowser({ events, labels }: { events: EventView[]; labels: EventsLabels }) {
  const years = [...new Set(events.map(e => e.year))];
  const [filter, setFilter] = useState("all");
  const [flipping, setFlipping] = useState(false);
  const gridRef = useRef<HTMLUListElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const pending = useRef<{ before?: ReturnType<typeof snap>; scroll: boolean } | null>(null);
  const cards = () => [...(gridRef.current?.querySelectorAll<HTMLElement>(".event") ?? [])];
  const flipKey = (el: HTMLElement) => el.dataset.idx || "";

  const applyFilter = useCallback(async (raw: string, { scroll = false, animate = false } = {}) => {
    const f = years.includes(raw) ? raw : "all";
    const my = ++run.current;
    const flip = animate && !reducedMotion();
    let before;
    if (flip) {
      const all = cards();
      before = snap(all, flipKey);
      await leave(all.filter(c => f !== "all" && events[+c.dataset.idx!]?.year !== f));
      if (my !== run.current) return;
    }
    pending.current = { before, scroll };
    setFlipping(flip);
    setFilter(f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events]);

  useLayoutEffect(() => {
    const p = pending.current; pending.current = null;
    if (!p) return;
    if (p.before) play(cards(), flipKey, p.before);
    const chips = chipsRef.current, active = chips?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (chips && active && chips.scrollWidth > chips.clientWidth) chips.scrollLeft = active.offsetLeft - chips.offsetLeft - 16;
    if (p.scroll && gridRef.current) {
      const top = gridRef.current.getBoundingClientRect().top + window.scrollY - 220;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
    }
  }, [filter, flipping]);

  useEffect(() => {
    applyFilter(location.hash.slice(1));
    const onHash = () => applyFilter(location.hash.slice(1), { scroll: true, animate: true });
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [applyFilter]);

  const onChip = (f: string) => {
    history.replaceState(history.state, "", f === "all" ? location.pathname + location.search : "#" + f);
    applyFilter(f, { scroll: true, animate: true });
  };

  const list = filter === "all" ? events : events.filter(e => e.year === filter);
  const [current, setCurrent] = useState<EventView | null>(null);
  const [openSeq, setOpenSeq] = useState(0);

  return (
    <>
      <nav className={FILTERS} aria-label={labels.filterAria}>
        <div className={CONTAINER + " " + FILTERS_LIST} id="event-filters" ref={chipsRef}>
          <button className={CHIP} type="button" data-filter="all" aria-pressed={filter === "all"} onClick={() => onChip("all")}>
            {labels.all} <span className={CHIP_COUNT}>{events.length}</span>
          </button>
          {years.map(y => (
            <button key={y} className={CHIP} type="button" data-filter={y} aria-pressed={filter === y} onClick={() => onChip(y)}>
              {y} <span className={CHIP_COUNT}>{events.filter(e => e.year === y).length}</span>
            </button>
          ))}
        </div>
      </nav>
      <div className={CONTAINER + " pt-16 pb-section"}>
        <ul className={GRID + (flipping ? " is-flipping" : "")} id="event-grid" aria-live="polite" ref={gridRef}>
          {list.map((e, i) => (
            <li key={`${filter}-${e.idx}`} className="flex">
              <button className={EVENT} type="button" data-idx={e.idx} style={{ "--i": i }} aria-haspopup="dialog"
                onClick={() => { setCurrent(e); setOpenSeq(n => n + 1); }}>
                <span className={EVENT_MEDIA}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- event photos of mixed sizes, cropped by CSS */}
                  <img className={EVENT_IMG} src={e.photos[0]} alt={e.title} loading={i < 4 ? "eager" : "lazy"} />
                  <span className={EVENT_DATE}>{e.date}</span>
                  {e.photos.length > 1 && <span className={EVENT_PHOTOS} aria-label={e.photosLabel}><IconCamera />{e.photos.length}</span>}
                </span>
                <span className="flex flex-col gap-2 p-6 flex-1">
                  <span className="font-heading font-semibold text-md leading-[1.3] text-text">{e.title}</span>
                  <span className="inline-flex items-center gap-[6px] text-sm text-text-muted [&_svg]:size-4 [&_svg]:text-red [&_svg]:flex-none"><IconPin />{e.location}</span>
                  <span className="text-text-muted text-sm leading-[1.6] [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical] overflow-hidden">{e.desc}</span>
                  <span className="mt-auto pt-3 inline-flex items-center gap-2 font-heading font-semibold text-sm text-red-deep">{labels.more} <IconArrow className={EVENT_ARROW} /></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Lightbox ev={current} seq={openSeq} labels={labels} />
    </>
  );
}

function Lightbox({ ev, seq, labels }: { ev: EventView | null; seq: number; labels: EventsLabels }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);
  const x0 = useRef<number | null>(null);
  const photos = ev?.photos ?? [];
  const multi = photos.length > 1;
  const go = (i: number) => setPos((i + photos.length) % photos.length);
  const rtl = () => document.documentElement.dir === "rtl";

  useEffect(() => {
    if (!ev || !dlg.current) return;
    setPos(0);
    if (!dlg.current.open) dlg.current.showModal();
  }, [ev, seq]);

  useEffect(() => {
    thumbs.current?.children[pos]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pos, seq]);

  return (
    <dialog className={LIGHTBOX} id="event-dialog" aria-labelledby="event-dialog-t" ref={dlg}
      onClick={e => { if (e.target === dlg.current) dlg.current.close(); }}
      onKeyDown={e => {
        if (!multi) return;
        if (e.key === "ArrowRight") go(pos + (rtl() ? -1 : 1));
        if (e.key === "ArrowLeft") go(pos + (rtl() ? 1 : -1));
      }}>
      <div className="relative flex flex-col min-w-0 min-h-0 bg-[#000]">
        <div className="relative [flex:1_1_0] min-h-0 overflow-hidden lte-860:flex-none lte-860:aspect-[4/3]"
          onTouchStart={e => { x0.current = e.touches[0].clientX; }}
          onTouchEnd={e => {
            if (x0.current === null || !multi) return;
            const dx = e.changedTouches[0].clientX - x0.current; x0.current = null;
            if (Math.abs(dx) > 40) go(pos + ((dx < 0) !== rtl() ? 1 : -1));
          }}>
          <span className="absolute z-2 top-4 start-4 py-[2px] px-[10px] rounded-pill bg-[rgba(10,10,11,0.6)] text-xs font-semibold [font-variant-numeric:tabular-nums]" aria-live="polite" hidden={!multi}>{ev ? `${pos + 1} / ${photos.length}` : ""}</span>
          <button className={LB_NAV + " start-4"} type="button" aria-label={labels.prev} hidden={!multi} onClick={() => go(pos - 1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          {/* key re-mounts the image so the CSS fade replays on every photo */}
          {/* eslint-disable-next-line @next/next/no-img-element -- full-size event photo, contained by CSS */}
          <img className="absolute inset-0 w-full h-full object-contain [animation:fade-in_380ms_ease]" key={`${seq}-${pos}`} src={photos[pos] || undefined} alt={ev ? `${ev.title} — ${pos + 1} / ${photos.length}` : ""} translate="no" />
          <button className={LB_NAV + " end-4"} type="button" aria-label={labels.next} hidden={!multi} onClick={() => go(pos + 1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
        <div className="flex gap-2 p-3 overflow-x-auto bg-graphite-900 [scrollbar-width:thin]" hidden={!multi} ref={thumbs}>
          {multi && photos.map((p, k) => (
            <button key={`${seq}-${k}`} className={LB_THUMB} type="button" aria-label={ev!.photoLabels[k]} aria-current={k === pos} onClick={() => go(k)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail */}
              <img className="w-full h-full object-cover" src={p} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <div className="relative p-8 overflow-y-auto [border-inline-start:1px_solid_var(--c-border-inv)] lte-860:static lte-860:overflow-visible lte-860:[border-inline-start:0] lte-860:p-6">
        <button className={LB_CLOSE} type="button" aria-label={labels.close} onClick={() => dlg.current?.close()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <div className="flex flex-wrap gap-2 mb-4">
          {ev && <><span className={LB_META}><IconCalendar />{ev.date}</span><span className={LB_META}><IconPin />{ev.location}</span></>}
        </div>
        <h2 className="text-xl leading-[1.2] mb-6 pe-12" id="event-dialog-t">{ev?.title}</h2>
        <p className="whitespace-pre-line text-text-inv-muted text-sm leading-[1.75]">{ev?.desc}</p>
      </div>
    </dialog>
  );
}

/* ---------- Tailwind classes (phase 3; were styles/pages/events.css) ---------- */

/* Year filter bar, sticky under the header. Only the -webkit- blur: the old build
   kept only that one (see the migration plan, "known bug"). */
const FILTERS =
  "sticky z-50 top-[calc(var(--header-top-h)-12px+var(--header-nav-h))] bg-[rgba(255,255,255,0.86)] [-webkit-backdrop-filter:saturate(180%)_blur(14px)] " +
  "[border-block-end:1px_solid_var(--c-border)] lte-900:top-[calc(var(--header-top-h)-12px)]";
const FILTERS_LIST = "flex gap-2 overflow-x-auto [scrollbar-width:none] py-3 [&::-webkit-scrollbar]:hidden";
const CHIP =
  "group flex-none inline-flex items-center gap-2 h-[42px] [padding:0_var(--sp-3)_0_var(--sp-4)] rounded-pill [border:1px_solid_var(--c-border)] [background:var(--c-white)] " +
  "font-heading text-sm font-medium text-graphite-600 [font-variant-numeric:tabular-nums] " +
  "[transition:background_var(--dur-fast),color_var(--dur-fast),border-color_var(--dur-fast),box-shadow_var(--dur-med)] " +
  "hover:[border-color:var(--c-red)] hover:text-red-deep " +
  "aria-pressed:[background:var(--c-red)] aria-pressed:[border-color:var(--c-red)] aria-pressed:text-[#fff] aria-pressed:[box-shadow:var(--sh-glow)]";
const CHIP_COUNT =
  "min-w-[26px] h-[26px] px-[6px] rounded-pill grid place-items-center bg-graphite-100 text-graphite-600 text-xs font-semibold " +
  "group-aria-pressed:bg-[rgba(255,255,255,0.22)] group-aria-pressed:text-[#fff]";

/* Event grid and cards. Cards enter with card-in, staggered by --i; while the
   filter animates with FLIP the grid carries .is-flipping and the entrance is off.
   "event" stays as a hook: the FLIP code collects the cards by it. */
const GRID = "grid gap-6 grid-cols-[repeat(3,1fr)] lte-1024:grid-cols-[repeat(2,1fr)] lte-640:grid-cols-[1fr]";
const EVENT =
  "event group relative isolate overflow-hidden flex flex-col w-full h-full text-start [background:var(--c-white)] [border:1px_solid_var(--c-border)] rounded-lg [box-shadow:var(--sh-sm)] " +
  "[transition:transform_var(--dur-med)_var(--ease-out),box-shadow_var(--dur-med),border-color_var(--dur-med)] " +
  "[animation-name:card-in] [animation-duration:600ms] [animation-timing-function:var(--ease-out)] [animation-fill-mode:both] [animation-delay:calc(var(--i,0)*50ms)] in-[.is-flipping]:[animation:none] " +
  "hover:[transform:translateY(-6px)] hover:[border-color:rgba(237,28,46,0.45)] hover:[box-shadow:var(--sh-glow)] " +
  "focus-visible:[transform:translateY(-6px)] focus-visible:[border-color:rgba(237,28,46,0.45)] focus-visible:[box-shadow:var(--sh-glow)]";
const EVENT_MEDIA =
  "relative aspect-[4/3] overflow-hidden bg-graphite-800 " +
  "after:content-[''] after:absolute after:inset-0 after:[background:linear-gradient(180deg,transparent_60%,rgba(10,10,11,0.55))] after:[transition:opacity_var(--dur-med)]";
const EVENT_IMG =
  "w-full h-full object-cover [transition:transform_1.2s_var(--ease-out)] group-hover:[transform:scale(1.08)] group-focus-visible:[transform:scale(1.08)]";
const EVENT_DATE =
  "absolute z-1 top-4 start-4 py-[6px] px-3 rounded-md bg-[rgba(255,255,255,0.92)] [backdrop-filter:blur(8px)] text-text " +
  "font-heading font-semibold text-xs tracking-[0.04em] [font-variant-numeric:tabular-nums] [box-shadow:var(--sh-sm)] " +
  "before:content-[''] before:inline-block before:w-[6px] before:h-[6px] before:rounded-[50%] before:bg-red before:me-2 before:align-middle";
const EVENT_PHOTOS =
  "absolute z-1 bottom-4 end-4 inline-flex items-center gap-[6px] py-1 px-[10px] rounded-pill bg-[rgba(10,10,11,0.6)] [backdrop-filter:blur(6px)] text-[#fff] " +
  "text-xs font-semibold [border:1px_solid_rgba(255,255,255,0.18)] [&_svg]:size-[14px]";
const EVENT_ARROW =
  "size-[18px] [transition:transform_var(--dur-med)_var(--ease-out)] rtl:[transform:scaleX(-1)] group-hover:[transform:translateX(4px)] rtl:group-hover:[transform:scaleX(-1)_translateX(4px)]";

/* Lightbox: photo stage (frame, prev/next, counter, thumbnails) beside the text;
   stacked under 860px with the close button on the dialog's top corner. */
const LIGHTBOX =
  "w-[min(96vw,1180px)] max-h-[92vh] p-0 [border:0] rounded-lg overflow-hidden bg-black text-text-inv [box-shadow:var(--sh-lg)] " +
  "backdrop:[background:rgba(10,10,11,0.9)] backdrop:[backdrop-filter:blur(8px)] " +
  "open:grid open:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] open:h-[min(92vh,760px)] open:[animation:modal-in_420ms_var(--ease-out)] " +
  "lte-860:open:block lte-860:open:h-auto lte-860:open:max-h-[92vh] lte-860:open:overflow-y-auto";
const LB_NAV =
  "absolute top-[50%] [translate:0_-50%] z-2 size-12 rounded-[50%] grid place-items-center [background:rgba(255,255,255,0.12)] [backdrop-filter:blur(6px)] " +
  "[border:1px_solid_rgba(255,255,255,0.2)] text-[#fff] [transition:background_var(--dur-fast),border-color_var(--dur-fast)] " +
  "hover:[background:var(--c-red)] hover:[border-color:var(--c-red)] [&_svg]:size-[22px] rtl:[&_svg]:[transform:scaleX(-1)] lte-860:size-10";
const LB_THUMB =
  "flex-none w-[72px] h-[54px] rounded-sm overflow-hidden [border:2px_solid_transparent] opacity-55 [transition:opacity_var(--dur-fast),border-color_var(--dur-fast)] " +
  "hover:opacity-90 aria-[current=true]:[border-color:var(--c-red)] aria-[current=true]:opacity-100";
const LB_META =
  "inline-flex items-center gap-[6px] py-1 px-3 rounded-pill [border:1px_solid_var(--c-border-inv)] text-xs font-semibold text-text-inv-muted [&_svg]:size-[14px] [&_svg]:text-red";
const LB_CLOSE =
  "absolute top-4 end-4 z-3 size-11 rounded-[50%] grid place-items-center [background:rgba(255,255,255,0.08)] text-[#fff] [transition:background_var(--dur-fast)] " +
  "hover:[background:var(--c-red)] [&_svg]:size-5 lte-860:[background:rgba(10,10,11,0.6)] lte-860:[backdrop-filter:blur(6px)]";
