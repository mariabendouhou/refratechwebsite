/* CV page blocks as Tailwind class strings, in the home page's design (compact
   photo hero, the form flat on the page, a sticky index of its parts marked
   like the selected service on home). The fields themselves come from ./classes
   (shared with Contact).
   Where rules compete, the winner is kept by specificity:
   - pill: invalid outranks checked ([input:checked+&]), which outranks hover ([:hover>&]);
   - consent box: checked ([input:checked+&&]) outranks invalid;
   - the drop zone's invalid state ([.upload.is-invalid_&&]) outranks dragging and hover.
   Hook classes read by the CV script stay: field, field__error, upload, upload__zone,
   upload__file, upload__name, upload__size, upload__remove (and form-card on the page). */
import * as H from "@/components/home/home-classes";

/* ---------- Hero: the home hero, shorter; the copy stays in the page column ---------- */

/** Unlike home, the copy follows the page column (right in Arabic), so the dark side of the gradient follows it. */
export const HERO =
  H.HERO.replace("min-h-[clamp(600px,calc(100svh-var(--header-top-h)),900px)]", "min-h-[clamp(380px,56vh,560px)]") +
  " rtl:before:[transform:scaleX(-1)]";
/** Back to Careers above the title: quiet white text, the arrow nudges back on hover (mirrored in Arabic). */
export const BACK =
  "group/back inline-flex items-center gap-2 mb-5 -ms-0.5 py-1 rounded-[2px] text-sm font-medium text-[rgba(255,255,255,0.72)] [transition:color_var(--dur-fast)] hover:text-white " +
  "focus-visible:[outline:2px_solid_var(--x-white)] focus-visible:[outline-offset:2px] [&_svg]:size-4 [&_svg]:[transition:transform_var(--dur-fast)_var(--ease-out)] " +
  "group-hover/back:[&_svg]:[transform:translateX(-3px)] rtl:[&_svg]:[transform:scaleX(-1)] rtl:group-hover/back:[&_svg]:[transform:scaleX(-1)_translateX(-3px)]";
export const HERO_TITLE = H.HERO_TITLE.replace("mb-[clamp(1.5rem,1rem+1.6vw,2.5rem)]", "mb-4");
export const HERO_LEAD = H.HERO_LEAD + " max-w-[560px] motion-safe:[animation:rise_var(--dur-slow)_var(--ease-out)_160ms_both]";
/** "Applying for: <title>" under the lead, when the form was opened from an opening (CvForm unhides it). */
export const POSITION_NOTE =
  "mt-6 w-fit max-w-full py-2.5 px-4 rounded-ctl text-sm text-[rgba(255,255,255,0.78)] [background:rgba(255,255,255,0.08)] " +
  "[border:var(--border-w)_solid_rgba(255,255,255,0.18)] [border-inline-start:3px_solid_var(--red-500)] [&_strong]:text-white [&_strong]:font-semibold [&[hidden]]:hidden";

/* ---------- Layout: index column (start side) beside the form; one column under 960px ---------- */

export const GRID =
  "grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-[clamp(2rem,1rem+3vw,5rem)] items-start lte-960:grid-cols-[1fr]";
/** Before the form on wide screens, after it on narrow ones (the index hides there, How it works stays). */
export const ASIDE = "order-first sticky top-[calc(var(--header-top-h)+2rem)] grid gap-12 lte-960:order-none lte-960:static";
export const ASIDE_TITLE = "font-heading font-medium text-text text-lg mb-3";
/** Wraps intro + form (form-card: the CV script swaps it for the thank-you message). The page background is
    graphite-100, the fields' own fill, so the controls are white here; their hover, focus and invalid fills
    are more specific and still win. */
export const FORM = "form-card [&_:is(input,select,textarea)]:[background-color:var(--c-white)]";
export const INTRO = "text-text-muted text-md leading-[1.6] max-w-[60ch] mb-10";

