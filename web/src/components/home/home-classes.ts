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

/** The banner veil (--hero-overlay: shade on the copy side and the bottom edge, as on About). */
export const HERO =
  "hero relative isolate overflow-hidden min-h-[clamp(600px,calc(100svh-var(--header-top-h)),900px)] flex items-center bg-x-black text-x-white " +
  "py-[clamp(4rem,3rem+4vw,6.5rem)] " +
  "before:content-[''] before:absolute before:inset-0 before:-z-1 " +
  "before:[background:linear-gradient(0deg,rgba(10,10,11,0.45)_0%,rgba(10,10,11,0)_35%)] " +
  "lte-760:min-h-0 lte-760:[align-items:flex-end] lte-760:pt-[7.5rem] lte-760:pb-12";
export const HERO_MEDIA = "hero__media absolute inset-0 -z-2 [&_img]:[filter:brightness(0.92)] [&_img]:size-full [&_img]:max-w-none [&_img]:object-cover [&_img]:[object-position:70%_center] lte-760:[&_img]:[object-position:center_top]";
/** One hero photo, stacked: the visible one fades in over 1 s. */
export const HERO_SLIDE = "absolute inset-0 block size-full motion-safe:[transition:opacity_1s_ease]";
/** Furnace slide: the photo's own light backdrop, the furnace whole in the space right of the
    red panel (bottom-aligned, never cut). Phones: across the top, above the red veil. */
export const HERO_FURNACE_BG = "[background:linear-gradient(90deg,#fdfcff_0%,#eef5ff_50%,#d6ecfe_100%)]";
export const HERO_FURNACE =
  "absolute right-0 bottom-0 w-auto! h-auto! max-h-[94%]! max-w-[calc(100%_-_max(46%,700px))]! object-contain! " +
  "[mask-image:linear-gradient(90deg,transparent_0%,#000_12%),linear-gradient(180deg,transparent_0%,#000_18%)] [mask-composite:intersect] " +
  "lte-760:top-4 lte-760:bottom-auto lte-760:left-0 lte-760:mx-auto lte-760:max-w-full! lte-760:max-h-[48%]!";
/** Slide dots: under the photo (right of the red panel); centred on phones. */
export const HERO_DOTS = "absolute bottom-6 z-3 flex gap-2.5 right-[calc((100%_-_max(48%,740px))/2)] translate-x-1/2 lte-760:right-1/2 lte-760:bottom-4";
export const HERO_DOT = "block size-3 rounded-full cursor-pointer border-2 border-x-white bg-[rgba(0,0,0,0.25)] p-0 shadow-[0_0_6px_rgba(0,0,0,0.55)] transition-[background-color,transform] duration-200 hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-x-white aria-[current=true]:bg-x-white";
/** WebGL flames and canvas sparks, between the dark gradient and the copy. */
export const HERO_LAYER = "absolute inset-0 -z-1 pointer-events-none w-full h-full";
/** Furnace light: hero-fire-engine.js sets its opacity and the --glow-* / --floor-* positions. */
export const HERO_GLOW =
  "hero__glow " + HERO_LAYER + " opacity-0 [will-change:opacity] [mix-blend-mode:screen] " +
  "[background:radial-gradient(circle_var(--glow-r,30vw)_at_var(--glow-x,62%)_var(--glow-y,58%),rgba(255,150,50,0.34)_0%,rgba(240,90,30,0.16)_38%,rgba(237,28,46,0.05)_70%,rgba(237,28,46,0)_100%),radial-gradient(ellipse_calc(var(--glow-r,30vw)*1.1)_calc(var(--glow-r,30vw)*0.22)_at_var(--floor-x,52%)_var(--floor-y,88%),rgba(255,120,40,0.20)_0%,rgba(255,120,40,0)_100%)] " +
  "[&.is-static]:opacity-[0.45]";
