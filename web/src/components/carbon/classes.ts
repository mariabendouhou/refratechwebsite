import { DIALOG_BASE, DIALOG_CLOSE as SHARED_DIALOG_CLOSE } from "@/components/ui/shared";
/* Carbon calculator blocks as Tailwind class strings (same tokens as the forms). */

/** Form column and sticky results column; one column under 1024px. */
export const LAYOUT = "grid gap-8 grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [align-items:start] lte-1024:grid-cols-[1fr]";

/** White card with the red top bar of the form cards. */
export const CARD =
  "relative bg-white rounded-lg [box-shadow:var(--sh-sm)] p-[clamp(1.25rem,1rem+1.5vw,2rem)]";
export const STACK = "grid gap-6";
export const SCOPE_TITLE = "text-xl mb-1";
export const SECTION_BLOCK = "mt-6 pt-6 [border-top:var(--border-w)_solid_var(--border)] first-of-type:mt-4";
export const SECTION_NAME = "text-md font-semibold";
export const HELP = "text-sm text-text-muted mt-1 mb-3";
/** Which scope an ambiguous source belongs to: a note under the help, marked by a left rule. */
export const SCOPE_NOTE = "text-sm text-text-muted -mt-1 mb-3 ps-3 [border-inline-start:2px_solid_var(--border)]";

/** One input line: a white card whose fields sit on a 4-column grid (2 under 720px, 1 under 480px),
    a footer row with the line result and the remove button. */
export const ROW =
  "grid gap-x-4 gap-y-3 grid-cols-4 lte-720:grid-cols-2 lte-480:grid-cols-1 items-end p-4 mb-3 rounded-md bg-white " +
  "[box-shadow:var(--sh-sm)] [transition:border-color_var(--dur-fast)] hover:[border-color:var(--c-graphite-300)] " +
  "focus-within:[border-color:var(--graphite-400)]";
/** A field that takes two columns (source list, evidence). */
export const WIDE = "col-span-2 lte-480:col-span-1";
/** The whole row. */
export const FILL = "col-[1/-1]";
/** Three columns (evidence after the data-quality list), the whole row on smaller grids. */
export const SPAN_3 = "col-span-3 lte-720:col-[1/-1]";
export const ROW_FOOT = "col-[1/-1] flex items-center justify-between gap-3 pt-3 mt-1 text-sm [border-top:var(--border-w)_solid_var(--border)]";
export const ROW_RESULT = "font-semibold text-text tabular-nums";
export const ROW_ERROR = "col-[1/-1] text-xs font-medium text-error";

/** Small labelled control; the label stays on one line (the full text is its title). */
export const FIELD = "grid gap-[6px] min-w-0";
export const LABEL = "text-xs font-semibold text-text-muted truncate";
/** Company profile: labels wrap onto two lines rather than being cut, inputs aligned at the row's bottom. */
export const LABEL_WRAP = "text-xs font-semibold text-text-muted";
export const PROFILE_FIELD = "grid gap-[6px] min-w-0 content-end";
/** A label with an InfoTip beside it; anchors the tip's bubble under the label. */
export const LABEL_ROW = "relative flex items-center gap-1 min-w-0";
/** InfoTip "i" button: 24px target, pulled into the label's line height so rows stay aligned. */
export const TIP_BTN =
  "inline-grid place-items-center size-6 -my-1 flex-none rounded-full text-graphite-300 [transition:color_var(--dur-fast)] " +
  "hover:text-graphite-600 aria-expanded:text-graphite-600 focus-visible:outline-2 focus-visible:outline-red [&_svg]:size-3.5";
/** InfoTip bubble, under the label. */
export const TIP_BUBBLE =
  "absolute start-0 top-full mt-2 z-20 block w-[min(18rem,calc(100vw-2.5rem))] rounded-md px-3 py-2 " +
  "text-xs font-normal leading-relaxed text-text-inv bg-graphite-700 [box-shadow:var(--sh-md)] whitespace-normal normal-case tracking-normal";
export const CONTROL =
  "w-full h-11 px-3 [font:inherit] [&]:text-sm text-text bg-offwhite [border:var(--border-w)_solid_transparent] rounded-md " +
  "[transition:border-color_var(--dur-fast),background-color_var(--dur-fast),box-shadow_var(--dur-fast)] " +
  "hover:not-focus:bg-[#F0F0EE] focus:outline-none focus:bg-white focus:[border-color:var(--c-red)] focus:[box-shadow:0_0_0_4px_var(--c-red-soft)] " +
  "aria-invalid:[border-color:var(--c-error)] aria-invalid:bg-[#FEF2F2] placeholder:text-graphite-300";
