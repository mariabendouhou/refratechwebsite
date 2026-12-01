"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IconArrow, IconArrowBack, IconCamera, IconClose } from "@/components/ui/icons";
import { useSlider } from "@/components/ui/useSlider";
import { leave, play, snap } from "@/lib/flip";
import type { PartnerField } from "@/types/content";

export type GallerySlide = { url: string; type: "photo" | "certificate" | "logo"; alt: string; caption: string };
export type ProjectView = {
  name: string; year: string; kind: string; summary: string;
  logo: string; logoFull: string; photos: number; photosLabel: string; desc: string;
  gallery: GallerySlide[];
  overview: { eyebrow: string; fields: PartnerField[]; plain: string } | null;
};
export type SectorView = { id: string; title: string; icon: string; projects: ProjectView[] };
export type ProjectsLabels = {
  all: string; filterAria: string; prev: string; next: string; close: string; fallbackLogo: string;
};

/* ==========================================================================
   PROJECTS — port of assets/js/pages/projects.js
   - Sector chips (All + sectors) synced with the URL hash (#cement …) so the
     Industries "See Projects" links open the right sector; FLIP re-arrangement.
   - Client cards open a dialog with the description, the catalogue overview
     and one dark gallery (photo / certificate / logo slides, caption overlay
     placed on the rendered image box via --cap-* variables).
   ========================================================================== */
