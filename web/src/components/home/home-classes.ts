/* Home page as Tailwind class strings (phase 10 of docs/TAILWIND_MIGRATION_PLAN.md;
   were styles/pages/home.css, home-cutaway.css, partners.css, solutions.css and the
   stats / figures part of styles/main.css).
   Hook classes kept (read by scripts): hero, hero__media, hero__glow, hero__content,
   hero__eyebrow, hero__line, hero__lead, hero-btn (hero-fire-engine.js);
   cutaway__sticky, cutaway__stage, cutaway__labels, cutaway__dots, cut-step
   (cutaway-engine.js); bar (FiguresChart); sx-card (SolutionsExplorer).
   The elements the engines create themselves (the cutaway SVG, its labels, the
   fire video) keep plain CSS in globals.css.
   Several states (is-static, is-drawn, is-active, is-front) are classes set by
   scripts: they are matched with [.is-static_&] / group-[.is-drawn] / [&.is-x]. */

/* ---------- Hero: one photo, the furnace ignition layers, the copy on the left ---------- */

/** Dark gradient on the copy side (physical left in every language), lighter vignette top and bottom. */
export const HERO =
  "hero relative isolate overflow-hidden min-h-[clamp(600px,calc(100svh-var(--header-top-h)),900px)] flex items-center bg-x-black text-x-white " +
  "pt-[clamp(4rem,3rem+4vw,6.5rem)] pb-[clamp(9rem,7rem+5vw,11.5rem)] " +
  "before:content-[''] before:absolute before:inset-0 before:-z-1 " +
  "before:[background:linear-gradient(90deg,rgba(8,11,14,0.72)_0%,rgba(8,11,14,0.52)_32%,rgba(8,11,14,0.22)_58%,rgba(8,11,14,0.02)_80%),linear-gradient(180deg,rgba(8,11,14,0.30)_0%,rgba(8,11,14,0)_22%,rgba(8,11,14,0)_70%,rgba(8,11,14,0.50)_100%)] " +
  "lte-1100:before:[background:linear-gradient(90deg,rgba(8,11,14,0.94)_0%,rgba(8,11,14,0.82)_45%,rgba(8,11,14,0.45)_75%,rgba(8,11,14,0.25)_100%),linear-gradient(180deg,rgba(8,11,14,0.4)_0%,rgba(8,11,14,0)_25%,rgba(8,11,14,0)_65%,rgba(8,11,14,0.7)_100%)] " +
  "lte-760:min-h-0 lte-760:[align-items:flex-end] lte-760:pt-[7.5rem] lte-760:pb-[8.5rem] " +
  "lte-760:before:[background:linear-gradient(180deg,rgba(8,11,14,0.55)_0%,rgba(8,11,14,0.55)_30%,rgba(8,11,14,0.85)_60%,rgba(8,11,14,0.96)_100%)]";
export const HERO_MEDIA = "hero__media absolute inset-0 -z-2 lte-760:[&_img]:[object-position:center_top]";
/** WebGL flames and canvas sparks, between the dark gradient and the copy. */
export const HERO_LAYER = "absolute inset-0 -z-1 pointer-events-none w-full h-full";
/** Furnace light: hero-fire-engine.js sets its opacity and the --glow-* / --floor-* positions. */
export const HERO_GLOW =
  "hero__glow " + HERO_LAYER + " opacity-0 [will-change:opacity] [mix-blend-mode:screen] " +
  "[background:radial-gradient(circle_var(--glow-r,30vw)_at_var(--glow-x,62%)_var(--glow-y,58%),rgba(255,150,50,0.34)_0%,rgba(240,90,30,0.16)_38%,rgba(237,28,46,0.05)_70%,rgba(237,28,46,0)_100%),radial-gradient(ellipse_calc(var(--glow-r,30vw)*1.1)_calc(var(--glow-r,30vw)*0.22)_at_var(--floor-x,52%)_var(--floor-y,88%),rgba(255,120,40,0.20)_0%,rgba(255,120,40,0)_100%)] " +
  "[&.is-static]:opacity-[0.45]";
export const HERO_LAYOUT = "w-full max-w-[1600px] mx-auto px-[clamp(1.25rem,0.2rem+4.6vw,6rem)]";
/** Copy block, always on the physical left; the headline uses the full width. */
export const HERO_CONTENT = "hero__content w-fit max-w-none ml-0 mr-auto lte-760:w-full";

/** Entrance (html.hero-intro, then .hero-intro-out from hero-fire-engine.js): the copy waits
    for the ignition, then rises in, each part after its --intro-delay. */
const INTRO =
  "js:hero-intro:opacity-0 js:hero-intro:[transform:translateY(24px)] js:hero-intro:[transition:none] " +
  "js:hero-intro-out:opacity-100 js:hero-intro-out:[transform:none] js:hero-intro-out:[transition-property:opacity,transform] js:hero-intro-out:[transition-behavior:normal,normal] " +
  "js:hero-intro-out:[transition-duration:600ms,700ms] js:hero-intro-out:[transition-timing-function:var(--ease-out),var(--ease-out)] " +
  "js:hero-intro-out:[transition-delay:var(--intro-delay,0ms)]";

export const HERO_EYEBROW =
  "hero__eyebrow " + INTRO + " font-text [font-size:clamp(0.72rem,0.66rem+0.25vw,0.86rem)] font-medium tracking-[0.24em] uppercase text-x-red " +
  "mb-[clamp(1rem,0.7rem+1vw,1.6rem)] rtl:text-right lte-760:tracking-[0.12em]";
