/* CV page blocks as Tailwind class strings (phase 5 of docs/TAILWIND_MIGRATION_PLAN.md;
   were styles/pages/cv.css). The form card, fields and submit row come from ./classes.
   Where old rules competed, the winner is kept by specificity:
   - pill: invalid outranks checked ([input:checked+&]), which outranks hover ([:hover>&]);
   - consent box: checked ([input:checked+&&]) outranks invalid;
   - the drop zone's invalid state ([.upload.is-invalid_&&]) outranks dragging and hover.
   Hook classes read by the CV script stay: field, field__error, upload, upload__zone,
   upload__file, upload__name, upload__size, upload__remove. */

/** Numbered section of the form; a dashed divider above every section after the first. */
export const STEP =
  "[border:0] p-0 m-0 min-w-0 [&>*]:clear-both [&+&]:mt-8 [&+&]:pt-8 [&+&]:[border-top:1px_dashed_var(--c-border)]";
/** Section title (a legend, floated so the divider stays above it) and its number badge. */
export const STEP_TITLE =
  "[float:inline-start] w-full flex items-center gap-3 p-0 mb-4 font-heading font-semibold text-md text-text";
export const STEP_NUM =
  "flex-none grid place-items-center size-[34px] rounded-[10px] bg-red-soft text-red text-xs font-bold tabular-nums tracking-[0.04em]";

/* Gender pills: a hidden radio in a label, the span drawn as a pill with a ring. */
export const CHOICE_TITLE = "block text-sm text-text-muted mb-2 [.field.is-invalid_&]:text-error";
export const CHOICE_OPTIONS = "flex flex-wrap gap-2 lte-600:grid lte-600:grid-cols-[1fr_1fr]";
export const PILL = "relative cursor-pointer";
export const PILL_INPUT = "absolute opacity-0 inset-0 m-0 cursor-pointer";
export const PILL_TEXT =
  "inline-flex items-center gap-2 min-h-12 px-6 rounded-pill bg-offwhite [border:1.5px_solid_transparent] font-medium text-graphite-600 " +
  "[transition:background_var(--dur-fast),border-color_var(--dur-fast),color_var(--dur-fast),box-shadow_var(--dur-fast)] " +
  "before:content-[''] before:size-[18px] before:rounded-[50%] before:[border:2px_solid_var(--c-graphite-300)] before:bg-white before:[transition:border_var(--dur-fast),box-shadow_var(--dur-fast)] " +
  "[:hover>&]:[background:#F0F0EE] " +
  "[.field.is-invalid_&]:[border-color:var(--c-error)] [.field.is-invalid_&]:[background:#FEF2F2] " +
  "[input:checked+&]:[background:var(--c-white)] [input:checked+&]:[border-color:var(--c-red)] [input:checked+&]:text-text [input:checked+&]:[box-shadow:0_0_0_4px_var(--c-red-soft)] " +
  "[input:checked+&]:before:[border:5px_solid_var(--c-red)] " +
  "[input:focus-visible+&]:[outline:2px_solid_var(--c-red)] [input:focus-visible+&]:[outline-offset:2px] " +
  "lte-600:justify-center lte-600:w-full";

/** PDF drop zone (field + upload hooks; JS adds is-drag, has-file, is-valid, is-invalid). */
export const UPLOAD = "field upload relative";
export const UPLOAD_INPUT = "peer absolute w-px h-px opacity-0 pointer-events-none";
export const UPLOAD_ZONE =
  "upload__zone group/zone flex flex-col items-center gap-2 text-center py-8 px-6 rounded-md cursor-pointer " +
  "[border:2px_dashed_var(--c-graphite-200)] [background:var(--c-offwhite)] " +
  "[transition:border-color_var(--dur-fast),background_var(--dur-fast),transform_var(--dur-fast)_var(--ease-out)] " +
  "hover:[border-color:var(--c-red)] hover:[background:var(--c-red-soft)] " +
  "[.upload.is-drag_&]:[border-color:var(--c-red)] [.upload.is-drag_&]:[background:var(--c-red-soft)] [.upload.is-drag_&]:[transform:scale(1.01)] " +
  "peer-focus-visible:[outline:2px_solid_var(--c-red)] peer-focus-visible:[outline-offset:3px] " +
  "[.upload.is-invalid_&&]:[border-color:var(--c-error)] [.upload.is-invalid_&&]:[background:#FEF2F2] [.upload.has-file_&]:hidden";
export const UPLOAD_ICON =
  "grid place-items-center size-14 rounded-[50%] bg-white text-red [box-shadow:var(--sh-sm)] [transition:transform_var(--dur-med)_var(--ease-out)] " +
  "group-hover/zone:[transform:translateY(-3px)] [&_svg]:size-[26px]";