/** Dark-to-bright red panel over the copy side, its right edge cut on a slant
    (never narrower than the copy). Phones: a red veil rising from the bottom. */
const HERO_CUT = "[clip-path:polygon(0_0,max(58%,860px)_0,max(48%,740px)_100%,0_100%)]";
export const HERO_PANEL =
  "absolute inset-0 -z-1 pointer-events-none " + HERO_CUT + " " +
  "[background:linear-gradient(120deg,rgba(74,0,6,0.97)_0%,rgba(122,0,12,0.94)_38%,rgba(163,0,15,0.91)_72%,rgba(200,0,26,0.88)_100%)] " +
  "lte-760:[clip-path:none] lte-760:[background:linear-gradient(0deg,#5a0008_0%,rgba(122,0,12,0.92)_55%,rgba(122,0,12,0)_100%)]";
/** Short red bar above the title. */
export const HERO_BAR = "motion-safe:[animation:rise_var(--dur-slow)_var(--ease-out)_0ms_both] block w-[100px] h-[5px] mb-[clamp(1.25rem,1rem+1vw,2rem)] bg-[#e3000b] rounded-[1px]";
/** Side padding = page gutter + the hero's own inset, so the copy sits well clear of the edges. */
export const HERO_LAYOUT = "w-full max-w-[1600px] mx-auto px-[calc(var(--gutter)+clamp(0.5rem,0.2rem+3vw,4rem))] lte-760:px-gutter";
/** Copy block, always on the physical left; the headline uses the full width. */
export const HERO_CONTENT = "hero__content w-fit max-w-[760px] ml-0 mr-auto lte-760:w-full";

/** Entrance (html.hero-intro, then .hero-intro-out from hero-fire-engine.js): the copy waits
    for the ignition, then rises in, each part after its --intro-delay. */
/** The copy no longer waits for the ignition: it is readable on the first frame,
    the fire plays behind it. Kept as a name so the class lists stay readable. */
const INTRO = "";
/** The one page-load moment: the hero copy rises in, 80 ms apart. */
const RISE = (ms: number) => ` motion-safe:[animation:rise_var(--dur-slow)_var(--ease-out)_${ms}ms_both]`;

/** Arabic: no negative tracking (it breaks letter joins), taller lines for the dots. */
export const HERO_TITLE =
  INTRO + RISE(80) + " font-heading font-medium [font-size:clamp(2rem,1rem+3vw,4rem)] leading-[1.08] tracking-[-0.02em] " +
  "mb-[clamp(1.5rem,1rem+1.6vw,2.5rem)] rtl:tracking-[0] rtl:leading-[1.38] rtl:[font-size:clamp(2.1rem,1.1rem+3vw,4rem)] " +
  /* French lines are longer: a smaller size keeps the title on two lines inside the red panel. */
  "[:lang(fr)_&]:[font-size:clamp(2rem,0.6rem+2.4vw,3.1rem)]";
export const HERO_LINE = "hero__line block";
/** Second line: white at a lighter weight, so the red Contact button stays the one accent. */
export const HERO_LINE_ACCENT = HERO_LINE + " text-x-white";
/** Hero key words of the second line, in the logo red. */
export const HERO_MARK = "text-[#ff2a36]";
export const HERO_LEAD =
  "hero__lead" + RISE(160) + " max-w-[640px] text-[1.0625rem] leading-[1.65] text-[rgba(255,255,255,0.9)] mb-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)]";
/** Buttons stay inside the red panel: the row is capped at the slanted edge's bottom
    (max(48vw,740px)) minus the copy's left offset (HERO_LAYOUT padding), buttons are sized so the
    three fit on one line in every language; on a narrower case they wrap instead of crossing onto the photo. */
export const HERO_CTAS = RISE(240) + " flex flex-wrap gap-2.5 " +
  "max-w-[calc(max(48vw,740px)_-_max(0px,(100vw_-_1600px)/2)_-_var(--gutter)_-_clamp(0.5rem,0.2rem+3vw,4rem))] " +
  "lte-760:max-w-none lte-760:flex-col lte-760:[align-items:stretch]";
