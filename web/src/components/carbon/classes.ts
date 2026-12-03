/* Carbon calculator blocks as Tailwind class strings (same tokens as the forms). */

/** Form column and sticky results column; one column under 1024px. */
export const LAYOUT = "grid gap-8 grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [align-items:start] lte-1024:grid-cols-[1fr]";

/** White card with the red top bar of the form cards. */
export const CARD =
  "relative bg-white rounded-lg [border:1px_solid_var(--c-border)] [box-shadow:var(--sh-sm)] p-[clamp(1.25rem,1rem+1.5vw,2rem)] " +
  "before:content-[''] before:absolute before:inset-x-0 before:top-0 before:h-1 before:rounded-t-lg before:[background:linear-gradient(90deg,var(--c-red),var(--c-red-deep))]";
export const STACK = "grid gap-6";
export const SCOPE_TITLE = "text-xl mb-1";
export const SECTION_BLOCK = "mt-6 pt-6 [border-top:1px_solid_var(--c-border)] first-of-type:mt-4";
export const SECTION_NAME = "text-md font-semibold";
export const HELP = "text-sm text-text-muted mt-1 mb-3";

/** One input line: its fields wrap in a grid, the result and remove button at the end. */
export const ROW = "grid gap-3 grid-cols-[repeat(auto-fit,minmax(150px,1fr))] items-end p-4 mb-3 rounded-md bg-offwhite [border:1px_solid_var(--c-border)]";
export const ROW_FOOT = "col-[1/-1] flex items-center justify-between gap-3 text-sm";
export const ROW_RESULT = "font-semibold text-text";
export const ROW_ERROR = "col-[1/-1] text-xs font-medium text-error";

/** Small labelled control. */
export const FIELD = "grid gap-1 min-w-0";
export const LABEL = "text-xs font-semibold text-text-muted";
export const CONTROL =
  "w-full min-h-[42px] px-3 [font:inherit] [&]:text-sm text-text bg-white [border:1.5px_solid_var(--c-border)] rounded-md " +
  "focus:outline-none focus:[border-color:var(--c-red)] focus:[box-shadow:0_0_0_3px_var(--c-red-soft)] aria-invalid:[border-color:var(--c-error)]";
export const PROFILE_GRID = "grid gap-4 grid-cols-[repeat(auto-fit,minmax(200px,1fr))]";

export const ADD_BTN =
  "inline-flex items-center gap-2 min-h-[40px] px-4 rounded-pill text-sm font-semibold text-red-deep [border:1.5px_dashed_rgba(185,28,28,0.4)] " +
  "hover:bg-red-soft focus-visible:outline-2 focus-visible:outline-red";
export const REMOVE_BTN = "text-xs font-medium text-text-muted underline underline-offset-2 hover:text-error";

/** Results panel. */
export const RESULTS = CARD + " sticky top-[calc(var(--header-top-h)+1rem)] lte-1024:static";
export const TOTAL = "font-heading text-[2.5rem] leading-none font-bold text-text mt-2";
export const TOTAL_UNIT = "text-md font-semibold text-text-muted ms-2";
export const SMALL_MUTED = "text-xs text-text-muted mt-1";
export const SUBTITLE = "text-sm font-semibold uppercase tracking-[0.06em] text-graphite-400 mt-6 mb-2";
export const KV = "flex justify-between gap-4 py-1 text-sm [&>span:last-child]:font-semibold [&>span:last-child]:text-end";
export const BAR = "h-2 rounded-pill bg-graphite-100 overflow-hidden mt-1 mb-2 [&>span]:block [&>span]:h-full [&>span]:bg-red";
export const ERRORS = "mt-4 p-3 rounded-md text-sm text-error bg-[#FEF2F2] [&_li]:mt-1";
export const ACTIONS = "flex flex-wrap gap-3 mt-6";
export const ACTION_BTN = "btn btn--sm";
export const ACTION_GHOST =
  "inline-flex items-center min-h-[40px] px-4 rounded-pill text-sm font-semibold text-text [border:1.5px_solid_var(--c-border)] hover:[border-color:var(--c-red)] cursor-pointer";
export const NOTES = "mt-8 text-sm text-text-muted grid gap-2 [&_li]:ps-4 [&_li]:relative [&_li]:before:content-['•'] [&_li]:before:absolute [&_li]:before:start-0 [&_li]:before:text-red";
