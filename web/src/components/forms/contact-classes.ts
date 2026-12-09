/* Get a Quote page blocks: the /cv layout and controls (./cv-classes), plus what the
   questionnaire adds: choice pills that wrap long answers (round for one answer,
   square for several), multi-file slots, and the contact details row.
   Hook classes read by the contact script: field, field__error, upload,
   upload__zone, upload__list, part-num, form-card. */
import * as C from "@/components/forms/cv-classes";

/** Hint under a field or a choice title. */
export const HINT = "mt-1.5 text-xs text-graphite-500";
/** Part title of the quote form: the /cv one (C.STEP_TITLE), in brand red, larger and bolder so each part stands out. */
export const STEP_TITLE = "[float:inline-start] w-full flex items-baseline gap-3 p-0 mb-6 font-heading font-semibold [font-size:clamp(1.375rem,1.1rem+1.2vw,1.75rem)] leading-[1.3] text-red";
/** Smaller title under a part title (e.g. "Technical information"): styled like a question group title (C.CHOICE_TITLE). */
export const PART_SUBTITLE = "clear-both block font-normal text-sm text-text-muted mb-2";
/** Subsection at the end of a part (e.g. the problem, under "Your request"), set apart by a hairline; its title in brand red like the part titles, smaller. */
export const SUB = "clear-both mt-8 pt-6 m-0 p-0 border-0 min-w-0 [border-top:var(--border-w)_solid_var(--graphite-200)]";
export const SUB_TITLE = "font-heading font-semibold text-lg leading-[1.35] text-red mb-4";
/** Text under a part title. */
export const PART_INTRO = "clear-both text-text-muted text-[0.9375rem] leading-[1.6] max-w-[65ch] mb-5";

/* ---------- Equipment cards (part 02): one bordered card per piece of equipment, then "Add equipment" ---------- */
export const CARD = "m-0 min-w-0 scroll-mt-[calc(var(--header-top-h)+2rem)] rounded-lg p-[clamp(1rem,0.6rem+1.5vw,1.75rem)] [border:var(--border-w)_solid_var(--graphite-200)] [&[hidden]]:hidden";
export const CARD_HEAD = "flex items-center justify-between gap-4";
export const CARD_TITLE = "m-0 flex-1 min-w-0 font-heading font-semibold text-base leading-[1.35] text-text";
/** The whole title is the fold button; its chevron points down when open, toward the text's end when folded. */
export const CARD_TOGGLE =
  "flex items-center gap-2 w-full min-w-0 text-start rounded-ctl cursor-pointer focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:4px] " +
  "[&>svg]:size-5 [&>svg]:flex-none [&>svg]:text-text-muted [&>svg]:[transition:transform_var(--dur-fast)] " +
  "[&[aria-expanded=false]>svg]:-rotate-90 rtl:[&[aria-expanded=false]>svg]:rotate-90";
/** Shown under the title while the card is folded: the type, tag, manufacturer and model given, e.g. "Kiln · F1 · FLSmidth · ATOX 50". */
export const CARD_SUMMARY = "min-w-0 truncate font-normal text-sm text-text-muted empty:hidden";
/** Folded: the questions are only hidden by CSS (no hidden attribute), so they are still checked and sent. */
export const CARD_BODY = "mt-5 [[data-folded]>&]:hidden";
const CARD_BTN = "inline-flex items-center gap-2 rounded-ctl font-heading font-medium text-sm [&_svg]:size-4 [&_svg]:flex-none " +
  "[transition:color_var(--dur-fast),border-color_var(--dur-fast)] focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px]";
export const CARD_REMOVE = CARD_BTN + " h-9 px-2 -me-2 text-text-muted hover:text-red-deep";
export const CARD_ADD = CARD_BTN + " justify-self-start h-11 px-5 text-text [border:var(--border-w)_dashed_var(--graphite-400)] " +
  "hover:text-red-deep hover:[border-color:var(--red-500)] [&[hidden]]:hidden";

