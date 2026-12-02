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
      <nav className="filters" aria-label={labels.filterAria}>
        <div className={CONTAINER + " filters__list"} id="event-filters" ref={chipsRef}>
          <button className="chip" type="button" data-filter="all" aria-pressed={filter === "all"} onClick={() => onChip("all")}>
            {labels.all} <span className="chip__count">{events.length}</span>
          </button>
          {years.map(y => (
            <button key={y} className="chip" type="button" data-filter={y} aria-pressed={filter === y} onClick={() => onChip(y)}>
              {y} <span className="chip__count">{events.filter(e => e.year === y).length}</span>
            </button>
          ))}
        </div>
      </nav>
      <div className={CONTAINER + " events"}>
        <ul className={"event-grid" + (flipping ? " is-flipping" : "")} id="event-grid" aria-live="polite" ref={gridRef}>
          {list.map((e, i) => (
            <li key={`${filter}-${e.idx}`}>
              <button className="event" type="button" data-idx={e.idx} style={{ "--i": i }} aria-haspopup="dialog"
                onClick={() => { setCurrent(e); setOpenSeq(n => n + 1); }}>
                <span className="event__media">
                  {/* eslint-disable-next-line @next/next/no-img-element -- event photos of mixed sizes, cropped by CSS */}
                  <img src={e.photos[0]} alt={e.title} loading={i < 4 ? "eager" : "lazy"} />
                  <span className="event__date">{e.date}</span>
                  {e.photos.length > 1 && <span className="event__photos" aria-label={e.photosLabel}><IconCamera />{e.photos.length}</span>}
                </span>
                <span className="event__body">
                  <span className="event__title">{e.title}</span>
                  <span className="event__loc"><IconPin />{e.location}</span>
                  <span className="event__excerpt">{e.desc}</span>
                  <span className="event__more">{labels.more} <IconArrow /></span>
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
    <dialog className="lightbox" id="event-dialog" aria-labelledby="event-dialog-t" ref={dlg}
      onClick={e => { if (e.target === dlg.current) dlg.current.close(); }}
      onKeyDown={e => {
        if (!multi) return;
        if (e.key === "ArrowRight") go(pos + (rtl() ? -1 : 1));
        if (e.key === "ArrowLeft") go(pos + (rtl() ? 1 : -1));
      }}>
      <div className="lb__stage">
        <div className="lb__frame"
          onTouchStart={e => { x0.current = e.touches[0].clientX; }}
          onTouchEnd={e => {
            if (x0.current === null || !multi) return;
            const dx = e.changedTouches[0].clientX - x0.current; x0.current = null;
            if (Math.abs(dx) > 40) go(pos + ((dx < 0) !== rtl() ? 1 : -1));
          }}>
          <span className="lb__counter" aria-live="polite" hidden={!multi}>{ev ? `${pos + 1} / ${photos.length}` : ""}</span>
          <button className="lb__nav lb__prev" type="button" aria-label={labels.prev} hidden={!multi} onClick={() => go(pos - 1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          {/* key re-mounts the image so the CSS fade replays on every photo */}
          {/* eslint-disable-next-line @next/next/no-img-element -- full-size event photo, contained by CSS */}
          <img key={`${seq}-${pos}`} src={photos[pos] || undefined} alt={ev ? `${ev.title} — ${pos + 1} / ${photos.length}` : ""} translate="no" />
          <button className="lb__nav lb__next" type="button" aria-label={labels.next} hidden={!multi} onClick={() => go(pos + 1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
        <div className="lb__thumbs" hidden={!multi} ref={thumbs}>
          {multi && photos.map((p, k) => (
            <button key={`${seq}-${k}`} type="button" aria-label={ev!.photoLabels[k]} aria-current={k === pos} onClick={() => go(k)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail */}
              <img src={p} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <div className="lb__info">
        <button className="lb__close" type="button" aria-label={labels.close} onClick={() => dlg.current?.close()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <div className="lb__meta">
          {ev && <><span><IconCalendar />{ev.date}</span><span><IconPin />{ev.location}</span></>}
        </div>
        <h2 className="lb__title" id="event-dialog-t">{ev?.title}</h2>
        <p className="lb__desc">{ev?.desc}</p>
      </div>
    </dialog>
  );
}
