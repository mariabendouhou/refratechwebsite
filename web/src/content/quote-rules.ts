/* ==========================================================================
   Get a Quote: the checks on the structured answers (website, NIF, wilaya,
   commissioning year, temperatures, dates), as pure functions with no browser
   or Next.js import. ContactForm runs them in the browser; the forms API
   (spec 0001, RLP-104) copies or imports this file and runs checkQuoteFields
   on the raw values, so both sides reject the same answers.
   Dates are compared in the caller's local day (the API runs in Algeria's
   time zone, Africa/Algiers), never in UTC.
   ========================================================================== */

/** Sent with every submission ("formVersion"). Version 1 had no such field: website/NIF, location and maker
    were single boxes, temperatures and dates free text. Version 2: the fields of QUOTE_RULES below. */
export const FORM_VERSION = "2";

export const YEAR_MIN = 1950;
export const TEMP_MIN = 0;
export const TEMP_MAX = 2000;

/** What a check found wrong; the page maps each code to a translated message, the API returns it as is. */
export type FieldError = "required" | "url" | "digits" | "year" | "temperature" | "date" | "pastDate" | "futureDate" | "wilaya" | "dimensions";

/** date: today or later (reply, shutdown); since: from 1950 up to today (when a problem started). */
type Rule = "url" | "digits" | "year" | "temperature" | "date" | "since" | "wilaya" | "dimensions";

/** The checked fields, by name. Every one is optional except those in QUOTE_REQUIRED. */
export const QUOTE_RULES: Readonly<Record<string, Rule>> = {
  website: "url",
  nif: "digits",
  wilaya: "wilaya",
  year: "year",
  temperature: "temperature",
  maxTemperature: "temperature",
  dimensions: "dimensions",
  replyDate: "date",
  shutdownDate: "date",
  since: "since",
};
/** The field a sent name stands for: an equipment card's answers are sent as equipment[i][field]. */
export const fieldKey = (name: string) => /\[(\w+)\]$/.exec(name)?.[1] ?? name;

/** Structured fields that must be filled (place, manufacturer and model are optional free text). */
export const QUOTE_REQUIRED = ["wilaya", "city"] as const;

const URL_RE = /^(https?:\/\/)?([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(:\d{1,5})?([/?#]\S*)?$/i;
const INT_RE = /^\d+$/;
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Length × width × height, then one unit: "1200 × 800 × 600 mm", "120x80x60 cm", "12*8*6 dm", "4,5 x 2 x 3 m".
    The sign between the numbers may be ×, x, X or *; a number may have a decimal point or comma. */
const SIZE = String.raw`\d+(?:[.,]\d+)?`;
const DIM_RE = new RegExp(String.raw`^${SIZE}\s*[x×*]\s*${SIZE}\s*[x×*]\s*${SIZE}\s*(mm|cm|dm|m)$`, "i");
/** A date as YYYY-MM-DD in local time (not toISOString(): that is UTC, a day early in Algeria before 1 am). */
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Checks one non-empty answer against its field's rule; "" when it is fine or the field has no rule.
    `name` may be a card's sent name (equipment[1][year]). */
export function checkQuoteField(name: string, value: string, today: Date, wilayaCodes: readonly string[]): FieldError | "" {
  const v = value.trim();
  if (!v) return "";
  switch (QUOTE_RULES[fieldKey(name)]) {
    case "url": return URL_RE.test(v) ? "" : "url";
    case "digits": return INT_RE.test(v) ? "" : "digits";
    case "wilaya": return wilayaCodes.includes(v) ? "" : "wilaya";
    case "year": return /^\d{4}$/.test(v) && +v >= YEAR_MIN && +v <= today.getFullYear() ? "" : "year";
    case "temperature": return INT_RE.test(v) && +v >= TEMP_MIN && +v <= TEMP_MAX ? "" : "temperature";
    case "dimensions": return DIM_RE.test(v) ? "" : "dimensions";
    case "date":
    case "since": {
      const m = ISO_RE.exec(v);
      if (!m) return "date";
      const d = new Date(+m[1], +m[2] - 1, +m[3]);
      if (isoDay(d) !== v) return "date";   // 2026-02-30 and the like
      if (QUOTE_RULES[fieldKey(name)] === "since") return v > isoDay(today) ? "futureDate" : +m[1] < YEAR_MIN ? "date" : "";
      return v < isoDay(today) ? "pastDate" : "";
    }
    default: return "";
  }
}

/** Server check of a whole submission's raw values: the errors by sent name, empty when all is well.
    Every equipment card's answers are checked too (equipment[i][year]...). Only the structured fields
    are checked here; the other required answers keep their own checks. */
export function checkQuoteFields(fields: Readonly<Record<string, string | undefined>>, today: Date, wilayaCodes: readonly string[]): Record<string, FieldError> {
  const errors: Record<string, FieldError> = {};
  for (const name of QUOTE_REQUIRED) if (!fields[name]?.trim()) errors[name] = "required";
  const names = new Set([...Object.keys(QUOTE_RULES), ...Object.keys(fields).filter(n => fieldKey(n) !== n && QUOTE_RULES[fieldKey(n)])]);
  for (const name of names) {
    if (errors[name]) continue;
    const err = checkQuoteField(name, fields[name] ?? "", today, wilayaCodes);
    if (err) errors[name] = err;
  }
  return errors;
}