/** Hero buttons: control radius, colour change on hover, small press. */
const HERO_BTN_BASE =
  "hero-btn inline-flex items-center justify-center gap-2 min-h-12 py-0 px-[1.125rem] rounded-ctl font-text text-[0.9rem] font-medium whitespace-nowrap text-x-white " +
  "[transition:background-color_var(--dur-fast)_var(--ease-out),border-color_var(--dur-fast)_var(--ease-out),transform_var(--dur-fast)_var(--ease-out)] " +
  "[&_svg]:size-[18px] [&_svg]:flex-none active:[transform:scale(0.98)] " +
  "focus-visible:[outline:2px_solid_var(--x-white)] focus-visible:[outline-offset:2px] lte-760:w-full";
/** Dark outlined button. */
export const HERO_BTN =
  HERO_BTN_BASE + " [background:transparent] [border:var(--border-w)_solid_rgba(255,255,255,0.85)] hover:[background:rgba(255,255,255,0.1)] hover:[border-color:var(--x-white)]";
/** Red button: Contact us. */
/** Green button: the carbon calculator. */
export const HERO_BTN_ECO =
  HERO_BTN_BASE + " [background:#1f9d3a] [border:var(--border-w)_solid_#3fc15c] hover:[background:#188530]";
export const HERO_BTN_PRIMARY =
  HERO_BTN_BASE + " [background:var(--btn)] [border:var(--border-w)_solid_var(--btn)] hover:[background:var(--btn-press)] hover:[border-color:var(--btn-press)]";

/* ---------- Industries: four photo tiles in their own section under the hero ---------- */

/** Home rhythm: clamp(3.5rem,2.5rem+2.5vw,5rem) between sections, 2rem from a title to its content. */
export const SECTORS = "pt-[clamp(3.5rem,2.5rem+2.5vw,5rem)]";
export const SECTORS_TITLE = "text-center mb-8";
/* The panels themselves are plain CSS (.sx-panels in globals.css): the expand-on-hover
   needs sibling and :not(:hover) selectors that read badly as utilities. */

/* ---------- Partner logos: sector chips + an infinite marquee (still and centred when short) ---------- */

export const PARTNERS = "group/partners py-[clamp(4rem,3rem+2.5vw,5.5rem)] overflow-hidden";
/** Centred title above the strip. */
export const PARTNERS_HEAD = "text-center mb-8";
/** Edges fade out. */
export const PARTNERS_VIEWPORT =
  "[-webkit-mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]";
const MARQUEE_BASE = "py-1 flex [--gap:var(--sp-5)] gap-(--gap) motion-reduce:flex-wrap";
/** Scrolling strip (the list is rendered twice); keeps moving on hover, pauses on keyboard focus. */
export const MARQUEE =
  MARQUEE_BASE + " w-max [animation-name:marquee] [animation-duration:var(--marquee-dur,120s)] [animation-timing-function:linear] [animation-iteration-count:infinite] " +
  "rtl:[animation-name:marquee-rtl] focus-within:[animation-play-state:paused] " +
  "motion-reduce:[animation:none] motion-reduce:w-auto motion-reduce:justify-center";
/** Fewer than 7 logos: no animation, centred. */
export const MARQUEE_STILL = MARQUEE_BASE + " [animation:none] w-auto justify-center";
const MARQUEE_LIST_BASE =
  "flex gap-(--gap) m-0 p-0 [list-style:none] [&>li]:flex motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:aria-hidden:hidden";