/** Number field with its unit shown at the end, inside the field (the box takes the control's look). */
export const UNIT_BOX =
  "flex items-center w-full min-w-0 h-11 rounded-md bg-offwhite [border:var(--border-w)_solid_transparent] " +
  "[transition:border-color_var(--dur-fast),background-color_var(--dur-fast),box-shadow_var(--dur-fast)] " +
  "hover:not-focus-within:bg-[#F0F0EE] focus-within:bg-white focus-within:[border-color:var(--c-red)] focus-within:[box-shadow:0_0_0_4px_var(--c-red-soft)] " +
  "has-aria-invalid:[border-color:var(--c-error)] has-aria-invalid:bg-[#FEF2F2]";
export const UNIT_INPUT = "flex-1 w-0 min-w-0 h-full px-3 [border:0] rounded-md bg-transparent [font:inherit] [&]:text-sm text-text tabular-nums focus:outline-none";
export const UNIT = "flex-none max-w-[55%] truncate pe-3 text-xs font-medium text-graphite-400";
/** Dropdown: the site's chevron (as on the Contact form) at the end, room kept for it, mirrored in RTL. */
export const SELECT =
  CONTROL + " appearance-none [-webkit-appearance:none] cursor-pointer pe-10 truncate " +
  "[background-image:var(--select-chevron)] [background-repeat:no-repeat] [background-size:18px] [background-position:right_12px_center] " +
  "rtl:[background-position:left_12px_center]";
/** Sector picker: pill buttons, the chosen one filled. */
export const SECTOR_GRID = "flex flex-wrap gap-2";
export const SECTOR_BTN =
  "inline-flex items-center min-h-[40px] px-4 rounded-pill text-sm font-medium text-text bg-offwhite cursor-pointer " +
  "[border:var(--border-w)_solid_var(--border)] [transition:border-color_var(--dur-fast),background-color_var(--dur-fast)] hover:[border-color:var(--c-red)] " +
  "aria-pressed:bg-graphite-700 aria-pressed:text-text-inv aria-pressed:[border-color:var(--graphite-700)] focus-visible:outline-2 focus-visible:outline-red";
/** Checkbox with a title and help beside it. */
export const CHECK = "flex items-start gap-3 cursor-pointer [&>input]:mt-1 [&>input]:size-4 [&>input]:flex-none [&>input]:accent-red";
/** Scope 3 screening: one line per category, name then status (stacked under 600px). */
export const SCREEN_LIST = "grid mt-2 [&>li+li]:[border-top:var(--border-w)_solid_var(--border)]";
export const SCREEN_ROW = "grid grid-cols-[minmax(0,1fr)_minmax(0,16rem)] lte-600:grid-cols-1 items-center gap-x-4 gap-y-2 py-3";
export const SCREEN_COUNTED = "text-sm font-semibold text-text tabular-nums";
export const PROFILE_GRID = "grid gap-4 grid-cols-[repeat(auto-fit,minmax(200px,1fr))]";

export const ADD_BTN =
  "inline-flex items-center gap-2 min-h-[40px] px-4 rounded-pill text-sm font-semibold text-red-deep [border:1.5px_dashed_rgba(185,28,28,0.4)] " +
  "hover:bg-red-soft focus-visible:outline-2 focus-visible:outline-red";
export const REMOVE_BTN = "text-xs font-medium text-text-muted underline underline-offset-2 hover:text-error";

/** Results panel. */
export const RESULTS = CARD + " sticky top-[calc(var(--header-top-h)+1rem)] lte-1024:static";
export const TOTAL = "font-heading text-[2.5rem] leading-none font-semibold text-text mt-2";
export const TOTAL_UNIT = "text-md font-semibold text-text-muted ms-2";
export const SMALL_MUTED = "text-xs text-text-muted mt-1";
export const SUBTITLE = "text-sm font-semibold text-graphite-400 mt-6 mb-2";
export const KV = "flex justify-between gap-4 py-1 text-sm [&>span:last-child]:font-semibold [&>span:last-child]:text-end";
export const REPORT_LINK = "inline-flex items-center gap-1 mt-4 text-sm font-semibold text-red-deep underline underline-offset-[3px] [text-decoration-color:rgba(185,28,28,0.3)] hover:[text-decoration-color:currentColor]";
export const ERRORS = "mt-4 p-3 rounded-md text-sm text-error bg-[#FEF2F2] [&_li]:mt-1";
export const ACTIONS = "flex flex-wrap gap-3 mt-6";
export const ACTION_GHOST =
  "inline-flex items-center min-h-[40px] px-4 rounded-pill text-sm font-semibold text-text [border:var(--border-w)_solid_var(--border)] hover:[border-color:var(--c-red)] cursor-pointer";