/** Arabic: no negative tracking (it breaks letter joins), taller lines for the dots. */
export const HERO_TITLE =
  INTRO + " [--intro-delay:40ms] font-heading font-bold [font-size:clamp(2rem,1rem+3vw,4rem)] leading-[1.1] tracking-[-0.025em] " +
  "mb-[clamp(1.5rem,1rem+1.6vw,2.5rem)] rtl:tracking-[0] rtl:leading-[1.38] rtl:[font-size:clamp(2.3rem,1.2rem+4.6vw,5.4rem)]";
export const HERO_LINE = "hero__line block";
export const HERO_LINE_ACCENT = HERO_LINE + " text-x-red";
/** Sustainability statement: leaf + thin green line (the leaf stays on the outer, left side in Arabic). */
export const HERO_ECO =
  INTRO + " [--intro-delay:140ms] flex items-center gap-4 max-w-[680px] mb-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] rtl:flex-row-reverse rtl:ms-auto";
export const HERO_LEAF = "flex-none w-[34px] h-[34px] text-x-green lte-760:w-[28px] lte-760:h-[28px]";
export const HERO_LEAD =
  "hero__lead [font-size:clamp(0.98rem,0.92rem+0.3vw,1.15rem)] leading-[1.75] text-[rgba(255,255,255,0.84)] ps-4 [border-inline-start:2px_solid_var(--x-green)] " +
  "rtl:ps-0 rtl:[border-inline-start:0] rtl:pe-4 rtl:[border-inline-end:2px_solid_var(--x-green)]";
export const HERO_CTAS = INTRO + " [--intro-delay:240ms] flex flex-wrap gap-3 lte-760:flex-col lte-760:[align-items:stretch]";
/** Catalogue buttons. Only the -webkit- blur: the old build dropped the standard one (plan §10). */
const HERO_BTN_BASE =
  "hero-btn inline-flex items-center justify-center gap-[10px] min-h-[56px] py-0 px-[1.6rem] rounded-pill font-text [font-size:0.95rem] font-semibold whitespace-nowrap text-x-white " +
  "[-webkit-backdrop-filter:blur(6px)] " +
  "[transition:background_var(--dur-fast),border-color_var(--dur-fast),box-shadow_var(--dur-med)_var(--ease-out),transform_var(--dur-med)_var(--ease-out)] " +
  "[&_svg]:w-[19px] [&_svg]:h-[19px] [&_svg]:flex-none hover:[transform:translateY(-1px)] " +
  "focus-visible:[outline:2px_solid_var(--x-white)] focus-visible:[outline-offset:3px] lte-760:w-full lte-760:min-h-[52px] " +
  "motion-reduce:[transition:none] motion-reduce:hover:[transform:none]";
/** Dark outlined button. */
export const HERO_BTN =
  HERO_BTN_BASE + " [background:rgba(8,11,14,0.35)] [border:1px_solid_rgba(255,255,255,0.55)] hover:[background:rgba(255,255,255,0.10)] hover:[border-color:var(--x-white)]";
/** Red button: the catalogue in the visitor's language (French for Arabic visitors). */
export const HERO_BTN_PRIMARY =
  HERO_BTN_BASE + " [background:var(--x-red)] [border:1px_solid_var(--x-red)] [box-shadow:0_12px_30px_-12px_rgba(243,22,43,0.8)] " +
  "hover:[background:var(--x-red-deep)] hover:[border-color:var(--x-red-deep)]";

/* ---------- Floating industry panel (overlaps the hero's lower edge) ---------- */

export const SECTORS =
  "relative z-2 max-w-[1600px] mx-auto mt-[clamp(-7.5rem,-4rem_-_3vw,-5rem)] px-[clamp(1rem,0.2rem+3.4vw,4.5rem)]";
export const SECTORS_PANEL =
  "grid grid-cols-[repeat(4,1fr)] bg-x-white rounded-[22px] [box-shadow:0_30px_60px_-24px_rgba(8,11,14,0.35),0_2px_6px_rgba(8,11,14,0.06)] " +
  "py-[clamp(0.75rem,0.4rem+1vw,1.5rem)] px-[clamp(0.5rem,0.2rem+1vw,1.25rem)] lte-760:grid-cols-[repeat(2,1fr)] lte-760:p-2";
/** One cell; thin separators (a 2 × 2 grid on phones). Rises in with the hero copy. */
export const SECTOR_LI =
  "flex [&+&]:[border-inline-start:1px_solid_#E4E6E9] lte-760:[&+&]:[border-inline-start:0] " +
  "lte-760:[&&:nth-child(even)]:[border-inline-start:1px_solid_#E4E6E9] lte-760:[&:nth-child(n+3)]:[border-block-start:1px_solid_#E4E6E9] " +
  INTRO;
export const SECTOR_DELAYS = ["[--intro-delay:300ms]", "[--intro-delay:340ms]", "[--intro-delay:380ms]", "[--intro-delay:420ms]"];
export const SECTOR =
  "group/sector flex-1 flex items-center justify-center gap-[clamp(0.9rem,0.5rem+1vw,1.6rem)] py-[clamp(0.75rem,0.5rem+0.6vw,1.1rem)] px-4 mx-2 rounded-[16px] text-x-black " +
  "[transition:background_var(--dur-med)_var(--ease-out)] hover:[background:#F7F7F8] focus-visible:[outline:2px_solid_var(--x-red)] focus-visible:[outline-offset:2px] " +
  "lte-1100:flex-col lte-1100:text-center lte-1100:gap-3 lte-760:m-0 lte-760:py-4 lte-760:px-2 lte-760:min-h-[132px]";
export const SECTOR_ICON =
  "flex-none grid place-items-center w-[clamp(64px,50px+1.6vw,84px)] [aspect-ratio:1] rounded-[50%] [background:var(--x-red-pale)] " +
  "[transition:transform_var(--dur-med)_var(--ease-out),background_var(--dur-med)] [&_svg]:w-[60%] [&_svg]:h-[60%] [&_svg]:overflow-visible " +
  "group-hover/sector:[transform:translateY(-2px)] group-hover/sector:[background:#FBD9DD] motion-reduce:[transition:none] motion-reduce:group-hover/sector:[transform:none]";