export const MARQUEE_LIST = MARQUEE_LIST_BASE;
export const MARQUEE_LIST_STILL = MARQUEE_LIST_BASE + " flex-wrap justify-center";
/** Reference display only: no hover lift (the logos are not clickable). */
/** Logo wall: the marks sit straight on the page, no card (reference display, not clickable). */
/** Fixed height so captioned logos (Sonatrach units) keep the row aligned. */
export const LOGO_CARD = "flex-none h-36 px-8 flex flex-col items-center justify-center gap-1.5 cursor-default lte-760:px-4";
export const LOGO_CAPTION = "text-xs font-medium text-text-muted whitespace-nowrap";
/** Size comes from PartnersStrip (equal visual weight); no background, no blend needed. */
export const LOGO_IMG = "block max-w-none object-contain";

/* ---------- Business figures: one chart, four stat cards, on the page background ---------- */

/** Dark band (the page's one dark section below the hero): figures read like a control-room display. */
export const FIGURES = "relative bg-graphite-700 text-[#fff] [&_h2]:text-[#fff]";
/** Two columns: the reading (title, lead figure, stats) beside the chart; stacked under 1024px. */
export const FIGURES_INNER =
  "relative z-1 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[clamp(2rem,1rem+3vw,4rem)] items-stretch lte-1024:grid-cols-[1fr]";
export const FIG_ASIDE = "flex flex-col";
export const FIG_TITLE = "text-start";
/** The 2024 figure, read like a pyrometer display. */
export const FIG_LEAD = "mt-auto pt-10 flex flex-col gap-2";
export const FIG_LEAD_YEAR = "font-mono text-sm text-graphite-400";
export const FIG_LEAD_VALUE =
  "font-mono font-medium text-[#fff] leading-[0.9] [font-size:clamp(4.5rem,3rem+5vw,7.5rem)] [font-variant-numeric:tabular-nums] [text-align:start]";
export const FIG_LEAD_DELTA = "font-mono text-base text-[#6CC28A]";
export const FIG_LEAD_VS = "font-text text-graphite-400";

export const CHART =
  "group/chart grid grid-cols-[40px_1fr] gap-3 h-full min-h-[420px] pt-8 px-6 pb-6 [background:var(--graphite-700)] rounded-lg " +
  "lte-640:h-[340px] lte-640:pt-6 lte-640:px-3 lte-640:pb-3 lte-640:grid-cols-[24px_1fr]";
export const CHART_AXIS = "flex flex-col justify-between pb-[32px] font-mono text-xs text-graphite-400 text-end leading-[0] [font-variant-numeric:tabular-nums]";
export const CHART_PLOT = "relative";
export const CHART_GRID =
  "absolute [inset:0_0_32px_0] flex flex-col justify-between [&_i]:block [&_i]:h-px [&_i]:[background:rgba(255,255,255,0.06)] [&_i:last-child]:[background:rgba(255,255,255,0.16)]";
export const CHART_BARS = "absolute inset-0 grid grid-cols-[repeat(7,1fr)] gap-[clamp(8px,2vw,28px)] px-[clamp(4px,1.5vw,20px)]";
/** One year; the bottom 32px hold its label (the bar's % height resolves against the rest). */
export const BAR = "bar group/bar relative flex flex-col [justify-content:flex-end] h-full pb-[32px]";
/** Neutral bars; the latest year carries the accent (BAR_COL_NOW). One entrance: the bars grow together. */
export const BAR_COL =
  "relative w-1/2 [align-self:center] h-0 rounded-[4px_4px_0_0] [background:var(--graphite-700)] " +
  "[transition:height_var(--dur-slow)_var(--ease-out)] group-[.is-drawn]/chart:h-(--h) group-hover/bar:[background:var(--graphite-600)]";
