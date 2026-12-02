/* Full-photo hero with a selector bar, as Tailwind class strings (phase 8 of
   docs/TAILWIND_MIGRATION_PLAN.md; were styles/pages/industries.css and the hero part
   of products-services.css). Used by IndustriesHero and the Products & Services page.
   The photos and big numbers toggle is-active; the selected tab is aria-selected.
   Where old rules competed, the winner is kept by specificity: the selected tab
   ([&&[aria-selected=true]]) outranks its hover and the separator before it. */

/** Dark section filled by the photo, the text over it and the selector at the bottom. */
export const HERO =
  "relative isolate overflow-hidden flex flex-col min-h-[clamp(600px,calc(100svh-var(--header-top-h)),920px)] bg-black text-text-inv " +
  "before:content-[''] before:absolute before:inset-0 before:z-[-1] before:pointer-events-none rtl:before:[transform:scaleX(-1)] " +
  "before:[background:linear-gradient(90deg,rgba(10,10,11,0.92)_0%,rgba(10,10,11,0.74)_30%,rgba(10,10,11,0.28)_62%,rgba(10,10,11,0.12)_100%),linear-gradient(0deg,rgba(10,10,11,0.88)_0%,rgba(10,10,11,0)_36%)] " +
  "lte-640:min-h-0 lte-640:before:[background:linear-gradient(0deg,rgba(10,10,11,0.94)_0%,rgba(10,10,11,0.72)_55%,rgba(10,10,11,0.45)_100%)]";
export const HERO_MEDIA = "absolute inset-0 z-[-2]";
/** Stacked photos cross-fade; the active one zooms out slowly. */
export const HERO_IMG =
  "absolute inset-0 w-full h-full object-cover opacity-0 [transform:scale(1.1)] [transition:opacity_900ms_var(--ease-out),transform_9s_var(--ease-out)] " +
  "[&.is-active]:opacity-100 [&.is-active]:[transform:scale(1)] " +
  "motion-reduce:[transform:none] motion-reduce:[&.is-active]:[transform:none] motion-reduce:[transition:opacity_200ms_linear]";
/** Photo crop of the Products & Services hero: the products sit on its right. */
export const HERO_IMG_PRODUCTS = HERO_IMG + " is-active [object-position:75%_center]";

/** Big outlined number of the selected industry, on the photo's end side (hidden under 960px). */
export const BIGNUMS = "absolute inset-0 z-0 pointer-events-none overflow-hidden lte-960:hidden";
export const BIGNUM =
  "absolute top-[44%] [inset-inline-end:max(var(--gutter),calc((100%-var(--container))/2))] font-heading font-bold leading-none tracking-[-0.04em] " +
  "[font-size:clamp(9rem,4rem+12vw,19rem)] text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,0.42)] opacity-0 [transform:translateY(calc(-50%+24px))] " +
  "[transition:opacity_700ms_var(--ease-out),transform_900ms_var(--ease-out)] [&.is-active]:opacity-100 [&.is-active]:[transform:translateY(-50%)] " +
  "motion-reduce:[transition:opacity_200ms_linear]";

/* Text block: lines rise in one after another (tighter on short laptop screens). */
export const BODY =
  "relative z-1 flex-1 flex flex-col justify-center [align-items:flex-start] [padding-block:var(--sp-8)] " +
  "short-641:[padding-block:var(--sp-6)] lte-640:[padding-block:var(--sp-8)_var(--sp-6)]";
export const EYEBROW =
  "flex items-center gap-4 mb-6 font-heading text-sm font-medium tracking-[0.22em] uppercase text-[rgba(244,244,245,0.88)] " +
  "before:content-[''] before:w-[6px] before:h-[2.1em] before:bg-red before:rounded-[1px] before:flex-none " +
  "[animation:ind-hero-rise_800ms_var(--ease-out)_80ms_both] motion-reduce:[animation:none] short-641:mb-4 lte-640:text-xs lte-640:tracking-[0.18em]";
const TITLE_BASE =
  "[font-size:clamp(2.5rem,1.3rem+4.6vw,5.25rem)] leading-[1.04] font-bold tracking-[-0.035em] text-[#fff] " +
  "[animation:ind-hero-rise_900ms_var(--ease-out)_160ms_both] motion-reduce:[animation:none] short-641:[font-size:clamp(2.4rem,1.2rem+3.6vw,4.25rem)]";
export const TITLE = TITLE_BASE + " max-w-[16ch]";
export const TITLE_PRODUCTS = TITLE_BASE + " max-w-[18ch]";
const LEAD_BASE =
  "mt-6 text-lg leading-[1.45] text-[rgba(244,244,245,0.86)] [animation:ind-hero-rise_900ms_var(--ease-out)_260ms_both] motion-reduce:[animation:none] " +
  "short-641:mt-4 short-641:text-md";