/** Mono number of a sequence (form parts, hiring steps). */
export const NUM = "font-mono text-sm text-red-500 [font-variant-numeric:tabular-nums] [direction:ltr]";
/** Index of the form's parts: the home Solutions rows (red bar + red name on the part on screen). */
export const INDEX = "lte-960:hidden";
export const INDEX_LINK = H.SX_ROW;
export const INDEX_NAME = H.SX_NAME;
/** How it works: hairline rows. */
export const HOW = "m-0 p-0 [list-style:none] [&>li+li]:[border-top:var(--border-w)_solid_var(--graphite-200)]";
export const HOW_ITEM = "grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-2 py-4";
export const HOW_TEXT = "text-text-muted text-[0.9375rem] leading-[1.55]";

/* ---------- Form parts ---------- */

/** One part of the form; a hairline above every part after the first. Clears the sticky header when jumped to. */
export const STEP =
  "[border:0] p-0 m-0 min-w-0 scroll-mt-[calc(var(--header-top-h)+2rem)] [&>*]:clear-both " +
  "[&+&]:mt-10 [&+&]:pt-10 [&+&]:[border-top:var(--border-w)_solid_var(--graphite-200)]";
/** Part title (a legend, floated so the hairline stays above it) and its number. */
export const STEP_TITLE =
  "[float:inline-start] w-full flex items-baseline gap-3 p-0 mb-5 font-heading font-medium text-lg text-text";
export const STEP_NUM = NUM;

/* Gender: a hidden radio in a label, the span drawn as a control with a ring. */
export const CHOICE_TITLE = "block text-sm text-text-muted mb-2 [.field.is-invalid_&]:text-error";
export const CHOICE_OPTIONS = "flex flex-wrap gap-2 lte-600:grid lte-600:grid-cols-[1fr_1fr]";
export const PILL = "relative cursor-pointer";
export const PILL_INPUT = "absolute opacity-0 inset-0 m-0 cursor-pointer";
export const PILL_TEXT =
  "inline-flex items-center gap-2 min-h-12 px-6 rounded-pill bg-white [border:var(--border-w)_solid_var(--graphite-200)] font-medium text-graphite-600 " +
  "[transition:background_var(--dur-fast),border-color_var(--dur-fast),color_var(--dur-fast),box-shadow_var(--dur-fast)] " +
  "before:content-[''] before:size-[18px] before:rounded-[50%] before:[border:var(--border-w)_solid_var(--border)] before:bg-white before:[transition:border_var(--dur-fast),box-shadow_var(--dur-fast)] " +
  "[:hover>&]:[background:#E8E8EC] [:hover>input:not(:checked)+&]:[border-color:var(--graphite-400)] " +
  "[.field.is-invalid_&]:[border-color:var(--c-error)] [.field.is-invalid_&]:[background:#FEF2F2] " +
  "[input:checked+&]:[background:var(--c-white)] [input:checked+&]:[border-color:var(--c-red)] [input:checked+&]:text-text [input:checked+&]:[box-shadow:0_0_0_4px_var(--c-red-soft)] " +
  "[input:checked+&]:before:[border:5px_solid_var(--c-red)] " +
  "[input:focus-visible+&]:[outline:2px_solid_var(--c-red)] [input:focus-visible+&]:[outline-offset:2px] " +
  "lte-600:justify-center lte-600:w-full";

/** PDF drop zone (field + upload hooks; JS adds is-drag, has-file, is-valid, is-invalid): dashed hairline, no card. */
export const UPLOAD = "field upload relative";
export const UPLOAD_INPUT = "peer absolute w-px h-px opacity-0 pointer-events-none";
export const UPLOAD_ZONE =
  "upload__zone group/zone flex flex-col items-center gap-2 text-center py-8 px-6 rounded-ctl cursor-pointer " +
  "[border:2px_dashed_var(--graphite-300)] [background:var(--c-white)] " +
  "[transition:border-color_var(--dur-fast),background_var(--dur-fast)] " +
  "hover:[border-color:var(--graphite-500)] " +
  "[.upload.is-drag_&]:[border-color:var(--c-red)] [.upload.is-drag_&]:[background:var(--c-red-soft)]  " +
  "peer-focus-visible:[outline:2px_solid_var(--c-red)] peer-focus-visible:[outline-offset:3px] " +
  "[.upload.is-invalid_&&]:[border-color:var(--c-error)] [.upload.is-invalid_&&]:[background:#FEF2F2] [.upload.has-file_&]:hidden";