export const BAR_COL_NOW = BAR_COL + " [background:var(--red-500)] group-hover/bar:[background:var(--red-700)]";
export const BAR_YEAR = "absolute bottom-0 start-0 w-full h-[32px] grid place-items-center font-mono text-xs text-graphite-400 [font-variant-numeric:tabular-nums]";
/** Growth label above the bar. No translate in LTR: the old minifier dropped "translate: -50% 0" (only the RTL "50%" survived). */
/** Change vs the year before, above the bar: quiet mono text, no pill. */
const BAR_GROWTH =
  "absolute z-2 bottom-[calc(100%+8px)] start-1/2 [translate:-50%] rtl:[translate:50%] whitespace-nowrap font-mono text-xs [font-variant-numeric:tabular-nums] " +
  "opacity-0 [transition:opacity_var(--dur-med)_var(--ease-out)_var(--dur-slow)] group-[.is-drawn]/chart:opacity-100 lte-640:text-xs";
export const BAR_GROWTH_UP = BAR_GROWTH + " text-[#6CC28A]";
export const BAR_GROWTH_DOWN = BAR_GROWTH + " text-graphite-400";

/** Key figures: the team photo on one side, three readings stacked on the other, divided by hairlines. */
export const STATS_BAND = "py-[clamp(4rem,3rem+2.5vw,5.5rem)]";
/** Hairline between the closing sections (clients, standards, key figures), fading out at both ends. */
export const SECTION_RULE = "h-px m-0 border-0 [background:linear-gradient(90deg,transparent,var(--graphite-300)_20%,var(--graphite-300)_80%,transparent)]";
export const STATS_GRID =
  "grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[clamp(2rem,1rem+3vw,5rem)] items-center lte-760:grid-cols-[1fr]";
export const STATS_PHOTO =
  "relative aspect-[4/5] max-h-[560px] w-full overflow-hidden rounded-lg [box-shadow:var(--sh-sm)] [&_img]:object-cover [&_img]:object-top " +
  "lte-760:aspect-[16/10]";
/** Key figures photo cut to the Refratech monogram (the R with its flame): the photo shows only through the mark. */
export const STATS_MARK =
  "relative w-full aspect-[526/473] [&_img]:object-cover [&_img]:object-[50%_20%] " +
  "[mask:url(/assets/img/brand/monogram-mask.svg)_center/contain_no-repeat] [-webkit-mask:url(/assets/img/brand/monogram-mask.svg)_center/contain_no-repeat] " +
  "lte-760:max-w-[420px] lte-760:mx-auto";
/** Shared by the key figures, the standards and the fields of activity. */
export const STATS_TITLE_TEXT =
  "font-heading font-medium text-text [font-size:clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-[1.15]";
export const STATS_TITLE = STATS_TITLE_TEXT + " mb-[clamp(1.5rem,1rem+1.5vw,2.5rem)]";
export const STATS = "m-0 [&>div+div]:[border-top:var(--border-w)_solid_var(--graphite-200)]";
export const STAT = "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-6 py-[clamp(1.25rem,1rem+0.8vw,1.75rem)]";
export const STAT_VALUE =
  "m-0 order-first rtl:order-last [direction:ltr] font-mono font-medium text-text leading-[1] [font-size:clamp(2.75rem,2rem+2.6vw,4.5rem)] [font-variant-numeric:tabular-nums] min-w-[4.5ch]";
/* Arabic keeps the numbers on the left, like the other languages, with the label against the right edge of the heading. */
export const STAT_LABEL = "text-text-muted text-base text-end rtl:text-start";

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
  "[.is-static_&]:[aspect-ratio:620/740] [.is-static_&]:pb-3 [.is-static_&]:bg-graphite-100 [.is-static_&]:[box-shadow:0_14px_24px_-16px_rgba(52,52,60,0.28)]";
export const CUTAWAY_LABELS = "cutaway__labels absolute inset-0 pointer-events-none";
export const CUTAWAY_PANEL = "relative lte-1023:max-w-[640px] lte-1023:mx-auto [.is-static_&]:mt-8";
export const CUTAWAY_DOTS =
  "cutaway__dots flex gap-2 mb-6 lte-767:mb-3 short-768:mb-3 [.is-static_&]:hidden " +
  "[&_i]:block [&_i]:w-7 [&_i]:h-(--accent-w) [&_i]:[background:var(--graphite-300)] [&_i]:[transition:background-color_var(--dur-med)] " +
  "[&_i.is-active]:[background:var(--red-500)]";
