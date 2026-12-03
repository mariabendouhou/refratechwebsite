"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IconArrow, IconArrowBack, IconCamera, IconClose } from "@/components/ui/icons";
import { useSlider } from "@/components/ui/useSlider";
import { leave, play, snap } from "@/lib/flip";
import type { PartnerField } from "@/types/content";
import { CONTAINER, DETAIL_CLOSE_BASE } from "@/components/ui/shared";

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
      <nav className={FILTERS} aria-label={labels.filterAria}>
        <div className={CONTAINER + " " + FILTERS_LIST} id="project-filters" ref={chipsRef}>
          <button className={CHIP} type="button" data-filter="all" aria-pressed={filter === "all"} onClick={() => onChip("all")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
            </svg>
            <span className={CHIP_TEXT}>{labels.all} <span className={CHIP_COUNT}>{total}</span></span>
          </button>
          {sectors.map(s => (
            <button key={s.id} className={CHIP} type="button" data-filter={s.id} aria-pressed={filter === s.id} onClick={() => onChip(s.id)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small sector icon sized by CSS */}
              <img src={s.icon} alt="" />
              <span className={CHIP_TEXT}>{s.title} <span className={CHIP_COUNT}>{s.projects.length}</span></span>
            </button>
          ))}
        </div>
      </nav>

      <div className={CONTAINER + " " + GROUPS} id="project-groups" aria-live="polite" ref={rootRef}>
        {sectors.map(s => (
          <section key={s.id} className={SECTOR} id={`sector-${s.id}`} data-sector={s.id} aria-labelledby={`sector-${s.id}-t`}
            hidden={filter !== "all" && filter !== s.id}>
            <header className={SECTOR_HEAD}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small sector icon sized by CSS */}
              <span className={SECTOR_ICON}><img src={s.icon} alt="" /></span>
              <h2 className={SECTOR_TITLE} id={`sector-${s.id}-t`}>{s.title}</h2>
              <span className={SECTOR_COUNT} aria-hidden="true">{String(s.projects.length).padStart(2, "0")}</span>
            </header>
            <ul className={CLIENTS}>
              {s.projects.map((p, i) => (
                <li key={i}>
                  <button className={CLIENT} type="button" data-sector={s.id} data-index={i} style={{ "--i": i % 12 }} aria-haspopup="dialog"
                    onClick={() => showProject(s, p)}>
                    {p.photos > 0 && <span className={CLIENT_PHOTOS} aria-label={p.photosLabel}><IconCamera />{p.photos}</span>}
                    <span className={CLIENT_LOGO}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- client logos of varying sizes, contained by CSS */}
                      <img className={CLIENT_LOGO_IMG} src={p.logo} alt="" loading="eager"
                        onError={e => {   /* thumbnail missing -> full logo -> REFRATECH placeholder */
                          const im = e.currentTarget, step = im.dataset.fallback;
                          if (!step) { im.dataset.fallback = "full"; im.src = p.logoFull; }
                          else if (step === "full") { im.dataset.fallback = "1"; im.src = labels.fallbackLogo; }
                        }} />
                    </span>
                    <span className={CLIENT_BODY}>
                      <span className={CLIENT_TEXT}>
                        {(p.year || p.kind) && (
                          <span className={CLIENT_META}>
                            {p.year && <span className={CLIENT_YEAR}>{p.year}</span>}
                            {p.kind && <span className={CLIENT_KIND}>{p.kind}</span>}
                          </span>
                        )}
                        <span className={CLIENT_NAME}>{p.name}</span>
                        {p.summary && <span className={CLIENT_SUMMARY}>{p.summary}</span>}
                      </span>
                      <span className={CLIENT_ARROW}><IconArrow /></span>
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
    <dialog className={DIALOG} id="project-dialog" aria-labelledby="project-dialog-t" ref={dlgRef} onKeyDown={slider.onKeyDown}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <button className={DETAIL_CLOSE_BASE + " [background:rgba(11,11,12,0.55)] lte-760:sticky lte-760:[grid-area:1_/_1] lte-760:[justify-self:end] lte-760:[align-self:start] lte-760:top-3 lte-760:m-3 lte-760:[box-shadow:var(--sh-lg)]"} type="button" aria-label={labels.close} onClick={() => dlgRef.current?.close()}><IconClose /></button>
      <div className={MEDIA}>
        <div className={VIEWPORT} ref={viewportRef}>
          <div className={TRACK} ref={trackRef} style={{ transform: slider.transform(pos) }} {...slider.touch}
            onLoadCapture={e => { if ((e.target as Element).tagName === "IMG") placeCaption((e.target as Element).closest<HTMLElement>(".project__slide")); }}>
            {gallery.map((g, k) => (
              <figure key={(p?.name ?? "") + k} aria-hidden={k !== pos}
                className={SLIDE[g.type]}
                style={{ "--slide-image": `url('${g.url}')` }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- gallery images of unknown size; caption placement needs naturalWidth */}
                <img className={SLIDE_IMG[g.type]} src={g.url} alt={g.alt} loading="lazy" decoding="async" />
                {g.caption ? <figcaption className={CAPTION}>{g.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </div>
        <div className={CONTROLS + (gallery.length < 2 ? " hidden" : "")}>
          <button className={NAV + " start-4"} type="button" aria-label={labels.prev} disabled={pos === 0} onClick={() => go(pos - 1)}><IconArrowBack /></button>
          <span className={STATUS} aria-live="polite">{gallery.length ? `${pos + 1} / ${gallery.length}` : ""}</span>
          <button className={NAV + " end-4"} type="button" aria-label={labels.next} disabled={pos >= gallery.length - 1} onClick={() => go(pos + 1)}><IconArrow /></button>
        </div>
      </div>
      <div className={MAIN}>
        <div className={CARD}>
          {/* eslint-disable-next-line @next/next/no-img-element -- small sector icon sized by CSS */}
          <p className={SECTOR_LINE}>{s && <><img src={s.icon} alt="" />{s.title}</>}</p>
          <h2 className={NAME} id="project-dialog-t">{p?.name}</h2>
          {p && (p.year || p.kind) && (
            <p className={CLIENT_META + " " + PROJECT_META}>
              {p.year && <span className={CLIENT_YEAR}>{p.year}</span>}
              {p.kind && <span className={CLIENT_KIND}>{p.kind}</span>}
            </p>
          )}
          <p className={DESC}>{p?.desc}</p>
        </div>
        {/* Same "Project overview" as the home page client window (catalogue data, already in the page language) */}
        <div className={CARD} translate="no" hidden={!p?.overview}>
          <p className={EYEBROW}>{p?.overview?.eyebrow}</p>
          <div className={FIELDS}>
            {p?.overview && (p.overview.fields.length
              ? p.overview.fields.map((f, i) => [
                  <span key={"l" + i} className={LABEL}>{f.label}</span>,
                  <span key={"v" + i} className={VALUE} lang={f.lang} dir={f.dir}>{f.value}</span>,
                ])
              : <span className={VALUE}>{p.overview.plain}</span>)}
          </div>
        </div>
      </div>
    </dialog>
  );
}

/* ---------- Class strings (phase 7 of docs/TAILWIND_MIGRATION_PLAN.md; were styles/pages/projects.css) ----------
   Hooks kept: sector, sector__head, client (FLIP collects them), project__slide
   (caption placement). Where old rules competed, the winner is kept by specificity:
   the selected chip ([&&[aria-pressed=true]]) outranks its hover. No after: utility
   may reach a chip without a separator: every after: utility also writes content
   (var(--tw-content), "" by default) and would create the pseudo-element. */

/** Sector bar: dark glass laid over the bottom of the hero (height --fbar-h, set on
    <main>); on phones a plain black 2-column grid under the hero, "All" across the top. */
const FILTERS =
  "relative z-2 [margin-block-start:calc(-1*var(--fbar-h))] [background:linear-gradient(180deg,rgba(10,10,11,0.42),rgba(10,10,11,0.62))] " +
  "[-webkit-backdrop-filter:blur(16px)_saturate(1.2)] [backdrop-filter:blur(16px)_saturate(1.2)] [border-block-start:1px_solid_rgba(255,255,255,0.14)] " +
  "[animation:fbar-rise_1000ms_var(--ease-out)_300ms_both] motion-reduce:[animation:none] " +
  "lte-640:[background:var(--c-black)] lte-640:[-webkit-backdrop-filter:none] lte-640:[backdrop-filter:none]";
const FILTERS_LIST =
  "grid grid-flow-col auto-cols-[minmax(0,1fr)] lte-640:px-0 " +
  "lte-640:grid-flow-row lte-640:grid-cols-[repeat(2,minmax(0,1fr))] lte-640:gap-px lte-640:[background:rgba(255,255,255,0.16)]";
/** Sector tab: white icon over the label; fading separators; red line on hover; the
    selected sector in the red gradient. */
const CHIP =
  "group/chip relative flex flex-col items-center [justify-content:flex-start] gap-3 min-h-[var(--fbar-h)] [padding:var(--sp-5)_var(--sp-3)_var(--sp-4)] text-center " +
  "font-heading text-md font-medium leading-[1.2] tracking-[0.01em] text-[rgba(255,255,255,0.82)] [background:transparent] cursor-pointer " +
  "[transition:background_var(--dur-med)_var(--ease-out),color_var(--dur-med)] " +
  "[&_img]:size-12 [&>svg]:size-12 [&_img]:object-contain [&>svg]:object-contain [&_img]:flex-none [&>svg]:flex-none [&_img]:text-[#fff] [&>svg]:text-[#fff] " +
  "[&_img]:[transition:transform_var(--dur-med)_var(--ease-out)] [&>svg]:[transition:transform_var(--dur-med)_var(--ease-out)] [&_img]:[filter:brightness(0)_invert(1)] " +
  "[&+&]:after:content-[''] [&+&]:after:absolute [&+&]:after:[inset-inline-start:-1px] [&+&]:after:[inset-block:22%] [&+&]:after:w-px " +
  "[&:not([aria-pressed=true])+&:not([aria-pressed=true])]:after:[background:linear-gradient(180deg,transparent,rgba(255,255,255,0.28),transparent)] " +
  "before:content-[''] before:absolute before:inset-x-0 before:[inset-block-start:-1px] before:h-[2px] before:[background:var(--c-red)] " +
  "before:[transform:scaleX(0)] before:[transform-origin:left] rtl:before:[transform-origin:right] before:[transition:transform_var(--dur-med)_var(--ease-out)] " +
  "hover:[background:rgba(255,255,255,0.06)] hover:text-[#fff] hover:before:[transform:scaleX(1)] " +
  "[&:hover_img]:[transform:translateY(-3px)] [&:hover>svg]:[transform:translateY(-3px)] " +
  "focus-visible:[outline:2px_solid_#fff] focus-visible:[outline-offset:-6px] " +
  "[&&[aria-pressed=true]]:text-[#fff] [&&[aria-pressed=true]]:font-semibold " +
  "[&&[aria-pressed=true]]:[background:linear-gradient(180deg,#F43546_0%,var(--c-red)_45%,var(--c-red-deep)_100%)] " +
  "[&&[aria-pressed=true]]:[box-shadow:inset_0_-4px_0_#FF5562,inset_0_1px_0_rgba(255,255,255,0.25),0_-12px_40px_-12px_rgba(237,28,46,0.6)] " +
  "[&&[aria-pressed=true]]:before:[transform:scaleX(0)] [&+&[aria-pressed=true]]:after:[background:0_0] [[aria-pressed=true]+&]:after:[background:0_0] " +
  "[&&[aria-pressed=true]_img]:[transform:translateY(-4px)_scale(1.06)] [&&[aria-pressed=true]>svg]:[transform:translateY(-4px)_scale(1.06)] " +
  "lte-960:text-sm lte-960:[&_img]:size-[38px] lte-960:[&>svg]:size-[38px] " +
  "lte-640:flex-row lte-640:text-start lte-640:min-h-[60px] lte-640:[padding:var(--sp-3)_var(--sp-4)] lte-640:gap-3 " +
  "lte-640:[background:rgb(20,20,22)] lte-640:first:col-[1/-1] lte-640:[&+&]:after:hidden lte-640:[&_img]:size-[28px] lte-640:[&>svg]:size-[28px] " +
  "lte-640:[&&[aria-pressed=true]]:[box-shadow:inset_0_-3px_0_#FF5562] " +
  "lte-640:[&&[aria-pressed=true]_img]:[transform:none] lte-640:[&&[aria-pressed=true]>svg]:[transform:none] lte-640:[&:hover_img]:[transform:none] lte-640:[&:hover>svg]:[transform:none]";
const CHIP_TEXT = "inline-flex items-center justify-center flex-wrap gap-2 lte-640:[justify-content:flex-start]";
const CHIP_COUNT =
  "min-w-[26px] h-[22px] px-[7px] rounded-pill inline-grid place-items-center [background:rgba(255,255,255,0.14)] text-[#fff] " +
  "text-xs font-semibold tabular-nums group-aria-pressed/chip:[background:rgba(255,255,255,0.24)]";

/* Sector groups: icon, title and count over a grid of client cards. */
const GROUPS = "[padding-block:var(--sp-8)_var(--sp-section)]";
const SECTOR = "sector [&+&]:mt-16";
const SECTOR_HEAD = "sector__head flex items-center gap-4 mb-6 pb-4 [border-block-end:1px_solid_var(--c-border)]";
const SECTOR_ICON = "size-[52px] rounded-md grid place-items-center bg-red-soft flex-none [&_img]:size-[30px] [&_img]:object-contain";
const SECTOR_TITLE = "text-xl";
const SECTOR_COUNT = "ms-auto font-heading font-bold text-xl text-red tabular-nums";
/** The card fills its row through flex stretch (Safari mis-sizes height:100% here). */
const CLIENTS =
  "grid gap-4 grid-cols-[repeat(auto-fill,minmax(220px,1fr))] [&>li]:flex [&>li]:min-w-0 lte-520:grid-cols-[repeat(2,1fr)] lte-520:gap-3";
/** Client card: entry motion only, no fade (staggered by --i); lifts on hover or focus. */
const CLIENT =
  "client group/client relative flex flex-col w-full flex-1 text-start [background:var(--c-white)] [border:1px_solid_var(--c-border)] rounded-lg overflow-hidden " +
  "[transition:transform_var(--dur-med)_var(--ease-out),box-shadow_var(--dur-med),border-color_var(--dur-med)] " +
  "[animation-name:client-in] [animation-duration:600ms] [animation-timing-function:var(--ease-out)] [animation-fill-mode:backwards] [animation-delay:calc(var(--i,0)*30ms)] " +
  "hover:[transform:translateY(-4px)] hover:[border-color:rgba(237,28,46,0.45)] hover:[box-shadow:var(--sh-glow)] " +
  "focus-visible:[transform:translateY(-4px)] focus-visible:[border-color:rgba(237,28,46,0.45)] focus-visible:[box-shadow:var(--sh-glow)]";
/** 3:2 logo box from padding-bottom; the logo is absolutely placed so its pixel size never sets the card height (iOS). */
const CLIENT_LOGO =
  "relative block h-0 [padding:0_0_66.6667%] [background:var(--c-white)] [border-block-end:1px_solid_var(--c-border)] [--logo-pad:var(--sp-5)] lte-520:[--logo-pad:var(--sp-3)]";
const CLIENT_LOGO_IMG =
  "absolute inset-0 w-full h-full p-[var(--logo-pad)] box-border object-contain " +
  "[transition:filter_var(--dur-med),opacity_var(--dur-med),transform_var(--dur-med)_var(--ease-out)] " +
  "group-hover/client:[filter:none] group-hover/client:opacity-100 group-hover/client:[transform:scale(1.04)] " +
  "group-focus-visible/client:[filter:none] group-focus-visible/client:opacity-100 group-focus-visible/client:[transform:scale(1.04)]";
const CLIENT_BODY = "flex [align-items:flex-start] gap-3 p-4 flex-1 lte-520:p-3";
/** One card per intervention: year + kind of work, the client, a one-line summary. */
const CLIENT_TEXT = "flex-1 min-w-0 flex flex-col gap-[6px]";
const CLIENT_META = "flex flex-wrap items-center gap-[6px]";
const CLIENT_YEAR = "py-px px-2 rounded-pill bg-red text-[#fff] font-heading [font-size:0.7rem] font-bold tracking-[0.02em]";
const CLIENT_KIND = "font-heading [font-size:0.66rem] font-semibold tracking-caps uppercase text-graphite-600";
const CLIENT_SUMMARY =
  "[font-size:0.75rem] leading-[1.4] text-graphite-600 " +
  "[display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden [overflow-wrap:anywhere]";
/** Project title: two lines at most (ellipsis beyond), every card keeps the two-line rhythm. */
const CLIENT_NAME =
  "flex-none font-heading font-semibold [font-size:0.82rem] leading-[1.35] tracking-[0.01em] text-text " +
  "[display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden [overflow-wrap:anywhere] min-h-[calc(2*1.35em)] lte-520:[font-size:0.74rem]";
const CLIENT_ARROW =
  "flex-none size-[30px] rounded-[50%] grid place-items-center [background:var(--c-graphite-100)] text-graphite-600 " +
  "[transition:background_var(--dur-fast),color_var(--dur-fast),transform_var(--dur-med)_var(--ease-out)] [&_svg]:size-4 rtl:[&_svg]:[transform:scaleX(-1)] " +
  "group-hover/client:[background:var(--c-red)] group-hover/client:text-[#fff] group-hover/client:[transform:rotate(-45deg)] " +
  "group-focus-visible/client:[background:var(--c-red)] group-focus-visible/client:text-[#fff] group-focus-visible/client:[transform:rotate(-45deg)] lte-520:hidden";
/** Small badge when the project has a photo gallery. */
const CLIENT_PHOTOS =
  "absolute top-3 end-3 inline-flex items-center gap-1 py-[2px] px-2 rounded-pill bg-black text-[#fff] [font-size:0.7rem] font-semibold [&_svg]:size-3";

/* Project dialog: one light viewer (image, caption on the picture's bottom edge, arrows
   and counter floating on it) beside a panel of white cards; stacked under 760px. */
const DIALOG =
  "w-[min(1200px,94vw)] h-[min(820px,90vh)] max-h-[92vh] p-0 [border:0] rounded-lg overflow-hidden [box-shadow:var(--sh-lg)] [background:#f4f5f7] text-[#111827] " +
  "open:grid open:grid-cols-[1.4fr_1fr] open:gap-x-0 open:[animation:modal-in_420ms_var(--ease-out)] " +
  "lte-760:max-h-[90dvh] lte-760:open:grid-cols-[minmax(0,1fr)] lte-760:open:grid-rows-[max-content_auto] lte-760:open:[align-content:start] lte-760:open:overflow-y-auto";
const MEDIA =
  "relative flex flex-col min-h-0 [background:var(--viewer-bg)] overflow-hidden [--viewer-bg:#f4f5f7] " +
  "lte-760:min-w-0 lte-760:[overflow:clip] lte-760:p-0 lte-760:[grid-area:1/1]";
const VIEWPORT = "flex-1 min-h-0 overflow-hidden lte-760:flex-none lte-760:aspect-[4/3]";
const TRACK = "flex h-full [transition:transform_520ms_var(--ease-out)] motion-reduce:[transition:none]";
/** Slides by type. Photos and certificates: a blurred copy of the image fills the
    letterbox, under a grain and a fade; a client logo sits on plain white. */
const SLIDE: Record<GallerySlide["type"], string> = {
  photo:
    "project__slide relative [flex:0_0_100%] h-full m-0 overflow-hidden [background:#eceef1] " +
    "before:content-[''] before:absolute before:z-0 before:inset-[-28px] before:[background:var(--slide-image,none)_center/cover_no-repeat] before:opacity-90 before:[transform:scale(1.07)] " +
    "before:[filter:blur(30px)_saturate(.35)_brightness(1.55)_contrast(.7)] " +
    "after:content-[''] after:absolute after:z-0 after:inset-0 after:pointer-events-none " +
    "after:[background:var(--grain),linear-gradient(180deg,rgba(244,245,247,0.55)_0%,rgba(244,245,247,0.35)_55%,rgba(244,245,247,0.25)_80%,var(--viewer-bg)_100%)]",
  certificate:
    "project__slide relative [flex:0_0_100%] h-full m-0 overflow-hidden [background:var(--viewer-bg)] " +
    "before:content-[''] before:absolute before:z-0 before:inset-[-28px] before:[background:var(--slide-image,none)_center/cover_no-repeat] before:opacity-90 before:[transform:scale(1.07)] " +
    "before:[filter:blur(34px)_saturate(.4)_brightness(1.6)_contrast(.7)] " +
    "after:content-[''] after:absolute after:z-0 after:inset-0 after:pointer-events-none " +
    "after:[background:var(--grain),linear-gradient(180deg,rgba(255,255,255,0.45)_0%,rgba(255,255,255,0)_22%,rgba(244,245,247,0)_55%,rgba(244,245,247,0.6)_80%,var(--viewer-bg)_100%)]",
  logo:
    "project__slide relative [flex:0_0_100%] h-full m-0 overflow-hidden [background:#fff] " +
    "after:content-[''] after:absolute after:z-0 after:inset-0 after:pointer-events-none after:[background:0_0]",
};
/** Certificates keep a paper margin; a logo leaves side room for the arrows. */
const SLIDE_IMG: Record<GallerySlide["type"], string> = {
  photo: "relative z-1 w-full h-full object-contain",
  certificate: "relative z-1 w-full h-full object-contain [padding:var(--sp-5)_var(--sp-5)_var(--sp-6)]",
  logo: "relative z-1 w-full h-full object-contain [padding:clamp(24px,6%,56px)_clamp(72px,10%,110px)]",
};
/** Caption on the picture's bottom edge (--cap-* set by placeCaption). */
const CAPTION =
  "absolute z-2 flex items-center gap-3 bottom-[var(--cap-b,0px)] left-[var(--cap-l,0px)] right-[var(--cap-r,0px)] [padding:var(--sp-7)_var(--sp-5)_var(--sp-4)] " +
  "[background:0_0] [text-shadow:0_1px_3px_rgba(0,0,0,0.55),0_0_12px_rgba(0,0,0,0.35)] font-heading text-xs font-semibold tracking-[0.12em] uppercase text-[#fff] " +
  "before:content-[''] before:w-[28px] before:h-[2px] before:bg-red before:flex-none";
const CONTROLS = "absolute inset-0 z-3 pointer-events-none";
/** Frosted arrow on the side edge; gone on the first / last slide. */
const NAV =
  "absolute top-[50%] [transform:translateY(-50%)] size-[46px] grid place-items-center rounded-[50%] pointer-events-auto text-[#111827] " +
  "[background:rgba(255,255,255,0.72)] [border:1px_solid_rgba(255,255,255,0.9)] [-webkit-backdrop-filter:blur(10px)_saturate(160%)] [box-shadow:0_6px_20px_-6px_rgba(17,24,39,0.35)] " +
  "[transition:background_var(--dur-fast),color_var(--dur-fast),opacity_var(--dur-fast),transform_var(--dur-fast)] " +
  "[&:hover:not(:disabled)]:[background:var(--c-red)] [&:hover:not(:disabled)]:[border-color:var(--c-red)] [&:hover:not(:disabled)]:text-[#fff] " +
  "[&:hover:not(:disabled)]:[transform:translateY(-50%)_scale(1.06)] focus-visible:[outline:2px_solid_var(--c-red)] focus-visible:[outline-offset:3px] " +
  "disabled:opacity-0 disabled:pointer-events-none [&_svg]:size-5 rtl:[&_svg]:[transform:scaleX(-1)]";
const STATUS =
  "absolute bottom-4 end-4 py-[6px] px-3 rounded-[999px] min-w-[4.5ch] text-center [background:rgba(255,255,255,0.72)] [-webkit-backdrop-filter:blur(10px)] " +
  "[box-shadow:0_4px_14px_-6px_rgba(17,24,39,0.3)] font-heading text-xs font-semibold text-[#111827] tabular-nums [direction:ltr]";
/** Info side: light panel with white cards. */
const MAIN =
  "flex flex-col gap-6 p-6 overflow-y-auto relative [background:#F4F5F7] [--pc-ink:#111827] [--pc-muted:#6B7280] [color:var(--pc-ink)] " +
  "lte-760:overflow-visible lte-760:[grid-area:2/1] lte-760:p-4 lte-760:gap-4";
const CARD =
  "[background:#FFFFFF] rounded-[16px] [border:1px_solid_rgba(17,24,39,0.05)] [box-shadow:0_1px_2px_rgba(17,24,39,0.04),0_12px_32px_-12px_rgba(17,24,39,0.14)] " +
  "p-[clamp(1.25rem,0.9rem+1vw,2rem)] min-w-0 [overflow-wrap:anywhere]";
const SECTOR_LINE =
  "inline-flex items-center gap-2 font-heading text-xs font-semibold tracking-[var(--tracking-label)] uppercase text-red mb-3 [&_img]:size-[18px]";
const NAME = "text-lg font-bold leading-[1.25] mb-6 [color:var(--pc-ink)]";
/** Year + kind under the title, pulled up into the title's bottom margin. */
const PROJECT_META = "[margin-block:calc(-1*var(--sp-2))_var(--sp-3)]";
const DESC = "whitespace-pre-line [color:var(--pc-muted)] text-sm leading-[1.7] [border-inline-start:3px_solid_var(--c-red)] ps-4";
/** "Project overview" (catalogue texts, same as the home page client window). */
const EYEBROW =
  "flex items-center gap-3 mb-6 font-heading text-xs font-semibold tracking-[var(--tracking-label)] uppercase text-red " +
  "before:content-[''] before:w-8 before:h-[2px] before:bg-red before:flex-none";
const FIELDS = "grid gap-1";
const LABEL = "font-heading font-semibold [color:var(--pc-ink)] [&:not(:first-child)]:mt-4";
const VALUE = "[color:var(--pc-muted)] leading-[1.6] whitespace-pre-line";