/* ---------- Choices: one column on phones, so long answers stay readable ---------- */
export const CHOICES = "flex flex-wrap gap-2 lte-600:grid lte-600:grid-cols-[1fr]";
export const PILL_TEXT =
  C.PILL_TEXT.replace("lte-600:justify-center ", "") +
  " py-2.5 text-start [input[type=checkbox]+&]:before:rounded-[5px] before:flex-none";

/* ---------- File slots: the drop zone stays to add more; chosen files listed under it ---------- */
export const ZONE = C.UPLOAD_ZONE.replace(" [.upload.has-file_&]:hidden", "").replace("py-8 px-6", "py-6 px-5");
export const SLOT_TITLE = C.CHOICE_TITLE.replace("[.field.is-invalid_&]", "[.upload.is-invalid_&]");
export const LIST = "upload__list grid gap-2 mt-2 empty:hidden m-0 p-0 [list-style:none]";
export const FILE = C.UPLOAD_FILE.replace(" [&[hidden]]:hidden", "").replace("py-3 px-4", "py-2 px-3");
export const BADGE = C.UPLOAD_BADGE.replace("w-11 h-[52px]", "w-12 h-10").replace("text-xs", "text-[0.6875rem]");
export const FILES_NOTE = "mt-4 text-sm text-text-muted";


/* ---------- Under the form: the home closing-section language (hairline rows, no cards) ---------- */
export const BAND = "py-[clamp(4rem,3rem+2.5vw,5.5rem)]";
/** Talk to our teams: title and lead on one side, one hairline row per team on the other. */
export const TEAMS_GRID = "grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[clamp(2rem,1rem+3vw,5rem)] items-start lte-760:grid-cols-[1fr]";
export const TEAMS_LEAD = "text-text-muted text-md leading-[1.6] max-w-[40ch]";
export const ROWS =
  "m-0 [border-top:var(--border-w)_solid_var(--graphite-200)] [border-bottom:var(--border-w)_solid_var(--graphite-200)] [&>div+div]:[border-top:var(--border-w)_solid_var(--graphite-200)]";
export const ROW = "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 py-[clamp(1.25rem,1rem+0.8vw,1.75rem)] lte-600:grid-cols-[1fr] lte-600:gap-2";
export const ROW_LABEL = "m-0 font-heading font-medium text-text text-lg leading-[1.3]";
export const ROW_VALUE =
  "m-0 grid gap-1.5 justify-items-start text-[0.9375rem] leading-[1.55] text-text-muted [&_strong]:font-medium [&_strong]:text-text " +
  "[&_a]:font-heading [&_a]:font-medium [&_a]:text-text [&_a]:underline [&_a]:decoration-transparent [&_a]:underline-offset-[4px] " +
  "[&_a]:[transition:color_var(--dur-fast),text-decoration-color_var(--dur-fast)] [&_a:hover]:text-red-deep [&_a:hover]:decoration-current";
/** Phone numbers and e-mails read left to right in Arabic too. */
export const LTR = "[direction:ltr] [unicode-bidi:isolate]";
export const ROW_NOTE = "mt-1 text-sm max-w-[48ch]";
/** Our offices: the two maps, each with a flat row under it (name, address, a dark button). */
export const OFFICES = "grid gap-[clamp(1.5rem,1rem+1.5vw,2.5rem)] grid-cols-[1fr_1fr] lte-860:grid-cols-[1fr]";
export const OFFICE_MAP = "relative aspect-[16/10] overflow-hidden rounded-lg bg-white [border:var(--border-w)_solid_var(--graphite-200)]";
export const OFFICE_BAR = "flex items-start justify-between gap-4 pt-5 lte-480:flex-col";
export const OFFICE_NAME = "font-heading font-medium text-lg text-text leading-[1.3]";
export const OFFICE_ADDR = "mt-1 text-sm text-text-muted leading-[1.5] max-w-[44ch]";
export const OFFICE_BTN =
  "flex-none inline-flex items-center gap-2 h-11 px-5 rounded-ctl bg-graphite-900 text-white font-heading font-medium text-sm whitespace-nowrap " +
  "[transition:background-color_var(--dur-fast)] hover:bg-graphite-700 focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px] [&_svg]:size-4 rtl:[&_svg]:[transform:scaleX(-1)]";