export const CUTAWAY_STEPS = "grid [.is-static_&]:gap-8";
/** One caption at a time, swapping in place (is-active from the engine): the outgoing one leaves quickly, then the new one arrives. */
export const CUT_STEP =
  "cut-step [grid-area:1_/_1] opacity-0 [transform:translateY(8px)] pointer-events-none [transition:opacity_150ms_ease,transform_150ms_ease] " +
  "[&.is-active]:opacity-100 [&.is-active]:[transform:none] [&.is-active]:pointer-events-auto " +
  "[&.is-active]:[transition:opacity_var(--dur-med)_var(--ease-out)_150ms,transform_var(--dur-med)_var(--ease-out)_150ms] " +
  "[.is-static_&]:[grid-area:auto] [.is-static_&]:opacity-100 [.is-static_&]:[transform:none] [.is-static_&]:pointer-events-auto " +
  "[.is-static_&+&]:pt-8";
export const CUT_STEP_NUM = "block font-mono text-sm text-red-500 mb-2 short-768:mb-1";
export const CUT_STEP_EYEBROW = "block text-sm font-medium text-text-muted mb-3";
export const CUT_STEP_TITLE = "text-xl mb-3 lte-1023:text-lg lte-767:text-lg short-768:text-lg short-768:mb-2";
export const CUT_STEP_TEXT =
  "text-text-muted text-md leading-[1.6] lte-767:[font-size:0.95rem] lte-767:leading-[1.55] short-768:text-sm short-768:leading-[1.55]";
/** The first caption is the introduction: larger, in the heading font. */
export const CUT_STEP_INTRO = "text-text font-heading text-lg leading-[1.4] lte-767:text-md short-768:text-md";
/** ≥44px touch target. In Arabic the arrow stays mirrored on hover (the old rule outranked the hover one). */
export const CUT_STEP_MORE =
  "inline-flex items-center gap-2 mt-6 font-heading font-medium text-sm text-black py-3 [transition:color_var(--dur-fast)] hover:text-red-500 " +
  "[&_svg]:size-[18px] [&_svg]:text-(color:--icon) rtl:[&_svg]:[transform:scaleX(-1)] lte-767:mt-4 short-768:mt-3";

/* ---------- Our Solutions. Desktop: the list of services beside the open one (photo,
   text, "View Details"); with motion allowed the section pins and the scroll walks the
   list (no row changes height, so nothing jumps). Below 1025 px: a list of rows that
   open in place (<details>). The selected service: name and icon in red, a short red
   line before it (as on the fields of activity), the others muted. ---------- */

/** Pinned (pin variant): tall section, the content held under the header while the scroll walks the list. */
export const SX =
  STATS_BAND + " [--sx-ink:var(--graphite-900)] [--sx-muted:var(--graphite-600)] " +
  "pin:py-0 pin:h-[calc(var(--sx-count)*30vh+100vh)]";
export const SX_STICKY =
  "pin:sticky pin:top-(--header-top-h) pin:h-[calc(100vh-var(--header-top-h))] pin:flex pin:flex-col pin:justify-center";
export const SX_GRID =
  "grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-[clamp(2rem,1rem+3vw,5rem)] items-center lte-1024:hidden";

/** The list: one line per service. */
export const SX_LIST = "m-0 p-0 [list-style:none] [&>li+li]:[border-top:var(--border-w)_solid_var(--graphite-200)]";
export const SX_ROW =
  "group/row flex w-full items-center gap-3.5 pt-[clamp(1.1rem,0.3rem+1.9vh,1.75rem)] pb-[clamp(0.8rem,0.2rem+1.4vh,1.3rem)] text-start cursor-pointer rounded-sm " +
  "focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px]";