export const SECTOR_LABEL =
  "font-heading font-semibold leading-[1.3] [font-size:clamp(1rem,0.85rem+0.5vw,1.35rem)] group-hover/sector:text-x-red-deep lte-760:[font-size:0.98rem]";

/* ---------- Partner logos: sector chips + an infinite marquee (still and centred when short) ---------- */

export const PARTNERS = "group/partners pt-12 pb-16 overflow-hidden";
export const PARTNERS_FILTERS = "flex flex-wrap justify-center gap-2 mb-6";
/** Sector chip (a button: its background is set with the shorthand, plan §10). */
export const PCHIP =
  "group/chip inline-flex items-center gap-2 h-[38px] py-0 pr-3 pl-4 [border:1px_solid_var(--c-border)] rounded-pill [background:var(--c-white)] " +
  "font-heading text-sm font-medium text-graphite-600 " +
  "[transition:background_var(--dur-fast),color_var(--dur-fast),border-color_var(--dur-fast),box-shadow_var(--dur-med)] " +
  "hover:[border-color:var(--c-red)] hover:text-red-deep " +
  "aria-pressed:[background:var(--c-red)] aria-pressed:[border-color:var(--c-red)] aria-pressed:text-[#fff] aria-pressed:[box-shadow:var(--sh-glow)]";
export const PCHIP_COUNT =
  "text-xs font-semibold text-red [font-variant-numeric:tabular-nums] group-aria-pressed/chip:text-[rgba(255,255,255,0.85)]";
/** Edges fade out. */
export const PARTNERS_VIEWPORT =
  "[-webkit-mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]";
const MARQUEE_BASE = "flex [--gap:var(--sp-5)] gap-(--gap) motion-reduce:flex-wrap";
/** Scrolling strip (the list is rendered twice); pauses on hover or keyboard focus. */
export const MARQUEE =
  MARQUEE_BASE + " w-max [animation-name:marquee] [animation-duration:var(--marquee-dur,120s)] [animation-timing-function:linear] [animation-iteration-count:infinite] " +
  "rtl:[animation-name:marquee-rtl] group-hover/partners:[animation-play-state:paused] focus-within:[animation-play-state:paused] " +
  "motion-reduce:[animation:none] motion-reduce:w-auto motion-reduce:justify-center";
/** Fewer than 7 logos: no animation, centred. */
export const MARQUEE_STILL = MARQUEE_BASE + " [animation:none] w-auto justify-center";
const MARQUEE_LIST_BASE =
  "flex gap-(--gap) m-0 p-0 [list-style:none] [&>li]:flex motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:aria-hidden:hidden";
export const MARQUEE_LIST = MARQUEE_LIST_BASE;
export const MARQUEE_LIST_STILL = MARQUEE_LIST_BASE + " flex-wrap justify-center";
/** Reference display only: no hover lift (the logos are not clickable). */
export const LOGO_CARD =
  "flex-none w-[178px] h-[128px] p-3 grid grid-rows-[1fr_auto] items-center gap-[6px] overflow-hidden bg-white [border:1px_solid_var(--c-border)] rounded-md " +
  "cursor-default text-center [transition:border-color_var(--dur-med),box-shadow_var(--dur-med),transform_var(--dur-med)_var(--ease-out)] " +
  "lte-760:w-[150px] lte-760:h-[112px]";
export const LOGO_CARD_IMG =
  "grid place-items-center min-h-0 h-full " +
  "[&_img]:w-auto [&_img]:h-auto [&_img]:max-w-full [&_img]:max-h-[66px] [&_img]:object-contain [&_img]:[mix-blend-mode:multiply] " +
  "[&_img]:[transition:filter_var(--dur-med),opacity_var(--dur-med)]";
export const LOGO_CARD_VARIANT =
  "block overflow-hidden text-ellipsis whitespace-nowrap font-heading [font-size:0.66rem] font-semibold tracking-[0.06em] uppercase text-graphite-600";

/* ---------- Business figures: light grey band, frosted chart and stat cards ---------- */

/** Soft grey gradient; ::before = vignette, ::after = neutral lights behind the frosted glass. */
export const FIGURES =
  "relative overflow-hidden text-text " +
  "[background:linear-gradient(118deg,rgba(255,255,255,0.55)_0%,transparent_34%,transparent_72%,rgba(255,255,255,0.35)_100%),linear-gradient(180deg,#EDEDEF_0%,#E6E6E9_55%,#DFDFE3_100%)] " +
  "before:content-[''] before:absolute before:inset-0 before:z-0 before:pointer-events-none " +
  "before:[background:radial-gradient(120%_90%_at_50%_40%,transparent_55%,rgba(10,10,11,0.10)_100%)] " +
  "after:content-[''] after:absolute after:inset-0 after:z-0 after:pointer-events-none " +
  "after:[background:radial-gradient(360px_260px_at_66%_34%,rgba(48,61,82,0.28),transparent_70%),radial-gradient(260px_200px_at_8%_18%,rgba(255,255,255,0.35),transparent_70%)]";
export const FIGURES_INNER = "relative z-1";

/** Chart: FiguresChart adds is-drawn once it is in view (bars grow, labels and line follow).
    Only the -webkit- blur, as the old build (plan §10). */