/* ---------- Report (CarbonReport) ---------- */
/** Full-width report card under the form and results columns. */
export const REPORT = CARD + " relative mt-8";
/** "Download PDF": the one filled button of the report and results panel. */
export const ACTION_PRIMARY =
  "inline-flex items-center gap-2 min-h-[40px] px-4 rounded-pill text-sm font-semibold text-white bg-red hover:bg-red-deep cursor-pointer";
/** PDF only: dark letterhead band with the logo and the date. */
export const PRINT_HEAD = "hidden print:flex items-center justify-between gap-4 mb-6 px-5 py-4 rounded-md bg-graphite-700";
/** PDF only: sources and limits under the report. */
export const PRINT_NOTES = "hidden print:block mt-6 pt-4 text-xs text-text-muted [border-top:var(--border-w)_solid_var(--border)]";
/** Headline tiles: total (dark) + one per scope; under 900px the total takes the first row, the scopes the second. */
export const TILES = "grid gap-4 grid-cols-4 lte-900:grid-cols-3 lte-480:gap-2 mb-6";
export const TILE = "min-w-0 rounded-md p-5 lte-480:p-3 bg-offwhite [border:var(--border-w)_solid_var(--border)]";
export const TILE_HERO = "lte-900:col-span-3 bg-graphite-700 text-text-inv [border-color:transparent] [background:var(--graphite-700)]";
export const TILE_LABEL = "flex items-center gap-1 text-xs lte-480:text-[0.65rem] whitespace-nowrap font-semibold text-text-muted";
export const TILE_VALUE = "font-heading text-[1.75rem] lte-480:text-lg leading-tight font-semibold mt-2 tabular-nums";
/** Colour key beside a label (identity only; text stays in text inks). */
export const SWATCH = "inline-block flex-none size-[10px] rounded-[3px] me-2 align-baseline";
/** Chart cards: two columns, a full-width card spans both; one column under 900px. */
export const CHART_GRID = "grid gap-4 grid-cols-2 lte-900:grid-cols-1";
export const CHART_FULL = "col-[1/-1]";
export const CHART_CARD = "m-0 rounded-md p-5 bg-white [border:var(--border-w)_solid_var(--border)]";
export const CHART_TITLE = "block text-md font-semibold mb-4";
/** Part-to-whole bar: segments with a 2px surface gap, 4px rounded ends. */
export const SEG_BAR = "flex gap-[2px] h-6 rounded-[4px] overflow-hidden bg-white";
export const SEG = "block h-full min-w-[3px] cursor-default outline-none [transition:opacity_var(--dur-fast)] hover:opacity-85 focus-visible:[box-shadow:inset_0_0_0_2px_#fff,0_0_0_2px_var(--c-text)]";
export const LEGEND = "flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-text-muted [&_li]:inline-flex [&_li]:items-center";
/** Ranked horizontal bars: name | bar | value (bar 4px-rounded at its end, thin). */
export const HBAR_ROW = "grid grid-cols-[minmax(120px,220px)_1fr_7.5rem] lte-600:grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-sm";
export const HBAR_NAME = "truncate text-text";
export const HBAR_TRACK = "block h-3 rounded-e-[4px] bg-graphite-100 lte-600:col-[1/-1] lte-600:row-[2]";
export const HBAR = "block h-full min-w-[3px] rounded-e-[4px] outline-none cursor-default [transition:opacity_var(--dur-fast)] hover:opacity-85 focus-visible:[box-shadow:0_0_0_2px_#fff,0_0_0_4px_var(--c-text)]";
export const HBAR_VALUE = "font-semibold text-text tabular-nums text-end whitespace-nowrap";
export const INTENSITY_GRID = "grid gap-4 grid-cols-[repeat(auto-fit,minmax(180px,1fr))]";
/** Detail table: hairline rows, numbers right-aligned in tabular figures. */
export const TABLE =
  "w-full text-sm [border-collapse:collapse] [&_th]:text-start [&_th]:text-xs [&_th]:font-semibold [&_th]:text-text-muted " +
  "[&_th]:py-2 [&_th]:px-3 [&_td]:py-2 [&_td]:px-3 [&_tbody_tr]:[border-top:var(--border-w)_solid_var(--border)] [&_thead_tr]:[border-bottom:var(--border-w)_solid_var(--border)] " +
  "[&_tfoot_tr]:[border-top:var(--border-w)_solid_var(--graphite-900)] [&_tfoot_td]:font-semibold [&_th.text-end]:text-end";
