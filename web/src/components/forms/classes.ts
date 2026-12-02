/* Contact and CV page blocks as Tailwind class strings (phases 4 and 5 of
   docs/TAILWIND_MIGRATION_PLAN.md; were styles/pages/contact.css). Each one renders
   what the old rule did, including its specificity where rules competed:
   - field states are set by the form scripts on the wrapper (.field.is-valid /
     .field.is-invalid): written as [.field.is-invalid_&]: so they outrank focus;
   - cards that also carry data-reveal keep the reveal's transition and transform
     while JS runs (the reveal rule outranked them), so their own transition and
     hover lift apply only without JS (no-js:).
   Hook classes read by the scripts stay: field, field__control, field__error. */

/** Light band behind the form and info cards (Contact, CV). */
export const CONTACT_SECTION = "pt-16 pb-section bg-surface-alt";
/* Two columns (form, info) pulled up over the hero; one column under 960px. */
const GRID =
  "grid gap-8 [align-items:start] mt-[calc(-1*var(--sp-9))] relative z-2 lte-960:grid-cols-[1fr] lte-960:mt-[calc(-1*var(--sp-7))]";
export const CONTACT_GRID = GRID + " grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]";
/** CV: wider form column. */
export const CV_GRID = GRID + " grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]";

/** White card around a form, red bar on top (form-card: hook for the CV script); its title and intro. */
export const FORM_CARD =
  "form-card relative overflow-hidden bg-white rounded-lg [box-shadow:var(--sh-lg)] p-[clamp(1.5rem,1rem+2.5vw,3rem)] [border:1px_solid_var(--c-border)] " +
  "before:content-[''] before:absolute before:inset-x-0 before:top-0 before:h-1 before:[background:linear-gradient(90deg,var(--c-red),var(--c-red-deep))]";
export const FORM_CARD_TITLE = "text-xl mb-3";
export const FORM_CARD_INTRO = "text-text-muted mb-8";

/** Two-column field grid (one under 600px); SPAN_2 takes a whole row. */
export const FORM_GRID = "grid gap-4 grid-cols-[1fr_1fr] lte-600:grid-cols-[1fr]";
export const SPAN_2 = "col-[1/-1]";

/** Field wrapper (JS sets is-valid / is-invalid on it). */
export const FIELD = "field relative";

/* The control. `font: inherit` comes first and the size after it, as in the old
   rule: the size is written under [&]: so it sorts after the shorthand. */
const CONTROL_BASE =
  "field__control peer w-full [font:inherit] [&]:text-base text-text [border:1.5px_solid_transparent] rounded-md " +
  "[transition:border-color_var(--dur-fast),background_var(--dur-fast),box-shadow_var(--dur-fast)] appearance-none [-webkit-appearance:none] " +
  "placeholder:text-transparent hover:not-focus:[background:#F0F0EE] " +
  "focus:outline-none focus:[background:var(--c-white)] focus:[border-color:var(--c-red)] focus:[box-shadow:0_0_0_4px_var(--c-red-soft)] " +
  "[.field.is-invalid_&]:[border-color:var(--c-error)] [.field.is-invalid_&]:[background:#FEF2F2] [.field.is-invalid_&]:focus:[box-shadow:0_0_0_4px_rgba(220,38,38,0.12)] " +
  "[.field.is-valid_&]:[border-color:rgba(22,163,74,0.45)]";
const CONTROL_PAD = " min-h-[62px] [padding:28px_44px_8px_16px] rtl:[padding:28px_16px_8px_44px]";
/** Text input. */
export const INPUT = CONTROL_BASE + CONTROL_PAD + " [background:var(--c-offwhite)]";
/** Date input (CV): no room kept for the mark at the end, the calendar icon sits there; value aligned to the start. */
export const DATE =
  CONTROL_BASE + " min-h-[62px] [padding:28px_16px_8px_16px] [background:var(--c-offwhite)] [&::-webkit-date-and-time-value]:text-start";