export const CHART =
  "group/chart grid grid-cols-[32px_1fr] gap-3 h-[420px] pt-8 px-6 pb-6 [background:rgba(255,255,255,0.45)] [border:1px_solid_rgba(255,255,255,0.60)] rounded-lg " +
  "[box-shadow:0_12px_40px_rgba(10,10,11,0.10)] [-webkit-backdrop-filter:blur(20px)_saturate(160%)] " +
  "lte-640:h-[340px] lte-640:pt-6 lte-640:px-3 lte-640:pb-3 lte-640:grid-cols-[24px_1fr]";
export const CHART_AXIS = "flex flex-col justify-between pb-[32px] text-xs text-text-muted text-end leading-[0]";
export const CHART_PLOT = "relative";
export const CHART_GRID =
  "absolute [inset:0_0_32px_0] flex flex-col justify-between [&_i]:block [&_i]:h-px [&_i]:[background:rgba(10,10,11,0.08)] [&_i:last-child]:[background:rgba(10,10,11,0.32)]";
export const CHART_BARS = "absolute inset-0 grid grid-cols-[repeat(7,1fr)] gap-[clamp(8px,2vw,28px)] px-[clamp(4px,1.5vw,20px)]";
/** One year; the bottom 32px hold its label (the bar's % height resolves against the rest). */
export const BAR = "bar group/bar relative flex flex-col [justify-content:flex-end] h-full pb-[32px]";
export const BAR_COL =
  "relative w-1/2 [align-self:center] h-0 rounded-[6px_6px_2px_2px] [background:linear-gradient(180deg,#FF5A5A_0%,var(--c-red)_35%,var(--c-red-deep)_100%)] " +
  "[box-shadow:0_0_0_1px_rgba(255,255,255,0.04),0_-6px_30px_-8px_var(--c-red-glow)] " +
  "[transition-property:height,filter] [transition-behavior:normal,normal] [transition-duration:1200ms,var(--dur-fast)] [transition-timing-function:var(--ease-out),ease] [transition-delay:calc(var(--i)*110ms)] " +
  "group-[.is-drawn]/chart:h-(--h) group-hover/bar:[filter:brightness(1.15)]";
export const BAR_YEAR = "absolute bottom-0 start-0 w-full h-[32px] grid place-items-center text-sm text-text-muted font-heading lte-640:text-xs";
/** Growth label above the bar. No translate in LTR: the old minifier dropped "translate: -50% 0" (only the RTL "50%" survived). */
const BAR_GROWTH =
  "absolute z-2 bottom-[calc(100%+8px)] start-1/2 rtl:[translate:50%] py-[2px] px-2 rounded-pill [font-size:0.72rem] font-semibold whitespace-nowrap font-heading " +
  "opacity-0 [transform:translateY(6px)] [transition-property:opacity,transform] [transition-behavior:normal,normal] [transition-duration:var(--dur-med),var(--dur-med)] [transition-timing-function:ease,var(--ease-out)] " +
  "[transition-delay:calc(var(--i)*110ms+900ms)] group-[.is-drawn]/chart:opacity-100 group-[.is-drawn]/chart:[transform:none] " +
  "lte-640:[font-size:0.6rem] lte-640:py-px lte-640:px-1";
export const BAR_GROWTH_UP = BAR_GROWTH + " text-[#15803D] [background:rgba(34,197,94,0.16)]";
export const BAR_GROWTH_DOWN = BAR_GROWTH + " text-red-deep [background:rgba(237,28,46,0.14)]";
/** Trend line through the bar tops: draws after the bars, the dots pop in one by one. */
export const CHART_TREND = "absolute inset-0 w-full h-full overflow-visible pointer-events-none z-1";
export const CHART_LINE =
  "[fill:none] [stroke:var(--c-red-deep)] [stroke-width:2] [stroke-linejoin:round] [stroke-linecap:round] [filter:drop-shadow(0_0_5px_rgba(237,28,46,0.45))] " +
  "[stroke-dasharray:1] [stroke-dashoffset:1] [transition:stroke-dashoffset_1400ms_cubic-bezier(0.65,0,0.35,1)_1500ms] group-[.is-drawn]/chart:[stroke-dashoffset:0]";
export const CHART_POINT =
  "[fill:var(--c-white)] [stroke:var(--c-red)] [stroke-width:2] opacity-0 [transform:scale(0.2)] [transform-box:fill-box] [transform-origin:center] " +
  "[transition-property:opacity,transform] [transition-behavior:normal,normal] [transition-duration:300ms,400ms] [transition-timing-function:ease,var(--ease-out)] [transition-delay:calc(1500ms+var(--i)*200ms)] " +
  "group-[.is-drawn]/chart:opacity-100 group-[.is-drawn]/chart:[transform:none]";

export const STATS = "grid grid-cols-[repeat(4,1fr)] gap-4 mt-8 lte-960:grid-cols-[repeat(2,1fr)] lte-420:grid-cols-[1fr]";
/** Frosted-glass stat card (only the -webkit- blur, plan §10). It carries data-reveal, whose
    transition and transform outranked its own: those are no-js: only. */
export const STAT =
  "relative overflow-hidden py-8 px-6 [border:1px_solid_rgba(255,255,255,0.55)] rounded-lg [background:rgba(255,255,255,0.35)] " +
  "[box-shadow:0_8px_32px_rgba(10,10,11,0.08)] [-webkit-backdrop-filter:blur(18px)_saturate(160%)] " +
  "no-js:[transition:border-color_var(--dur-med),box-shadow_var(--dur-med),transform_var(--dur-med)_var(--ease-out)] " +
  "hover:[background:rgba(255,255,255,0.60)] hover:[border-color:rgba(237,28,46,0.50)] hover:[box-shadow:var(--sh-glow)] no-js:hover:[transform:translateY(-4px)] " +
  "before:content-[''] before:absolute before:end-[-60px] before:top-[-60px] before:w-[160px] before:h-[160px] before:rounded-[50%] " +
  "before:[background:radial-gradient(circle,var(--c-red-glow),transparent_70%)] before:opacity-0 before:[transition:opacity_var(--dur-med)] hover:before:opacity-100 " +
  "lte-767:text-center";