export const LEAD = LEAD_BASE + " max-w-[34ch]";
export const LEAD_PRODUCTS = LEAD_BASE + " max-w-[46ch]";
/** Selected industry: number, name and one-line summary. */
export const PANEL = "mt-8 max-w-[56ch] [animation:ind-hero-in_520ms_var(--ease-out)_both] motion-reduce:[animation:none] short-641:mt-6";
export const PANEL_INDUSTRY = "flex [align-items:baseline] gap-3 font-heading text-md font-semibold text-[#fff]";
export const PANEL_NUM = "text-red tabular-nums";
export const PANEL_SUMMARY = "mt-2 text-[rgba(244,244,245,0.7)] leading-[1.6]";
export const ACTIONS =
  "flex flex-wrap items-center [gap:var(--sp-4)_var(--sp-6)] mt-12 [animation:ind-hero-rise_900ms_var(--ease-out)_420ms_both] motion-reduce:[animation:none] " +
  "short-641:mt-6 lte-640:mt-8";
export const CTA =
  "btn min-h-[60px] px-[2.1rem] text-md [&_svg]:size-5 short-641:min-h-[54px] lte-640:min-h-[52px] lte-640:px-[1.6rem] lte-640:text-base";
/** "View Details": underlined text button, larger tap area (before:) without moving the underline. */
export const LINK =
  "relative [background:0_0] cursor-pointer inline-flex items-center gap-2 font-heading font-semibold text-sm tracking-[0.02em] text-[rgba(255,255,255,0.86)] " +
  "[border-block-end:1px_solid_rgba(255,255,255,0.35)] [padding-block:4px] [transition:color_var(--dur-fast),border-color_var(--dur-fast)] " +
  "hover:text-[#fff] hover:[border-color:var(--c-red)] " +
  "[&_svg]:size-4 [&_svg]:[transition:transform_var(--dur-med)_var(--ease-out)] [&:hover_svg]:[transform:translateX(3px)] " +
  "rtl:[&_svg]:[transform:scaleX(-1)] rtl:[&:hover_svg]:[transform:scaleX(-1)_translateX(3px)] " +
  "before:content-[''] before:absolute before:[inset:-8px_0]";

/* Selector: frosted bar of equal tabs, icon over the label (2 × 2 rows on phones). */
export const BAR =
  "relative z-1 [border-block-start:1px_solid_rgba(255,255,255,0.14)] [background:linear-gradient(180deg,rgba(10,10,11,0.42),rgba(10,10,11,0.62))] " +
  "[-webkit-backdrop-filter:blur(16px)_saturate(1.2)] [backdrop-filter:blur(16px)_saturate(1.2)] " +
  "[animation:ind-hero-rise_1000ms_var(--ease-out)_520ms_both] motion-reduce:[animation:none]";
const SELECTOR_PHONE = " lte-640:grid-cols-[repeat(2,minmax(0,1fr))] lte-640:gap-px lte-640:[background:rgba(255,255,255,0.16)]";
export const SELECTOR = "grid grid-cols-[repeat(4,minmax(0,1fr))]" + SELECTOR_PHONE;
export const SELECTOR_PRODUCTS = "grid grid-cols-[repeat(2,minmax(0,1fr))]" + SELECTOR_PHONE;
/** Tab: soft fading separators; red line on hover; the selected tab in the red
    gradient with a bright bottom line and no separator beside it. */