/** Select with its chevron (hover, focus and invalid drop it: their background shorthand resets the image, as before; in RTL the position
    outranked hover and focus but not invalid). */
export const SELECT =
  CONTROL_BASE + CONTROL_PAD + " cursor-pointer " +
  "[background:var(--c-offwhite)_var(--select-chevron)_no-repeat_right_14px_center/18px] " +
  "[[dir=rtl]_.field:not(.is-invalid)_&]:[background-position:left_14px_center] disabled:cursor-not-allowed disabled:opacity-[0.55]";
/* Textarea: taller, more room on top (LTR only: the RTL padding outranked it), its placeholder shows on focus. */
const TEXTAREA_BASE =
  CONTROL_BASE + " [padding:32px_44px_8px_16px] rtl:[padding:28px_16px_8px_44px] [background:var(--c-offwhite)] resize-y [&]:leading-[1.55] " +
  "focus:placeholder:text-graphite-300";
/** Textarea (Contact message). */
export const TEXTAREA = TEXTAREA_BASE + " min-h-[150px]";
/** Shorter textarea (CV message). */
export const TEXTAREA_SHORT = TEXTAREA_BASE + " min-h-[120px]";

/* Floating label: sits in the field, shrinks above the text when the field is
   focused or filled; always up for selects and textareas (LABEL_STATIC). */
const LABEL_BASE =
  "absolute start-[17px] top-5 text-base text-text-muted pointer-events-none origin-top-left rtl:origin-top-right " +
  "[transition:transform_var(--dur-fast)_var(--ease-out),color_var(--dur-fast)] peer-focus:text-red-deep [.field.is-invalid_&]:text-error";
export const LABEL =
  LABEL_BASE + " peer-focus:[transform:translateY(-13px)_scale(0.75)] peer-[:not(:placeholder-shown)]:[transform:translateY(-13px)_scale(0.75)]";
export const LABEL_STATIC = LABEL_BASE + " [transform:translateY(-13px)_scale(0.75)]";
/** Required mark in a label. */
export const REQ = "text-red";

/* Valid / invalid marks at the end of the field (further in beside a select's chevron or a date's calendar). */
const ICON =
  "absolute end-[14px] top-[21px] w-5 h-5 opacity-0 [transform:scale(0.6)] [transition:opacity_var(--dur-fast),transform_var(--dur-fast)_var(--ease-out)] pointer-events-none " +
  "[select~&]:end-10 [input[type=date]~&]:end-11";
export const ICON_OK = ICON + " text-success [.field.is-valid_&]:opacity-100 [.field.is-valid_&]:[transform:none]";
export const ICON_ERROR = ICON + " text-error [.field.is-invalid_&]:opacity-100 [.field.is-invalid_&]:[transform:none]";
/** Error message, shown (with a shake) while the field is invalid. */
export const FIELD_ERROR =
  "field__error hidden mt-[6px] text-xs font-medium text-error [.field.is-invalid_&]:block [.field.is-invalid_&]:[animation:shake_360ms]";

/** Submit row: full-width button (busy while sending), status line under it. */
export const FORM_ACTIONS = "mt-6";
export const SUBMIT = "btn w-full min-h-[54px] text-base aria-busy:pointer-events-none aria-busy:opacity-80";
export const FORM_STATUS = "mt-4 text-sm font-medium text-center empty:hidden data-[state=ok]:text-success data-[state=error]:text-error";