export default function ProjectsBrowser({ sectors, labels }: { sectors: SectorView[]; labels: ProjectsLabels }) {
  const total = sectors.reduce((n, s) => n + s.projects.length, 0);
  const [filter, setFilter] = useState("all");
  const rootRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const pending = useRef<{ before?: ReturnType<typeof snap>; scroll: boolean } | null>(null);

  const flipItems = () => [...(rootRef.current?.querySelectorAll<HTMLElement>(".sector__head, .client") ?? [])];
  const flipKey = (el: HTMLElement) => el.classList.contains("client")
    ? `${el.dataset.sector}-${el.dataset.index}` : `h-${(el.closest(".sector") as HTMLElement).dataset.sector}`;

  const applyFilter = useCallback(async (raw: string, { scroll = false, animate = false } = {}) => {
    const id = sectors.some(s => s.id === raw) ? raw : "all";
    const my = ++run.current;
    let before;
    if (animate) {
      before = snap(flipItems(), flipKey);
      const leaving = [...(rootRef.current?.querySelectorAll<HTMLElement>(".sector") ?? [])]
        .filter(sec => !sec.hidden && id !== "all" && sec.dataset.sector !== id)
        .flatMap(sec => [...sec.querySelectorAll(".sector__head, .client")]);
      await leave(leaving);
      if (my !== run.current) return;                    // a newer click took over
      leaving.forEach(el => el.getAnimations().forEach(a => a.cancel()));
    }
    pending.current = { before, scroll };
    setFilter(id);
  }, [sectors]);

  /* after the new filter is in the DOM: glide cards, keep the active chip visible, scroll */
  useLayoutEffect(() => {
    const p = pending.current; pending.current = null;
    if (!p) return;
    if (p.before) play(flipItems(), flipKey, p.before);
    const chips = chipsRef.current, active = chips?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (chips && active && chips.scrollWidth > chips.clientWidth) chips.scrollLeft = active.offsetLeft - chips.offsetLeft - 16;
    if (p.scroll && rootRef.current) {
      const top = rootRef.current.getBoundingClientRect().top + window.scrollY - 200;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
    }
  }, [filter]);

  useEffect(() => {
    applyFilter(location.hash.slice(1));
    const onHash = () => applyFilter(location.hash.slice(1), { scroll: true, animate: true });
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [applyFilter]);

  const onChip = (id: string) => {
    history.replaceState(history.state, "", id === "all" ? location.pathname + location.search : "#" + id);
    applyFilter(id, { scroll: true, animate: true });
  };

  /* ---- dialog ---- */
  const [open, setOpen] = useState<{ s: SectorView; p: ProjectView } | null>(null);
  const dlgRef = useRef<HTMLDialogElement>(null);
  const showProject = (s: SectorView, p: ProjectView) => { setOpen({ s, p }); };

  return (
    <>
      <nav className="filters" aria-label={labels.filterAria}>
        <div className="container filters__list" id="project-filters" ref={chipsRef}>
          <button className="chip" type="button" data-filter="all" aria-pressed={filter === "all"} onClick={() => onChip("all")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
            </svg>
            <span className="chip__text">{labels.all} <span className="chip__count">{total}</span></span>
          </button>
          {sectors.map(s => (
            <button key={s.id} className="chip" type="button" data-filter={s.id} aria-pressed={filter === s.id} onClick={() => onChip(s.id)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small sector icon sized by CSS */}
              <img src={s.icon} alt="" />
              <span className="chip__text">{s.title} <span className="chip__count">{s.projects.length}</span></span>
            </button>
          ))}
        </div>
      </nav>

      <div className="container projects" id="project-groups" aria-live="polite" ref={rootRef}>
        {sectors.map(s => (
          <section key={s.id} className="sector" id={`sector-${s.id}`} data-sector={s.id} aria-labelledby={`sector-${s.id}-t`}
            hidden={filter !== "all" && filter !== s.id}>
            <header className="sector__head">
              {/* eslint-disable-next-line @next/next/no-img-element -- small sector icon sized by CSS */}
              <span className="sector__icon"><img src={s.icon} alt="" /></span>
              <h2 className="sector__title" id={`sector-${s.id}-t`}>{s.title}</h2>
              <span className="sector__count" aria-hidden="true">{String(s.projects.length).padStart(2, "0")}</span>
            </header>
            <ul className="clients">
              {s.projects.map((p, i) => (
                <li key={i}>
                  <button className="client" type="button" data-sector={s.id} data-index={i} style={{ "--i": i % 12 }} aria-haspopup="dialog"
                    onClick={() => showProject(s, p)}>
                    {p.photos > 0 && <span className="client__photos" aria-label={p.photosLabel}><IconCamera />{p.photos}</span>}
                    <span className="client__logo">
                      {/* eslint-disable-next-line @next/next/no-img-element -- client logos of varying sizes, contained by CSS */}
                      <img src={p.logo} alt="" loading="eager"
                        onError={e => {   /* thumbnail missing -> full logo -> REFRATECH placeholder */
                          const im = e.currentTarget, step = im.dataset.fallback;
                          if (!step) { im.dataset.fallback = "full"; im.src = p.logoFull; }
                          else if (step === "full") { im.dataset.fallback = "1"; im.src = labels.fallbackLogo; }
                        }} />
                    </span>
                    <span className="client__body">
                      <span className="client__text">
                        {(p.year || p.kind) && (
                          <span className="client__meta">
                            {p.year && <span className="client__year">{p.year}</span>}
                            {p.kind && <span className="client__kind">{p.kind}</span>}
                          </span>
                        )}
                        <span className="client__name">{p.name}</span>
                        {p.summary && <span className="client__summary">{p.summary}</span>}
                      </span>
                      <span className="client__arrow"><IconArrow /></span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <ProjectDialog dlgRef={dlgRef} open={open} labels={labels} />
    </>
  );
}

/* Caption overlay sits on the bottom edge of the RENDERED picture (object-fit:
   contain leaves a letterbox whose size depends on each image's aspect ratio). */
function placeCaption(fig: HTMLElement | null) {
  const img = fig?.querySelector("img"), cap = fig?.querySelector("figcaption");
  if (!fig || !cap || !img || !img.naturalWidth || !fig.clientWidth) return;
  const cs = getComputedStyle(img);
  const pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight);
  const pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
  const bw = img.clientWidth - pl - pr, bh = img.clientHeight - pt - pb;      // content box
  const k = Math.min(bw / img.naturalWidth, bh / img.naturalHeight);
  let w = img.naturalWidth * k, left = img.offsetLeft + pl + (bw - w) / 2;
  const h = img.naturalHeight * k, top = img.offsetTop + pt + (bh - h) / 2;
  if (w < 300) { left = 0; w = fig.clientWidth; }                             // very narrow scans: full width
  fig.style.setProperty("--cap-l", Math.max(0, left).toFixed(1) + "px");
  fig.style.setProperty("--cap-r", Math.max(0, fig.clientWidth - left - w).toFixed(1) + "px");
  fig.style.setProperty("--cap-b", Math.max(0, fig.clientHeight - top - h).toFixed(1) + "px");
}
const placeAllCaptions = (track: HTMLElement | null) => track?.querySelectorAll<HTMLElement>(".project__slide").forEach(placeCaption);

function ProjectDialog({ dlgRef, open, labels }: {
  dlgRef: React.RefObject<HTMLDialogElement | null>; open: { s: SectorView; p: ProjectView } | null; labels: ProjectsLabels;
}) {
  const gallery = open?.p.gallery ?? [];
  const slider = useSlider(gallery.length);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const { setPos } = slider;


  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => placeAllCaptions(trackRef.current));
    ro.observe(vp);
    return () => ro.disconnect();
  }, []);

  /* opening a project: jump to slide 0 without animating, then show the dialog */
  useLayoutEffect(() => {
    if (!open) return;
    const track = trackRef.current;
    if (track) track.style.transition = "none";
    setPos(0);
    requestAnimationFrame(() => {
      if (track) { void track.offsetWidth; track.style.transition = ""; }
    });
    const dlg = dlgRef.current;
    if (dlg && !dlg.open) dlg.showModal();
    placeAllCaptions(track);
  }, [open, setPos, dlgRef]);

  const { pos, go } = slider;
  const p = open?.p, s = open?.s;
  return (
    <dialog className="project" id="project-dialog" aria-labelledby="project-dialog-t" ref={dlgRef} onKeyDown={slider.onKeyDown}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <button className="detail__close" type="button" aria-label={labels.close} onClick={() => dlgRef.current?.close()}><IconClose /></button>
      <div className={"project__media" + (gallery.length < 2 ? " is-single" : "")}>
        <div className="project__viewport" ref={viewportRef}>
          <div className="project__track" ref={trackRef} style={{ transform: slider.transform(pos) }} {...slider.touch}
            onLoadCapture={e => { if ((e.target as Element).tagName === "IMG") placeCaption((e.target as Element).closest<HTMLElement>(".project__slide")); }}>
            {gallery.map((g, k) => (
              <figure key={(p?.name ?? "") + k} aria-hidden={k !== pos}
                className={"project__slide project__slide--" + g.type}
                style={{ "--slide-image": `url('${g.url}')` }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- gallery images of unknown size; caption placement needs naturalWidth */}
                <img src={g.url} alt={g.alt} loading="lazy" decoding="async" />
                {g.caption ? <figcaption>{g.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </div>
        <div className="project__controls">
          <button className="project__nav project__prev" type="button" aria-label={labels.prev} disabled={pos === 0} onClick={() => go(pos - 1)}><IconArrowBack /></button>
          <span className="project__status" aria-live="polite">{gallery.length ? `${pos + 1} / ${gallery.length}` : ""}</span>
          <button className="project__nav project__next" type="button" aria-label={labels.next} disabled={pos >= gallery.length - 1} onClick={() => go(pos + 1)}><IconArrow /></button>
        </div>
      </div>
      <div className="project__main">
        <div className="project__card project__intro">
          {/* eslint-disable-next-line @next/next/no-img-element -- small sector icon sized by CSS */}
          <p className="project__sector">{s && <><img src={s.icon} alt="" />{s.title}</>}</p>
          <h2 className="project__name" id="project-dialog-t">{p?.name}</h2>
          {p && (p.year || p.kind) && (
            <p className="client__meta project__meta">
              {p.year && <span className="client__year">{p.year}</span>}
              {p.kind && <span className="client__kind">{p.kind}</span>}
            </p>
          )}
          <p className="project__desc">{p?.desc}</p>
        </div>
        {/* Same "Project overview" as the home page client window (catalogue data, already in the page language) */}
        <div className="project__card project__overview" translate="no" hidden={!p?.overview}>
          <p className="project__eyebrow">{p?.overview?.eyebrow}</p>
          <div className="project__fields">
            {p?.overview && (p.overview.fields.length
              ? p.overview.fields.map((f, i) => [
                  <span key={"l" + i} className="project__label">{f.label}</span>,
                  <span key={"v" + i} className="project__value" lang={f.lang} dir={f.dir}>{f.value}</span>,
                ])
              : <span className="project__value">{p.overview.plain}</span>)}
          </div>
        </div>
      </div>
    </dialog>
  );
}