export const UPLOAD_TEXT = "text-sm text-text-muted [&_strong]:text-red-deep [&_strong]:font-semibold";
export const UPLOAD_HINT = "text-xs text-graphite-400";
/** Chosen file: PDF badge, name and size, remove button. */
export const UPLOAD_FILE =
  "upload__file flex items-center gap-3 py-3 px-4 rounded-md bg-white [border:1.5px_solid_rgba(22,163,74,0.45)] [animation:file-in_360ms_var(--ease-out)] [&[hidden]]:hidden";
export const UPLOAD_BADGE =
  "flex-none grid place-items-center w-11 h-[52px] rounded-[8px] bg-red text-[#fff] font-heading text-xs font-bold tracking-[0.06em]";
export const UPLOAD_META = "flex-1 min-w-0 grid gap-[2px]";
export const UPLOAD_NAME =
  "upload__name font-semibold text-text whitespace-nowrap overflow-hidden text-ellipsis rtl:[direction:ltr] rtl:text-right";
export const UPLOAD_SIZE = "upload__size text-xs text-text-muted rtl:[direction:ltr] rtl:text-right";
export const UPLOAD_REMOVE =
  "upload__remove flex-none size-[38px] rounded-[50%] grid place-items-center [background:var(--c-graphite-100)] text-text " +
  "[transition:background_var(--dur-fast),color_var(--dur-fast)] hover:[background:var(--c-red)] hover:text-[#fff] [&_svg]:size-[18px]";

/** Consent box: hidden checkbox, drawn check, text. */
export const CONSENT = "field relative mt-8";
export const CONSENT_BOX =
  "flex gap-3 [align-items:flex-start] cursor-pointer p-4 rounded-md [background:var(--c-offwhite)] [border:1.5px_solid_transparent] " +
  "[transition:border-color_var(--dur-fast),background_var(--dur-fast)] " +
  "[.field.is-invalid_&]:[border-color:var(--c-error)] [.field.is-invalid_&]:[background:#FEF2F2]";
export const CONSENT_INPUT = "absolute opacity-0 w-px h-px";
export const CONSENT_CHECK =
  "flex-none grid place-items-center size-[22px] mt-[2px] rounded-[6px] [border:2px_solid_var(--c-graphite-300)] [background:var(--c-white)] text-transparent " +
  "[transition:background_var(--dur-fast),border-color_var(--dur-fast),color_var(--dur-fast)] [&_svg]:size-[14px] " +
  "[.field.is-invalid_&]:[border-color:var(--c-error)] " +
  "[input:checked+&&]:[background:var(--c-red)] [input:checked+&&]:[border-color:var(--c-red)] [input:checked+&&]:text-[#fff] " +
  "[input:focus-visible+&]:[outline:2px_solid_var(--c-red)] [input:focus-visible+&]:[outline-offset:2px]";
export const CONSENT_TEXT = "text-sm leading-[1.6] text-text-muted";

/** Side panel beside the form, sticky under the header (static under 960px). */
export const ASIDE = "grid gap-4 sticky top-[calc(var(--header-top-h,68px)+var(--sp-5))] lte-960:static";
const PANEL_BASE = "p-[clamp(1.25rem,1rem+1.5vw,2rem)] rounded-lg [box-shadow:var(--sh-sm)]";
export const PANEL = PANEL_BASE + " [background:var(--c-white)] [border:1px_solid_var(--c-border)]";
/** Dark panel with a red glow in the top end corner. */
export const PANEL_DARK =
  PANEL_BASE + " [background:var(--c-black)] [border:1px_solid_transparent] text-text-inv relative overflow-hidden " +
  "after:content-[''] after:absolute after:-end-[60px] after:-top-[60px] after:size-[180px] after:rounded-[50%] " +
  "after:[background:radial-gradient(circle,var(--c-red-glow),transparent_70%)] after:pointer-events-none";
export const PANEL_EYEBROW = "text-xs font-semibold tracking-[var(--tracking-label)] uppercase text-red mb-2";
export const PANEL_TITLE = "text-lg mb-6";
export const PANEL_TITLE_DARK = PANEL_TITLE + " text-[#fff]";
/** "Why join" list: icon (turns red on hover) beside a title and text. */
export const PERKS = "grid gap-6";
export const PERK = "group grid grid-cols-[auto_1fr] gap-4 [align-items:start]";
export const PERK_ICON =
  "size-11 rounded-md grid place-items-center bg-red-soft text-red [transition:background_var(--dur-med),color_var(--dur-med),transform_var(--dur-med)_var(--ease-out)] " +
  "group-hover:bg-red group-hover:text-[#fff] group-hover:[transform:rotate(-6deg)] [&_svg]:size-[22px]";
export const PERK_TITLE = "text-base mb-1";
export const PERK_TEXT = "text-sm text-text-muted";
/** "How it works" steps on the dark panel. */
export const STEPS = "grid gap-4 [counter-reset:none] relative";
export const STEPS_ITEM = "flex gap-3 items-center";
export const STEPS_NUM = "flex-none size-8 rounded-[50%] grid place-items-center bg-red text-[#fff] font-heading font-bold text-sm";
export const STEPS_TEXT = "text-sm text-text-inv-muted";