export const STAT_ICON = "w-[38px] h-[38px] text-red mb-3 opacity-90 lte-767:block lte-767:mx-auto";
const STAT_VALUE_BASE = "block font-heading font-bold text-red [font-variant-numeric:tabular-nums]";
export const STAT_VALUE = STAT_VALUE_BASE + " [font-size:clamp(2.4rem,1.8rem+2vw,3.4rem)] leading-[1] tracking-[-0.03em]";
export const STAT_VALUE_TEXT = STAT_VALUE_BASE + " [font-size:clamp(1.4rem,1.1rem+1vw,1.9rem)] leading-[1.15] tracking-[-0.01em]";
export const STAT_LABEL = "block mt-3 text-text-muted text-sm";

/* ---------- Inside the lining: pinned scroll cutaway (cutaway-engine.js) ----------
   The engine sets --cw-draw / --cw-heat / --cw-progress on the section, and is-static
   (reduced motion: the diagram stays pinned while the captions scroll under it). */

export const CUTAWAY =
  "relative h-[420vh] bg-graphite-100 text-text [--cw-top:calc(var(--header-top-h)-12px+var(--header-nav-h))] lte-900:[--cw-top:calc(var(--header-top-h)-12px)] " +
  "lte-767:h-[320vh] [&.is-static]:h-auto [&.is-static]:py-section";
export const CUTAWAY_STICKY =
  "cutaway__sticky sticky top-(--cw-top) h-[calc(100vh-var(--cw-top))] supports-[height:100dvh]:h-[calc(100dvh-var(--cw-top))] flex items-center overflow-hidden " +
  "[.is-static_&]:static [.is-static_&]:h-auto [.is-static_&]:overflow-visible";
/** Static mode: block, not grid (a sticky stage must cover the captions' scroll range). */
export const CUTAWAY_GRID =
  "relative w-full grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-12 items-center lte-1023:grid-cols-[1fr] lte-1023:gap-4 [.is-static_&]:block";
/** Keeps the SVG viewBox ratio so the HTML labels can be placed in %. */
export const CUTAWAY_STAGE =
  "cutaway__stage relative w-[min(100%,calc((100vh-var(--cw-top)-60px)*1000/700))] [aspect-ratio:1000/700] mx-auto " +
  "lte-1023:w-[min(100%,calc((100vh-var(--cw-top))*0.55*1000/700))] lte-767:w-[calc(100%+40px)] lte-767:mx-[-20px] " +
  "[.is-static_&]:sticky [.is-static_&]:z-2 [.is-static_&]:top-[calc(var(--header-top-h)-12px+8px)] [.is-static_&]:w-[calc(100%+40px)] [.is-static_&]:mx-[-20px] " +
  "[.is-static_&]:[aspect-ratio:620/740] [.is-static_&]:pb-3 [.is-static_&]:bg-graphite-100 [.is-static_&]:[box-shadow:0_14px_24px_-16px_rgba(10,10,11,0.28)]";
export const CUTAWAY_LABELS = "cutaway__labels absolute inset-0 pointer-events-none";
export const CUTAWAY_PANEL = "relative lte-1023:max-w-[640px] lte-1023:mx-auto [.is-static_&]:mt-8";
export const CUTAWAY_DOTS =
  "cutaway__dots flex gap-[6px] mb-6 lte-767:mb-3 short-768:mb-3 [.is-static_&]:hidden " +
  "[&_i]:block [&_i]:w-[28px] [&_i]:h-[3px] [&_i]:rounded-[2px] [&_i]:[background:rgba(10,10,11,0.14)] [&_i]:[transition:background_var(--dur-med)] " +
  "[&_i.is-active]:[background:var(--c-red)]";
export const CUTAWAY_STEPS = "grid [.is-static_&]:gap-8";
/** One caption at a time, swapping in place (is-active from the engine): the outgoing one leaves quickly, then the new one arrives. */
export const CUT_STEP =
  "cut-step [grid-area:1_/_1] opacity-0 [transform:translateY(24px)] pointer-events-none [transition:opacity_220ms_ease,transform_220ms_ease] " +
  "[&.is-active]:opacity-100 [&.is-active]:[transform:none] [&.is-active]:pointer-events-auto " +
  "[&.is-active]:[transition:opacity_500ms_var(--ease-out)_200ms,transform_600ms_var(--ease-out)_200ms] " +
  "[.is-static_&]:[grid-area:auto] [.is-static_&]:opacity-100 [.is-static_&]:[transform:none] [.is-static_&]:pointer-events-auto " +
  "[.is-static_&+&]:pt-8 [.is-static_&+&]:[border-block-start:1px_solid_var(--c-border)]";
export const CUT_STEP_NUM = "block font-heading font-semibold text-sm text-red tracking-caps mb-2 short-768:mb-1";
export const CUT_STEP_EYEBROW = "block text-xs font-semibold tracking-caps uppercase text-text-muted mb-3";
export const CUT_STEP_TITLE = "text-xl mb-3 lte-1023:text-lg lte-767:text-lg short-768:text-lg short-768:mb-2";
export const CUT_STEP_TEXT =
  "text-text-muted text-md leading-[1.6] lte-767:[font-size:0.95rem] lte-767:leading-[1.55] short-768:text-sm short-768:leading-[1.55]";
