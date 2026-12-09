/* Contact and CV page blocks as Tailwind class strings (phases 4 and 5 of
   docs/TAILWIND_MIGRATION_PLAN.md; were styles/pages/contact.css). Each one renders
   what the old rule did, including its specificity where rules competed:
   - field states are set by the form scripts on the wrapper (.field.is-valid /
     .field.is-invalid): written as [.field.is-invalid_&]: so they outrank focus;
   - cards that also carry data-reveal keep the reveal's transition and transform
     while JS runs (the reveal rule outranked them), so their own transition and
     hover lift apply only without JS (no-js:).
   Hook classes read by the scripts stay: field, field__control, field__error. */

/** Two-column field grid (one under 600px); SPAN_2 takes a whole row. */
export const FORM_GRID = "grid gap-4 grid-cols-[1fr_1fr] lte-600:grid-cols-[1fr]";
export const SPAN_2 = "col-[1/-1]";

/** Field wrapper (JS sets is-valid / is-invalid on it). */
export const FIELD = "field relative";

/* The control. `font: inherit` comes first and the size after it, as in the old
   rule: the size is written under [&]: so it sorts after the shorthand. */
const CONTROL_BASE =
  "field__control peer w-full [font:inherit] [&]:text-base text-text [border:var(--border-w)_solid_var(--graphite-200)] rounded-md " +
  "[transition:border-color_var(--dur-fast),background_var(--dur-fast),box-shadow_var(--dur-fast)] appearance-none [-webkit-appearance:none] " +
  "placeholder:text-transparent hover:not-focus:[border-color:var(--graphite-400)] " +
  "focus:outline-none focus:[background:var(--c-white)] focus:[border-color:var(--c-red)] focus:[box-shadow:0_0_0_4px_var(--c-red-soft)] " +
  "[.field.is-invalid_&]:[border-color:var(--c-error)] [.field.is-invalid_&]:[background:#FEF2F2] [.field.is-invalid_&]:focus:[box-shadow:0_0_0_4px_rgba(220,38,38,0.12)] " +
  "[.field.is-valid_&]:[border-color:rgba(22,163,74,0.45)]";
const CONTROL_PAD = " min-h-[62px] [padding:28px_44px_8px_16px] rtl:[padding:28px_16px_8px_44px]";
/* Room for the label: --label-h is its height on one line (26px) unless the form script measured a wrapped one
   (ContactForm); the defaults give the original 62px field and 28px top padding. */
/** Text input: tall enough for the label at rest, the text below the shrunk label. */
export const INPUT =
  CONTROL_BASE + " min-h-[calc(36px_+_var(--label-h,26px))] [padding:calc(8.5px_+_0.75_*_var(--label-h,26px))_44px_8px_16px] " +
  "rtl:[padding:calc(8.5px_+_0.75_*_var(--label-h,26px))_16px_8px_44px] [background:var(--c-offwhite)]";
/** Date input (CV): no room kept for the mark at the end, the calendar icon sits there; value aligned to the start. */
export const DATE =
  CONTROL_BASE + " min-h-[62px] [padding:calc(8.5px_+_0.75_*_var(--label-h,26px))_16px_8px_16px] [background:var(--c-offwhite)] [&::-webkit-date-and-time-value]:text-start";
/** Select with its chevron (focus and invalid drop it: their background shorthand resets the image, as before; in RTL the position
    outranked hover and focus but not invalid). */
export const SELECT =
  CONTROL_BASE + CONTROL_PAD + " cursor-pointer " +
  "[background:var(--c-offwhite)_var(--select-chevron)_no-repeat_right_14px_center/18px] " +
  "[[dir=rtl]_.field:not(.is-invalid)_&]:[background-position:left_14px_center] disabled:cursor-not-allowed disabled:opacity-[0.55]";
/* Textarea: taller, more room on top (LTR only: the RTL padding outranked it), its placeholder shows on focus. */
const TEXTAREA_BASE =
  CONTROL_BASE + " [padding:calc(12.5px_+_0.75_*_var(--label-h,26px))_44px_8px_16px] rtl:[padding:calc(8.5px_+_0.75_*_var(--label-h,26px))_16px_8px_44px] [background:var(--c-offwhite)] resize-y [&]:leading-[1.55] " +
  "focus:placeholder:text-graphite-300";
/** Textarea (CV and contact messages). */
export const TEXTAREA_SHORT = TEXTAREA_BASE + " min-h-[120px]";

/* Floating label: sits in the field, shrinks above the text when the field is
   focused or filled; always up for selects and textareas (LABEL_STATIC).
   A long label wraps (never cut): between the field's start and its valid/invalid mark, or across the box
   when always shrunk; the control makes room for it (--label-h, above). */
const LABEL_BASE =
  "absolute start-[17px] top-5 text-base text-text-muted pointer-events-none origin-top-left rtl:origin-top-right " +
  "max-w-[calc(100%_-_61px)] " +
  "[transition:transform_var(--dur-fast)_var(--ease-out),color_var(--dur-fast)] peer-focus:text-red-deep [.field.is-invalid_&]:text-error";
export const LABEL =
  LABEL_BASE + " peer-focus:[transform:translateY(-13px)_scale(0.75)] peer-[:not(:placeholder-shown)]:[transform:translateY(-13px)_scale(0.75)]";
export const LABEL_STATIC = LABEL_BASE + " [transform:translateY(-13px)_scale(0.75)] [&]:max-w-[calc((100%_-_34px)/0.75)]";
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

/** Map iframe (ConsentMap). */
export const MAP_IFRAME = "absolute inset-0 w-full h-full [border:0]";