const TAB_BASE =
  "relative flex flex-col items-center justify-center gap-4 min-h-[150px] [padding:var(--sp-5)_var(--sp-4)] text-center font-heading text-lg font-medium leading-[1.2] " +
  "tracking-[0.01em] text-[#fff] [background:transparent] cursor-pointer [transition:background_var(--dur-med)_var(--ease-out),color_var(--dur-med)] " +
  "[&+&]:[border-inline-start:1px_solid_transparent] " +
  "[&_span]:text-[rgba(255,255,255,0.82)] [&_span]:[transition:color_var(--dur-med)] [&:hover_span]:text-[#fff] " +
  "before:content-[''] before:absolute before:inset-x-0 before:[inset-block-start:-1px] before:h-[2px] before:[background:var(--c-red)] " +
  "before:[transform:scaleX(0)] before:[transform-origin:left] rtl:before:[transform-origin:right] before:[transition:transform_var(--dur-med)_var(--ease-out)] " +
  "[&+&]:after:content-[''] [&+&]:after:absolute [&+&]:after:[inset-inline-start:-1px] [&+&]:after:[inset-block:22%] [&+&]:after:w-px " +
  "[&+&]:after:[background:linear-gradient(180deg,transparent,rgba(255,255,255,0.28),transparent)] " +
  "hover:[background:rgba(255,255,255,0.06)] hover:before:[transform:scaleX(1)] focus-visible:[outline:2px_solid_#fff] focus-visible:[outline-offset:-6px] " +
  "[&&[aria-selected=true]]:font-semibold [&&[aria-selected=true]]:[background:linear-gradient(180deg,#F43546_0%,var(--c-red)_45%,var(--c-red-deep)_100%)] " +
  "[&&[aria-selected=true]]:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.25),0_-12px_40px_-12px_rgba(237,28,46,0.6)] [&&[aria-selected=true]_span]:text-[#fff] " +
  "[&&[aria-selected=true]]:before:[transform:scaleX(0)] " +
  "[&&[aria-selected=true]]:after:content-[''] [&&[aria-selected=true]]:after:absolute [&&[aria-selected=true]]:after:[inset-inline:0] " +
  "[&&[aria-selected=true]]:after:[inset-block:auto_0] [&&[aria-selected=true]]:after:w-auto [&&[aria-selected=true]]:after:h-1 [&&[aria-selected=true]]:after:[background:#FF5562] " +
  "[[aria-selected=true]+&&]:after:[background:0_0] " +
  "lte-960:min-h-[124px] lte-960:text-md lte-960:gap-3 short-641:min-h-[116px] short-641:gap-3 short-641:[padding-block:var(--sp-4)] " +
  "lte-640:flex-row lte-640:[justify-content:flex-start] lte-640:text-start lte-640:min-h-[68px] lte-640:[padding:var(--sp-3)_var(--sp-4)] lte-640:gap-3 " +
  "lte-640:text-sm lte-640:[background:rgba(10,10,11,0.78)] lte-640:[&+&]:[border-inline-start-width:0] lte-640:[&+&]:[border-inline-start-style:none] lte-640:[&+&]:after:hidden " +
  "lte-640:[&&[aria-selected=true]]:after:block lte-640:[&&[aria-selected=true]]:after:h-[3px] lte-640:[&&[aria-selected=true]]:[box-shadow:none]";
/** Industry tab: the existing red icon shown white. */
export const TAB =
  TAB_BASE + " [&_img]:size-16 [&_img]:object-contain [&_img]:[filter:brightness(0)_invert(1)] [&_img]:[transition:transform_var(--dur-med)_var(--ease-out)] " +
  "[&:hover_img]:[transform:translateY(-3px)] [&&[aria-selected=true]_img]:[transform:translateY(-4px)_scale(1.06)] " +
  "lte-960:[&_img]:size-[50px] short-641:[&_img]:size-12 lte-640:[&_img]:size-[30px] lte-640:[&_img]:flex-none lte-640:[&&[aria-selected=true]_img]:[transform:none]";
/** Products & Services anchor tab: white line icon. */
export const TAB_PRODUCTS =
  TAB_BASE + " no-underline [&_svg]:size-14 [&_svg]:text-[#fff] [&_svg]:flex-none [&_svg]:[transition:transform_var(--dur-med)_var(--ease-out)] " +
  "[&:hover_svg]:[transform:translateY(-3px)] lte-960:[&_svg]:size-11 short-641:[&_svg]:size-[42px] lte-640:[&_svg]:size-[28px]";

/* "View Details" dialog: the industry's full description in a white card. */
export const DETAIL =
  "w-[min(92vw,760px)] max-h-[88vh] p-0 [border:0] overflow-visible [background:transparent] text-text open:[animation:modal-in_420ms_var(--ease-out)] " +
  "backdrop:[background:rgba(10,10,11,0.8)] backdrop:[-webkit-backdrop-filter:blur(6px)] backdrop:[backdrop-filter:blur(6px)]";
export const DETAIL_CARD =
  "relative max-h-[88vh] overflow-y-auto p-[clamp(1.5rem,1rem+2vw,2.25rem)] [background:var(--c-white)] rounded-lg [border:1px_solid_var(--c-border)] [box-shadow:var(--sh-lg)]";
export const DETAIL_ICON = "size-16 rounded-md grid place-items-center bg-red-soft mb-6 [&_img]:size-[34px] [&_img]:object-contain";
export const DETAIL_TITLE = "text-xl text-text mb-4 pe-14";
export const DETAIL_TEXT = "text-text-muted [font-size:1rem] leading-[1.75] mb-8";
export const DETAIL_CLOSE =
  "absolute top-4 end-4 size-11 rounded-[50%] grid place-items-center [background:var(--c-graphite-100)] text-text cursor-pointer " +
  "[transition:background_var(--dur-fast),color_var(--dur-fast)] hover:[background:var(--c-red)] hover:text-[#fff] " +
  "focus-visible:[outline:2px_solid_var(--c-red)] focus-visible:[outline-offset:2px] [&_svg]:size-5";