/** The first caption is the introduction: larger, in the heading font. */
export const CUT_STEP_INTRO = "text-text font-heading text-lg leading-[1.4] lte-767:text-md short-768:text-md";
/** ≥44px touch target. In Arabic the arrow stays mirrored on hover (the old rule outranked the hover one). */
export const CUT_STEP_MORE =
  "inline-flex items-center gap-2 mt-6 font-heading font-semibold text-sm text-black py-[12px] [border-block-end:1px_solid_rgba(237,28,46,0.55)] " +
  "[&_svg]:w-[18px] [&_svg]:h-[18px] [&_svg]:text-red [&_svg]:[transition:transform_var(--dur-med)_var(--ease-out)] " +
  "hover:[&_svg]:[transform:translateX(4px)] rtl:[&_svg]:[transform:scaleX(-1)] rtl:hover:[&_svg]:[transform:scaleX(-1)] lte-767:mt-4 short-768:mt-3";
export const CUTAWAY_PROGRESS =
  "absolute inset-x-0 bottom-0 h-[2px] [background:rgba(10,10,11,0.09)] [&_i]:block [&_i]:h-full [&_i]:w-[calc(var(--cw-progress,0)*100%)] [&_i]:[background:var(--c-red)] " +
  "[.is-static_&]:hidden";

/* ---------- Our Solutions explorer (desktop: list + featured photo; phones: stacked cards) ---------- */

/** Section colours, and red diagonal accents in the bottom corners (physical sides in every language). */
export const SX =
  "relative overflow-hidden [background:var(--sx-bg)] text-(color:--sx-ink) py-section " +
  "[--sx-bg:#F7F7F5] [--sx-red:var(--c-red)] [--sx-ink:#191E25] [--sx-muted:#5B616B] [--sx-line:#E6E6E2] " +
  "before:content-[''] before:absolute before:bottom-0 before:w-[220px] before:h-[220px] before:pointer-events-none before:opacity-90 " +
  "before:left-0 before:[clip-path:polygon(0_100%,0_62%,38%_100%)] before:[background:linear-gradient(45deg,#9E0F1B,var(--sx-red))] " +
  "after:content-[''] after:absolute after:bottom-0 after:w-[220px] after:h-[220px] after:pointer-events-none after:opacity-90 " +
  "after:right-0 after:[clip-path:polygon(100%_100%,100%_50%,50%_100%)] after:[background:linear-gradient(135deg,transparent_50%,var(--sx-red)_50%,#9E0F1B_100%)]";
export const SX_HEAD = "flex [align-items:flex-end] justify-between gap-8 flex-wrap mb-8";
export const SX_TRACK = "relative z-1 lte-899:hidden";
export const SX_GRID =
  "grid gap-[clamp(1rem,0.4rem+1.2vw,1.75rem)] [align-items:stretch] grid-cols-[minmax(280px,0.95fr)_minmax(0,2fr)] h-[clamp(600px,74vh,700px)] " +
  "w900-1199:grid-cols-[minmax(250px,290px)_minmax(0,1fr)]";
const CARD_SHADOW = "[box-shadow:0_24px_50px_-28px_rgba(25,30,37,0.35),0_1px_3px_rgba(25,30,37,0.06)]";
export const SX_LIST_WRAP = "flex min-h-0 py-2 [background:#fff] rounded-[18px] " + CARD_SHADOW;
export const SX_LIST = "flex-1 grid grid-rows-[repeat(var(--sx-count),minmax(0,1fr))] px-4";
/** Service row; the selected one sits on a red pill wider than the card (::before). */
export const SX_ROW =
  "group/row relative isolate grid grid-cols-[28px_30px_minmax(0,1fr)_16px] items-center gap-3 px-2 text-start text-(color:--sx-ink) " +
  "[border-block-end:1px_solid_#EEEEEB] [font-size:0.95rem] leading-[1.25] [transition:color_250ms_ease] last:[border-block-end:0] " +
  "before:content-[''] before:absolute before:inset-y-[2px] before:[inset-inline:calc(-1*var(--sp-4)-6px)] before:-z-1 before:rounded-[12px] " +
  "before:[background:var(--sx-red)] before:[box-shadow:0_14px_28px_-12px_rgba(237,28,46,0.75)] before:opacity-0 before:[transform:scale(0.96)] " +
  "before:[transition:opacity_250ms_ease,transform_350ms_var(--ease-out)] " +
  "hover:text-(color:--sx-red) aria-[current=true]:text-[#fff] aria-[current=true]:[border-color:transparent] " +
  "aria-[current=true]:before:opacity-100 aria-[current=true]:before:[transform:none] focus-visible:[outline-offset:-3px] " +
  "motion-reduce:[transition:none]! motion-reduce:before:[transition:none]!";
export const SX_NUM =
  "font-heading font-bold [font-size:0.9rem] text-(color:--sx-muted) [font-variant-numeric:tabular-nums] group-aria-[current=true]/row:text-[#fff]";
export const SX_ICON =
  "w-[28px] h-[28px] text-(color:--sx-ink) [transition:color_250ms] group-hover/row:text-(color:--sx-red) group-aria-[current=true]/row:text-[#fff]";
export const SX_NAME = "font-heading font-bold overflow-hidden [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]";
export const SX_GO =
  "w-[16px] h-[16px] text-[#8C929A] [transition:transform_300ms_var(--ease-out),color_250ms] rtl:[transform:scaleX(-1)] " +
  "group-hover/row:text-(color:--sx-red) group-hover/row:[transform:translateX(3px)] rtl:group-hover/row:[transform:scaleX(-1)_translateX(3px)] " +
  "group-aria-[current=true]/row:text-[#fff]";