export const UPLOAD_ICON = "text-graphite-500 [transition:color_var(--dur-fast)] group-hover/zone:text-graphite-900 [&_svg]:size-7";
export const UPLOAD_TEXT = "text-sm text-text-muted [&_strong]:text-text [&_strong]:font-semibold [&_strong]:underline [&_strong]:underline-offset-[3px]";
export const UPLOAD_HINT = "text-xs text-graphite-500";
/** Chosen file: PDF badge, name and size, remove button, on one hairline row. */
export const UPLOAD_FILE =
  "upload__file flex items-center gap-3 py-3 px-4 rounded-ctl bg-white [border:var(--border-w)_solid_rgba(22,163,74,0.45)] [animation:file-in_360ms_var(--ease-out)] [&[hidden]]:hidden";
export const UPLOAD_BADGE =
  "flex-none grid place-items-center w-11 h-[52px] rounded-ctl bg-graphite-700 text-[#fff] font-heading text-xs font-semibold";
export const UPLOAD_META = "flex-1 min-w-0 grid gap-[2px]";
export const UPLOAD_NAME =
  "upload__name font-semibold text-text whitespace-nowrap overflow-hidden text-ellipsis rtl:[direction:ltr] rtl:text-right";
export const UPLOAD_SIZE = "upload__size text-xs text-text-muted rtl:[direction:ltr] rtl:text-right";
export const UPLOAD_REMOVE =
  "upload__remove flex-none size-[38px] rounded-ctl grid place-items-center [background:var(--c-graphite-100)] text-text " +
  "[transition:background_var(--dur-fast),color_var(--dur-fast)] hover:[background:var(--graphite-700)] hover:text-[#fff] [&_svg]:size-[18px]";

/** Consent: a plain checkbox row under a hairline. */
export const CONSENT = "field relative mt-10 pt-8 [border-top:var(--border-w)_solid_var(--graphite-200)]";
export const CONSENT_BOX = "flex gap-3 [align-items:flex-start] cursor-pointer";
export const CONSENT_INPUT = "absolute opacity-0 w-px h-px";
export const CONSENT_CHECK =
  "flex-none grid place-items-center size-[22px] mt-[2px] rounded-sm [border:var(--border-w)_solid_var(--border)] [background:var(--c-white)] text-transparent " +
  "[transition:background_var(--dur-fast),border-color_var(--dur-fast),color_var(--dur-fast)] [&_svg]:size-[14px] " +
  "[.field.is-invalid_&]:[border-color:var(--c-error)] " +
  "[input:checked+&&]:[background:var(--c-red)] [input:checked+&&]:[border-color:var(--c-red)] [input:checked+&&]:text-[#fff] " +
  "[input:focus-visible+&]:[outline:2px_solid_var(--c-red)] [input:focus-visible+&]:[outline-offset:2px]";
export const CONSENT_TEXT = "text-sm leading-[1.6] text-text-muted max-w-[70ch]";

/** Submit row: the red button (not full width, except on phones), the status line beside it. */
export const ACTIONS = "mt-8 flex flex-wrap items-center gap-x-6 gap-y-3";
export const SUBMIT = "btn min-h-12 px-8 text-base aria-busy:pointer-events-none aria-busy:opacity-80 lte-640:w-full";
export const STATUS = "text-sm font-medium empty:hidden data-[state=ok]:text-success data-[state=error]:text-error";
