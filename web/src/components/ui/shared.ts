/* Shared building blocks as Tailwind class strings (phase 2 of
   docs/TAILWIND_MIGRATION_PLAN.md). Each one renders exactly what the matching
   rule in the old styles/main.css did. Hook classes that the scroll reveal still
   targets (section-title, page-hero__title, section-head--center) stay in the strings. */

/** Centred page column: the content width plus a gutter on each side. */
export const CONTAINER = "w-full max-w-[calc(var(--container)+var(--gutter)*2)] mx-auto px-gutter";

/** Vertical rhythm of a content section; `SECTION_ALT` adds the light grey band. */
export const SECTION = "py-section relative";
export const SECTION_ALT = SECTION + " bg-surface-alt";

/** Heading block above a section; `SECTION_HEAD_CENTER` centres it (hook class kept for the reveal). */
export const SECTION_HEAD = "max-w-[760px] mb-12";
export const SECTION_HEAD_CENTER = "section-head--center " + SECTION_HEAD + " mx-auto text-center";

/** Section title with its red underline, without the underline colour (callers pick it). */
export const SECTION_TITLE_BASE =
  "section-title text-2xl leading-tight after:content-[''] after:block after:w-14 after:h-[3px] after:mt-4 after:rounded-[2px]";
/** Section title, red underline. Add `after:mx-auto` inside a centred head. */
export const SECTION_TITLE = SECTION_TITLE_BASE + " after:bg-red";

/** Inner-page banner, without its bottom padding (it differs per page: see PAGE_HERO_PB). */
export const PAGE_HERO_BASE =
  "relative isolate overflow-hidden min-h-[clamp(320px,46vh,460px)] flex items-end pt-24 bg-black text-text-inv " +
  "before:content-[''] before:absolute before:inset-0 before:-z-1 before:[background:var(--hero-overlay)] rtl:before:[transform:scaleX(-1)] " +
  "after:content-[''] after:absolute after:-z-1 after:w-[700px] after:h-[700px] after:start-[-260px] after:bottom-[-460px] " +
  "after:[background:radial-gradient(circle,rgba(237,28,46,0.28),transparent_60%)] after:pointer-events-none";
/** Bottom padding of the banner: default, and with room for the overlapping form (Contact, CV). */
export const PAGE_HERO = PAGE_HERO_BASE + " pb-16";
export const PAGE_HERO_OVERLAP = PAGE_HERO_BASE + " pb-[calc(var(--sp-9)+var(--sp-8))]";

/** The banner photo layer (moved by the parallax script) and its photo. */
export const PAGE_HERO_MEDIA = "absolute [inset:-10%_0_0_0] -z-2";
export const PAGE_HERO_IMG =
  "w-full h-full object-cover [animation:kenburns-soft_12s_ease-out_both] [filter:saturate(0.95)_contrast(1.05)_brightness(0.92)]";

const HERO_TEXT_SHADOW = "[text-shadow:0_2px_18px_rgba(0,0,0,0.45)]";

/** Banner breadcrumb: slash-separated trail, links turn white on hover. */
export const BREADCRUMB =
  "flex gap-2 text-sm text-text-inv-muted mb-4 " + HERO_TEXT_SHADOW +
  " [&_a:hover]:text-[#fff] [&_li+li]:before:content-['/'] [&_li+li]:before:me-2 [&_li+li]:before:text-red";

/** Banner title (hook class kept for the reveal) with its red underline, and the lead under it. */
export const PAGE_HERO_TITLE =
  "page-hero__title text-hero leading-tight font-bold tracking-[-0.035em] " + HERO_TEXT_SHADOW +
  " after:content-[''] after:block after:w-[72px] after:h-1 after:mt-6 after:bg-red after:rounded-[2px]";
export const PAGE_HERO_LEAD = "mt-4 text-lg text-[rgba(244,244,245,0.86)] max-w-[640px] " + HERO_TEXT_SHADOW;

/* Detail dialog (Home solutions, Products & Services): photo on the left, text on
   the right in every language, so the open grid stays LTR and the text gets the
   page direction back (rtl:group-open:). Stacked under 720px. Hook classes
   (detail, detail__media, detail__body, detail__close) are read by SiteEffects. */

/** The dialog itself. */
export const DETAIL =
  "detail group w-[min(94vw,1080px)] max-h-[88vh] p-0 [border:0] rounded-lg overflow-hidden [box-shadow:var(--sh-lg)] bg-white text-text " +
  "backdrop:[background:rgba(10,10,11,0.8)] backdrop:[backdrop-filter:blur(6px)] " +
  "open:grid open:grid-cols-[minmax(0,55%)_minmax(0,1fr)] open:h-[min(86vh,600px)] open:[animation:modal-in_420ms_var(--ease-out)] open:[direction:ltr] " +
  "lte-720:open:grid-cols-[1fr] lte-720:open:grid-rows-[230px_1fr] lte-720:open:h-auto";

const DETAIL_RTL_TEXT = "rtl:group-open:[direction:rtl] rtl:group-open:text-right";

/** Photo column (the photo fills it) with a dark fade at the bottom for the title. */
export const DETAIL_MEDIA =
  "detail__media relative overflow-hidden min-h-0 bg-graphite-800 lte-720:min-h-[230px] [&_img]:w-full [&_img]:h-full [&_img]:object-cover " +
  "after:content-[''] after:absolute after:inset-0 after:[background:linear-gradient(180deg,rgba(10,10,11,0)_50%,rgba(10,10,11,0.9)_100%)]";

/** Title over the photo, with its red underline. */
export const DETAIL_TITLE =
  "absolute z-1 bottom-6 start-8 m-0 text-[#fff] text-xl leading-[1.2] max-w-[90%] " + DETAIL_RTL_TEXT +
  " after:content-[''] after:block after:w-14 after:h-[3px] after:mt-2 after:bg-red after:rounded-[2px]";

/** Text column. */
export const DETAIL_BODY = "detail__body p-8 overflow-y-auto text-text-muted text-[0.95rem] [&_p+p]:mt-3 " + DETAIL_RTL_TEXT;

/** Round close mark on the photo (left column in both languages), without its colours. */
export const DETAIL_CLOSE_BASE =
  "detail__close absolute z-2 top-4 left-4 size-11 rounded-[50%] grid place-items-center text-[#fff] [backdrop-filter:blur(6px)] " +
  "[transition:background_var(--dur-fast)] hover:[background:var(--c-red)] [&_svg]:size-5";
export const DETAIL_CLOSE = DETAIL_CLOSE_BASE + " [background:rgba(10,10,11,0.55)]";