/** Short red bar above the selected service (icon and name), drawn from the start edge
    like the bar above a field's name. Absolute: no row changes height. */
export const SX_HEAD = "relative flex items-center gap-3.5";
export const SX_LINE =
  "absolute start-0 -top-2.5 h-[3px] w-14 rounded-[2px] bg-red-500 origin-left rtl:origin-right [transform:scaleX(0)] " +
  "[transition:transform_var(--dur-slow)_var(--ease-out)] group-aria-[current=true]/row:[transform:scaleX(1)] motion-reduce:[transition:none]!";
export const SX_ICON =
  "size-5 flex-none text-graphite-400 [transition:color_var(--dur-fast)] group-hover/row:text-graphite-900 group-aria-[current=true]/row:text-red-500";
export const SX_NAME =
  "font-heading font-medium text-graphite-500 [font-size:clamp(1.1rem,0.95rem+0.45vw,1.35rem)] leading-[1.25] [transition:color_var(--dur-fast)] " +
  "group-hover/row:text-graphite-900 group-aria-[current=true]/row:text-red-500 group-aria-[current=true]/row:font-semibold";

/** The open service: every service's panel is stacked in one cell, the selected one fades in. */
export const SX_STAGE = "grid";
export const SX_PANE =
  "[grid-area:1/1] opacity-0 invisible [transform:translateY(10px)] " +
  /* the old one leaves fast, the new one comes in just after, so the two never blur together */
  "[transition:opacity_150ms_ease,transform_150ms_ease,visibility_0s_linear_150ms] " +
  "data-[on]:opacity-100 data-[on]:visible data-[on]:[transform:none] " +
  "data-[on]:[transition:opacity_var(--dur-slow)_var(--ease-out)_120ms,transform_var(--dur-slow)_var(--ease-out)_120ms,visibility_0s] " +
  "motion-reduce:[transition:none]!";
/** Photo card (no veil over the photo): the photo above, the text below it on a light-red
    panel, like the fields of activity cards' summary. */
export const SX_CARD =
  "relative isolate flex flex-col h-[min(64vh,580px)] w-full overflow-hidden rounded-lg [box-shadow:var(--sh-sm)] [background:var(--graphite-700)]";
/** The photo's own area above the panel (never under the text): it fills the full
    width, edge to edge, with no empty bands at the sides. */
export const SX_CARD_MEDIA = "flex-1 min-h-0 overflow-hidden [&>img]:size-full [&>img]:object-cover [&>img]:object-center";
/** The white panel (same white as the top navbar), edge to edge across the card's bottom. */
export const SX_CARD_TEXT =
  "text-graphite-800 [background:rgba(255,255,255,0.96)] p-[clamp(1.25rem,1rem+0.8vw,1.75rem)]";
export const SX_TITLE =
  "font-heading font-semibold text-graphite-900 [font-size:clamp(1.25rem,1.05rem+0.5vw,1.5rem)] leading-[1.2] " +
  "before:content-[''] before:block before:w-10 before:h-[3px] before:mb-3 before:rounded-[2px] before:bg-red-500";
export const SX_LEAD = "mt-2.5 text-graphite-700 text-[0.9375rem] leading-[1.6] max-w-[60ch]";
export const SX_LEAD_ON = "mt-2.5 text-graphite-700 text-[0.9375rem] leading-[1.55] max-w-[52ch]";
/** "View Details": a solid dark button (red stays for Get a Quote). */
export const SX_BTN =
  "mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-ctl bg-graphite-700 text-white font-heading font-medium text-sm " +
  "[transition:background-color_var(--dur-fast)] hover:bg-graphite-700 focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px] " +
  "[&_svg]:size-4 [&_svg]:[transition:transform_var(--dur-fast)] hover:[&_svg]:[transform:translateX(3px)] rtl:[&_svg]:[transform:scaleX(-1)]";