/** Hover / focus tooltip, above the pointer. */
export const TOOLTIP =
  "absolute z-10 pointer-events-none -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-md px-3 py-2 text-xs whitespace-nowrap " +
  "bg-graphite-700 text-text-inv [box-shadow:var(--sh-md)]";

/* ---------- Methodology dialog (CarbonMethod) ---------- */
/** The shared dialog sheet; full-height on phones. */
export const DIALOG =
  DIALOG_BASE + " w-[min(94vw,820px)] lte-600:w-screen lte-600:max-w-none lte-600:h-dvh lte-600:max-h-none lte-600:rounded-none";
export const DIALOG_INNER = "flex flex-col max-h-[90vh] lte-600:max-h-none lte-600:h-full";
/** Head: title; the shared round close sits in its top corner. */
export const DIALOG_HEAD =
  "relative flex items-center gap-4 ps-8 pe-20 lte-600:ps-5 py-5";
export const DIALOG_CLOSE = SHARED_DIALOG_CLOSE;
export const DIALOG_BODY = "overflow-y-auto px-8 lte-600:px-5 py-6 text-[0.95rem] leading-[1.65] [overscroll-behavior:contain]";
/** Contents: numbered chips that scroll to their section. */
export const TOC =
  "flex flex-wrap gap-2 [&_button]:inline-flex [&_button]:items-center [&_button]:gap-2 [&_button]:min-h-9 [&_button]:px-3 [&_button]:rounded-pill " +
  "[&_button]:text-sm [&_button]:font-medium [&_button]:bg-offwhite [&_button]:[border:var(--border-w)_solid_var(--border)] [&_button:hover]:[border-color:var(--c-red)] " +
  "[&_button_span]:grid [&_button_span]:place-items-center [&_button_span]:size-5 [&_button_span]:rounded-[50%] [&_button_span]:bg-red [&_button_span]:text-[#fff] [&_button_span]:text-[0.7rem] [&_button_span]:font-semibold";
export const M_SECTION = "mt-8 pt-6 [border-top:var(--border-w)_solid_var(--border)] scroll-mt-4 grid gap-3 text-text-muted";
export const M_TITLE =
  "flex items-center gap-3 text-lg font-semibold text-text [&>span]:grid [&>span]:place-items-center [&>span]:flex-none [&>span]:size-8 " +
  "[&>span]:rounded-md [&>span]:bg-red-soft [&>span]:text-red [&>span]:text-sm [&>span]:font-semibold";
export const M_LIST = "grid gap-2 ps-5 [&>li]:list-disc [&>li]:marker:text-red";
/** The formula, set apart. */
export const FORMULA =
  "my-1 px-5 py-4 rounded-md bg-graphite-700 text-text-inv font-heading font-semibold text-md text-center";
export const EXAMPLE = "px-4 py-3 rounded-md bg-offwhite [border:1px_dashed_var(--c-border)] text-text text-sm tabular-nums";
export const SCOPE_CARD = "px-4 py-3 rounded-md bg-offwhite";
export const WARN_NOTE = "px-4 py-3 rounded-md text-sm text-text bg-red-soft";
/** Button that opens the dialog (side panel). */
export const METHOD_BTN =
  "flex w-full items-center justify-between gap-3 mt-6 px-4 py-3 rounded-md text-start text-sm font-semibold text-text bg-offwhite " +
  "[border:var(--border-w)_solid_var(--border)] [transition:border-color_var(--dur-fast)] hover:[border-color:var(--c-red)] focus-visible:outline-2 focus-visible:outline-red " +
  "[&_svg]:size-5 [&_svg]:flex-none [&_svg]:text-red";