/** Featured photo + text. Two photo layers cross-fade (is-front, set by SolutionsExplorer). */
export const SX_STAGE =
  "relative isolate overflow-hidden rounded-[20px] [background:#121316] min-h-0 [box-shadow:0_34px_60px_-30px_rgba(12,13,15,0.6)] " +
  "after:content-[''] after:absolute after:inset-0 after:z-1 after:pointer-events-none " +
  "after:[background:linear-gradient(0deg,rgba(12,13,15,0.95)_0%,rgba(12,13,15,0.7)_30%,rgba(12,13,15,0.1)_62%,rgba(12,13,15,0)_100%)]";
export const SX_IMG =
  "absolute inset-0 w-full h-full object-cover z-0 opacity-0 [scale:1.05] [transition:opacity_650ms_ease,scale_1400ms_var(--ease-out)] " +
  "[&.is-front]:opacity-100 [&.is-front]:[scale:1] motion-reduce:[transition:none]!";
/** Text over the photo: fades out while the service changes (swapping) or while the group panel is open. */
export const SX_CONTENT =
  "absolute inset-x-0 bottom-0 z-2 p-[clamp(1.5rem,1rem+1.4vw,2.5rem)] text-[#fff] [transition:opacity_180ms_ease,transform_180ms_ease] motion-reduce:[transition:none]!";
export const SX_CONTENT_SWAPPING = " opacity-0 [transform:translateY(8px)]";
export const SX_CONTENT_HIDDEN = " opacity-0 [transform:translateY(-8px)]";
export const SX_N =
  "flex items-center gap-3 font-heading font-bold [font-size:clamp(2.2rem,1.6rem+1.6vw,3.2rem)] leading-[1] text-(color:--sx-red) " +
  "after:content-[''] after:order-[-1] after:w-[52px] after:h-[5px] after:rounded-[3px] after:[background:var(--sx-red)] rtl:after:order-1";
export const SX_TITLE = "font-bold my-3 [font-size:clamp(1.7rem,1.2rem+1.6vw,2.6rem)] leading-[1.15]";
export const SX_LEAD =
  "max-w-[58ch] text-[rgba(255,255,255,0.88)] [font-size:1.02rem] leading-[1.7] mb-6 overflow-hidden [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical]";
/** "View Details" (.btn lives in the components layer: its hover glow and colour are repeated because utilities outrank it). */
export const SX_MORE =
  "btn [--btn-bg:var(--sx-red)] min-h-[54px] px-[1.9rem] [font-size:1rem] [box-shadow:0_14px_30px_-14px_rgba(237,28,46,0.85)] " +
  "hover:[--btn-bg:var(--c-red-deep)] hover:[box-shadow:var(--sh-glow)] group/btn";
/** Chevron of the group toggle. The specificity steps keep the old winners: the .btn arrow
    rules (mirrored in Arabic, hover nudge) against the toggle's own (hover drop, open = upside down). */
export const SX_CHEV =
  "w-[18px] h-[18px] [transition:transform_350ms_var(--ease-out)] rtl:[transform:scaleX(-1)] group-hover/btn:[transform:translateY(2px)] " +
  "group-aria-expanded/btn:[&&]:[transform:rotate(180deg)] rtl:group-hover/btn:[&&&]:[transform:scaleX(-1)_translateX(3px)] " +
  "motion-reduce:[transition:none]! motion-reduce:[transform:none]!";
export const SX_DOTS = "flex gap-[8px] mt-6";
export const SX_DOT =
  "w-[9px] h-[9px] rounded-[9px] [background:rgba(255,255,255,0.45)] [transition:width_350ms_var(--ease-out),background_250ms] hover:[background:rgba(255,255,255,0.8)] " +
  "aria-[current=true]:w-[34px] aria-[current=true]:[background:var(--sx-red)] motion-reduce:[transition:none]!";

/** "Installation" group panel: a frosted panel slides up over the photo, the cards rise one by one. */
const SX_SUB_BASE =
  "absolute inset-0 z-3 flex flex-col gap-4 p-[clamp(1.25rem,0.8rem+1.2vw,2rem)] " +
  "[background:linear-gradient(180deg,rgba(12,13,15,0.78),rgba(12,13,15,0.92))] [-webkit-backdrop-filter:blur(10px)] [backdrop-filter:blur(10px)] text-[#fff] " +
  "motion-reduce:[transition:none]! motion-reduce:[transform:none]!";
export const SX_SUB =
  SX_SUB_BASE + " opacity-0 invisible [transform:translateY(24px)] [transition:opacity_380ms_var(--ease-out),transform_520ms_var(--ease-out),visibility_0s_linear_520ms]";
export const SX_SUB_OPEN =
  SX_SUB_BASE + " opacity-100 visible [transform:none] [transition:opacity_380ms_var(--ease-out),transform_520ms_var(--ease-out),visibility_0s]";
export const SX_SUB_HEAD = "flex items-center justify-between gap-4";
export const SX_SUB_TITLE =
  "flex items-baseline gap-3 font-heading font-bold [font-size:clamp(1.3rem,1rem+0.9vw,1.8rem)] [&_span]:text-(color:--sx-red)";
export const SX_SUB_CLOSE =
  "inline-flex items-center gap-2 min-h-[44px] py-0 px-4 rounded-pill [border:1px_solid_rgba(255,255,255,0.35)] text-[#fff] font-heading font-semibold [font-size:0.9rem] " +
  "[transition:background_var(--dur-fast),border-color_var(--dur-fast)] [&_svg]:w-[18px] [&_svg]:h-[18px] " +
  "hover:[background:var(--sx-red)] hover:[border-color:var(--sx-red)] focus-visible:[outline:2px_solid_#fff] focus-visible:[outline-offset:2px]";
export const SX_SUB_LIST =
  "flex-1 min-h-0 grid grid-cols-[repeat(3,minmax(0,1fr))] gap-4 [align-items:start] [align-content:center] w900-1199:gap-3";