/** "View Details" on the light-red panel: a solid dark button. */
export const SX_BTN_ON =
  "mt-4 self-start inline-flex items-center gap-2 h-10 px-4 rounded-ctl bg-graphite-700 text-white font-heading font-medium text-sm " +
  "[transition:background-color_var(--dur-fast)] hover:bg-graphite-600 focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px] " +
  "[&_svg]:size-4 [&_svg]:[transition:transform_var(--dur-fast)] hover:[&_svg]:[transform:translateX(3px)] rtl:[&_svg]:[transform:scaleX(-1)]";
/** A group's solutions on the light-red panel: dark lines with faint dividers. */
export const SX_SUBS_ON = "mt-3 m-0 p-0 [list-style:none] [&>li+li]:[border-top:var(--border-w)_solid_rgba(52,52,60,0.12)] max-w-[52ch]";
export const SX_SUB_ON =
  "group/sub flex w-full items-center gap-3 py-2 text-start font-heading font-medium text-sm text-graphite-900 cursor-pointer [transition:color_var(--dur-fast)] hover:text-red-500 " +
  "[&>svg]:size-[18px] [&>svg]:flex-none [&>svg]:text-graphite-400 [&>svg:last-child]:ms-auto [&>svg:last-child]:size-4 " +
  "group-hover/sub:[&>svg:last-child]:[transform:translateX(3px)] rtl:[&>svg:last-child]:[transform:scaleX(-1)]";
/** A group's solutions (Installation): one line each, linking to its own popup. */
export const SX_SUBS = "mt-4 m-0 p-0 [list-style:none] [&>li+li]:[border-top:var(--border-w)_solid_var(--graphite-200)] max-w-[60ch]";
export const SX_SUB =
  "group/sub flex w-full items-center gap-3 py-2.5 text-start font-heading font-medium text-graphite-900 cursor-pointer [transition:color_var(--dur-fast)] hover:text-red-500 " +
  "[&>svg]:size-5 [&>svg]:flex-none [&>svg]:text-graphite-400 [&>svg:last-child]:ms-auto [&>svg:last-child]:size-4 " +
  "group-hover/sub:[&>svg:last-child]:[transform:translateX(3px)] rtl:[&>svg:last-child]:[transform:scaleX(-1)]";

/** Below 1025 px: the rows open in place (one at a time). */
export const SX_ACC = "hidden lte-1024:block " + SX_LIST;
export const SX_ACC_ROW = "group/acc";
export const SX_ACC_SUM =
  "flex items-center gap-3.5 pt-6 pb-5 cursor-pointer [list-style:none] [&::-webkit-details-marker]:hidden rounded-sm " +
  "focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px]";
export const SX_ACC_LINE =
  "absolute start-0 -top-2.5 h-[3px] w-14 rounded-[2px] bg-red-500 origin-left rtl:origin-right [transform:scaleX(0)] " +
  "[transition:transform_var(--dur-slow)_var(--ease-out)] group-open/acc:[transform:scaleX(1)] motion-reduce:[transition:none]!";
export const SX_ACC_ICON =
  "size-5 flex-none text-graphite-400 [transition:color_var(--dur-fast)] group-hover/acc:text-graphite-900 group-open/acc:text-red-500";
export const SX_ACC_NAME =
  "font-heading font-medium text-graphite-500 text-[1.1rem] leading-[1.25] [transition:color_var(--dur-fast)] " +
  "group-hover/acc:text-graphite-900 group-open/acc:text-red-500 group-open/acc:font-semibold";
export const SX_ACC_CHEV =
  "size-5 text-graphite-400 [transition:transform_var(--dur-med)_var(--ease-out)] group-open/acc:[transform:rotate(180deg)] motion-reduce:[transition:none]!";
export const SX_ACC_BODY = "pb-6 [&>p:first-child]:mt-0";