/** Column of info cards beside the form. */
export const INFO_STACK = "grid gap-4";
/** Info card: icon beside text; links underlined in red. Carries data-reveal (see top). */
export const INFO_CARD =
  "group grid grid-cols-[auto_1fr] gap-4 [align-items:start] p-6 bg-white [border:1px_solid_var(--c-border)] rounded-lg [box-shadow:var(--sh-sm)] " +
  "no-js:[transition:transform_var(--dur-med)_var(--ease-out),box-shadow_var(--dur-med),border-color_var(--dur-med)] " +
  "no-js:hover:[transform:translateY(-3px)] hover:[border-color:rgba(237,28,46,0.35)] hover:[box-shadow:var(--sh-md)] " +
  "[&_p]:text-text-muted [&_p]:text-sm [&_p+p]:mt-2 [&_strong]:text-text [&_strong]:font-semibold " +
  "[&_a]:text-red-deep [&_a]:font-medium [&_a]:underline [&_a]:[text-decoration-color:rgba(185,28,28,0.3)] [&_a]:underline-offset-[3px] " +
  "[&_a]:[transition:text-decoration-color_var(--dur-fast)] [&_a:hover]:[text-decoration-color:currentColor]";
export const INFO_ICON =
  "w-12 h-12 rounded-md grid place-items-center bg-red-soft text-red [transition:background_var(--dur-med),color_var(--dur-med),transform_var(--dur-med)_var(--ease-out)] " +
  "group-hover:bg-red group-hover:text-[#fff] group-hover:[transform:rotate(-6deg)] [&_svg]:size-[22px]";
export const INFO_TITLE = "text-md mb-2";
export const INFO_LABEL = "block text-xs font-semibold tracking-[0.06em] uppercase text-graphite-400 mt-2 mb-[2px]";
/** "Submit your CV" link at the bottom of the CTA card, its arrow nudges on hover. */
/** Info card that is a link (Join our team): same card, no link colour or underline. */
export const INFO_CARD_CTA = INFO_CARD + " text-inherit no-underline";
export const INFO_MORE = "inline-flex items-center gap-[6px] mt-3 font-heading font-semibold text-sm text-red-deep";
export const INFO_MORE_ARROW =
  "size-4 [transition:transform_var(--dur-fast)_var(--ease-out)] rtl:[transform:scaleX(-1)] group-hover:[transform:translateX(4px)] rtl:group-hover:[transform:scaleX(-1)_translateX(4px)]";

/** Maps band: two map cards (one under 860px), each with a frame and a bar under it. */
export const MAPS_SECTION = "pb-section bg-surface-alt";
export const MAPS = "grid gap-6 grid-cols-[1fr_1fr] lte-860:grid-cols-[1fr]";
/** Map card (carries data-reveal: its transition applies only without JS, see top). */
export const MAP_CARD =
  "relative overflow-hidden rounded-lg bg-white [border:1px_solid_var(--c-border)] [box-shadow:var(--sh-sm)] " +
  "no-js:[transition:box-shadow_var(--dur-med),border-color_var(--dur-med)] " +
  "hover:[box-shadow:var(--sh-glow)] hover:[border-color:transparent] focus-within:[box-shadow:var(--sh-glow)] focus-within:[border-color:transparent]";
export const MAP_FRAME = "relative aspect-[16/10] bg-graphite-100";
export const MAP_IFRAME = "absolute inset-0 w-full h-full [border:0]";
/** Place and "View larger map" button; stacked under 480px. */
export const MAP_BAR =
  "flex items-center justify-between gap-4 py-4 px-6 [border-top:1px_solid_var(--c-border)] lte-480:flex-col lte-480:items-stretch";
export const MAP_PLACE = "flex items-center gap-3 min-w-0";
/** Pulsing red pin. */
export const MAP_PIN =
  "flex-none w-10 h-10 rounded-[50%] grid place-items-center bg-red text-[#fff] [box-shadow:0_0_0_6px_var(--c-red-soft)] [animation:pin-pulse_2.4s_ease-out_infinite] [&_svg]:size-5";
export const MAP_NAME = "font-heading font-semibold text-md";
export const MAP_ADDR = "text-xs text-text-muted leading-[1.4]";
export const MAP_BTN = "btn btn--sm flex-none whitespace-nowrap";