/** One grouped solution, in the desktop panel ("panel") or unfolded inside the phone card ("card"). */
const SUB_ITEM_BASE = "group/sub flex overflow-hidden min-h-0 [background:#fff] text-(color:--sx-ink) rounded-[14px]";
export const SUB = {
  panel: {
    item: SUB_ITEM_BASE + " flex-col [box-shadow:0_18px_40px_-24px_rgba(0,0,0,0.6)] opacity-0 [transform:translateY(28px)_scale(0.98)] " +
      "[transition:opacity_300ms_ease,transform_300ms_ease] motion-reduce:[transition:none]! motion-reduce:[transform:none]!",
    open: " opacity-100 [transform:none] [transition-property:opacity,transform] [transition-behavior:normal,normal] [transition-duration:500ms,650ms] " +
      "[transition-timing-function:var(--ease-out),var(--ease-out)] [transition-delay:calc(140ms+var(--k)*90ms)]",
    media: "aspect-[4/3] w900-1199:aspect-[16/10]",
    body: "p-4 w900-1199:p-3",
    title: "[font-size:1.05rem]",
    lead: "[-webkit-line-clamp:4] w900-1199:[-webkit-line-clamp:3]",
    more: "mt-2",
  },
  card: {
    item: SUB_ITEM_BASE + " flex-row [border:1px_solid_var(--sx-line)] [box-shadow:none] opacity-0 [transform:translateY(12px)] " +
      "[transition:opacity_250ms_ease,transform_250ms_ease] lte-380:flex-col motion-reduce:[transition:none]! motion-reduce:[transform:none]!",
    open: " opacity-100 [transform:none] [transition-property:opacity,transform] [transition-behavior:normal,normal] [transition-duration:450ms,550ms] " +
      "[transition-timing-function:var(--ease-out),var(--ease-out)] [transition-delay:calc(120ms+var(--k)*90ms)]",
    media: "w-[34%] [aspect-ratio:auto] min-h-[120px] lte-380:w-full lte-380:aspect-[16/9] lte-380:min-h-0",
    body: "p-3",
    title: "[font-size:0.98rem]",
    lead: "[-webkit-line-clamp:3]",
    more: "mt-auto",
  },
} as const;
export const SUB_MEDIA =
  "relative [background:#121316] overflow-hidden flex-none [&_img]:w-full [&_img]:h-full [&_img]:object-cover " +
  "[&_img]:[transition:transform_900ms_var(--ease-out)] group-hover/sub:[&_img]:[transform:scale(1.05)]";
export const SUB_BODY = "flex flex-col gap-2 flex-1";
export const SUB_TITLE = "flex items-center gap-2 font-bold leading-[1.25]";
export const SUB_ICON = "w-[22px] h-[22px] text-(color:--sx-red) flex-none";
export const SUB_LEAD =
  "text-(color:--sx-muted) [font-size:0.88rem] leading-[1.55] overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical]";
export const SUB_MORE =
  "[align-self:flex-start] inline-flex items-center gap-[6px] py-[4px] font-heading font-bold [font-size:0.85rem] text-(color:--sx-red) " +
  "[border-block-end:1px_solid_rgba(237,28,46,0.35)] [transition:color_var(--dur-fast),border-color_var(--dur-fast)] " +
  "[&_svg]:w-[15px] [&_svg]:h-[15px] [&_svg]:[transition:transform_300ms_var(--ease-out)] " +
  "hover:text-red-deep hover:[border-color:var(--c-red-deep)] hover:[&_svg]:[transform:translateX(3px)] " +
  "rtl:[&_svg]:[transform:scaleX(-1)] rtl:hover:[&_svg]:[transform:scaleX(-1)_translateX(3px)]";

/** Phones: the services as stacked cards; the one being read is highlighted (is-active, set by an observer). */
export const SX_CARDS = "hidden lte-899:grid lte-899:gap-6";
export const SX_CARD =
  "sx-card overflow-hidden [background:#fff] [border:1px_solid_var(--sx-line)] rounded-[14px] [transition:border-color_300ms,box-shadow_300ms] " +
  "[&.is-active]:[border-color:rgba(237,28,46,0.5)] [&.is-active]:[box-shadow:0_16px_34px_-18px_rgba(237,28,46,0.45)]";
export const SX_CARD_MEDIA = "relative aspect-[16/10] [background:#121316] [&_img]:w-full [&_img]:h-full [&_img]:object-cover";
export const SX_CARD_N =
  "absolute top-3 start-3 py-[4px] px-[10px] rounded-pill [background:var(--sx-red)] text-[#fff] font-heading font-bold text-sm";
export const SX_CARD_BODY = "p-6";
export const SX_CARD_TITLE = "font-bold flex items-center gap-3 text-lg mb-3";
export const SX_CARD_ICON = "w-[26px] h-[26px] text-(color:--sx-red) flex-none";
export const SX_CARD_LEAD = "text-(color:--sx-muted) mb-2";
export const SX_CARD_MORE = "btn btn--sm [--btn-bg:var(--sx-red)] mt-3 hover:[--btn-bg:var(--c-red-deep)] group/btn";
/** Unfolding list inside the Installation card (grid rows 0fr → 1fr). */
const SX_CARD_SUB_BASE = "grid [transition:grid-template-rows_480ms_var(--ease-out)] motion-reduce:[transition:none]! motion-reduce:[transform:none]!";
export const SX_CARD_SUB = SX_CARD_SUB_BASE + " grid-rows-[0fr]";
export const SX_CARD_SUB_OPEN = SX_CARD_SUB_BASE + " grid-rows-[1fr]";
export const SX_CARD_SUB_INNER = "min-h-0 overflow-hidden";
export const SX_CARD_SUB_LIST = "grid gap-3 pt-0 px-4 pb-6";
