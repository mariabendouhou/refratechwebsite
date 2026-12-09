/* ==========================================================================
   Get a Quote page: the client needs questionnaire (REFRATECH "Questionnaire
   d'expression du besoin client"), as data. The page renders it, ContactForm
   validates it and turns it into the e-mail. Text is English (the translator
   key); FR and AR are in i18n/dictionaries/forms.json. The checks on the
   structured answers (website, NIF, wilaya, year, temperatures, dates) are in
   quote-rules.ts, shared with the forms API.
   ========================================================================== */

export type Option = [value: string, label: string];
type Base = { name: string; label: string; req?: boolean; hint?: string; wide?: boolean };
export type Question =
  /** date: a calendar, sent as YYYY-MM-DD. num: a number box's limits and the unit shown at its end.
      numeric: a text box for digits (numeric keyboard, left to right), e.g. the NIF; ltr: typed left to right on /ar too;
      past: a date picker for days up to today (not from tomorrow on). */
  | (Base & { kind: "text"; type?: "text" | "email" | "tel" | "url" | "date" | "number"; auto?: string;
      num?: { min: number; max?: number; unit?: string }; numeric?: boolean; ltr?: boolean; past?: boolean })
  /** The 69 wilayas: sends the code ("31"), shows "31 - Oran" (Arabic names on /ar). */
  | (Base & { kind: "wilaya" })
  | (Base & { kind: "area" })
  /** date: choosing one of the options `when` opens a required date picker (dates after today), sent as `name`;
      group: choosing the option `when` shows more questions under the choices. */
  | (Base & { kind: "one"; options: Option[]; date?: { when: string[]; name: string; label: string }; group?: { when: string; questions: Question[] } })
  | (Base & { kind: "many"; options: Option[] })
  /** min: the fewest files the slot takes, with the hint shown in the slot and the error when there are fewer. */
  | (Base & { kind: "files"; accept: string; formats: string; min?: { count: number; hint: string; error: string } })
  /** Not a question: a small title over the questions after it, inside a part (hint: a line under it);
      section: a subsection title instead, in red over a hairline (e.g. the request inside an equipment card). */
  | (Base & { kind: "title"; section?: boolean })
  /** A subsection with its own title, shown only while the answer to `on` (in the same card) is one of SHOW[show]. */
  | (Base & { kind: "sub"; show: keyof typeof SHOW; on: string; questions: Question[] });
/** subtitle: a smaller title under the part's own;
    cards: a list of the same questions, one card per piece of equipment (see Cards). */
export type Part = {
  id: string; title: string; subtitle?: string; intro?: string; questions: Question[];
  cards?: Cards;
};
/** A repeated card (one per piece of equipment): the page renders `max` of them, the first shown, the others
    opened by "Add equipment". Each answer is sent as `${name}[i][field]` (i from 0), e.g. equipment[1][year].
    Every card asks its own request (purpose, need, status, dates, problem). The upload slots are required in the
    first card only; in the others they are optional, so the 10-file limit still fits several cards. */
export type Cards = { name: string; title: string; max: number; add: string; remove: string; questions: Question[] };

/** The most pieces of equipment one request can list. */
export const MAX_EQUIPMENT = 5;

/** Which "Main purpose" answers show the problem subsection: all but the supply of materials. */
export const SHOW = { problem: ["inspection", "installation", "rehabilitation", "maintenance", "study", "other"] };

export const MAX_FILES = 10;
export const MAX_MB = 20;
/** Videos may be larger. */
export const MAX_VIDEO_MB = 200;
export const VIDEO_EXT = [".mp4", ".mov"];

export const PARTS: Part[] = [
  {
    id: "ct-company", title: "Your company", questions: [
      { kind: "one", name: "language", label: "Preferred language", wide: true, options: [["fr", "French"], ["ar", "Arabic"], ["en", "English"]] },
      { kind: "text", name: "company", label: "Company name", req: true, auto: "organization" },
      { kind: "text", name: "hqAddress", label: "Head office address", req: true },
      { kind: "text", name: "siteAddress", label: "Plant address, if different", wide: true },
      { kind: "text", name: "contactName", label: "Contact full name", req: true, auto: "name" },
      { kind: "text", name: "position", label: "Position", req: true, auto: "organization-title" },
      { kind: "text", name: "email", label: "Work e-mail", req: true, type: "email", auto: "email" },
      { kind: "text", name: "mobile", label: "Mobile / direct line", req: true, type: "tel", auto: "tel" },
      { kind: "text", name: "landline", label: "Landline", type: "tel" },
      { kind: "text", name: "website", label: "Website", type: "url", auto: "url" },
      { kind: "text", name: "nif", label: "NIF (tax identification number)", numeric: true, wide: true, hint: "Digits only." },
      { kind: "wilaya", name: "wilaya", label: "Wilaya", req: true },
      { kind: "text", name: "city", label: "City", req: true, auto: "address-level2" },
      { kind: "text", name: "place", label: "Site location or plant address", wide: true },
      { kind: "one", name: "profile", label: "Organisation profile", req: true, wide: true, options: [
        ["operator", "Industrial operator / plant"], ["epc", "EPC company / contractor"], ["engineering", "Engineering firm"],
        ["distributor", "Distributor / intermediary"], ["supplier", "Supplier"], ["other", "Other"],
      ] },
      { kind: "text", name: "activity", label: "Main business activity", req: true },
      { kind: "text", name: "products", label: "Main products or services" },
      { kind: "text", name: "capacity", label: "Nominal production capacity", hint: "Product, quantity and unit: tonnes/day, tonnes/year, MW, etc." },
      { kind: "text", name: "production", label: "Current average production, if known" },
      { kind: "text", name: "lines", label: "Number of production lines or units concerned", wide: true },
    ],
  },
  {
    id: "ct-install", title: "Installation & equipment", subtitle: "Technical information", questions: [
      { kind: "text", name: "plant", label: "Plant name and unit / workshop concerned", wide: true },
    ],
    cards: { name: "equipment", title: "Equipment", max: MAX_EQUIPMENT, add: "Add equipment", remove: "Remove this equipment", questions: [
      { kind: "one", name: "equipType", label: "Equipment type", wide: true, options: [
        ["kiln", "Kiln"], ["boiler", "Boiler"], ["reactor", "Reactor"], ["duct", "Duct"], ["stack", "Stack"], ["other", "Other"],
      ] },
      { kind: "text", name: "tag", label: "Equipment name / tag" },
      { kind: "text", name: "manufacturer", label: "Manufacturer" },
      { kind: "text", name: "model", label: "Model" },
      { kind: "text", name: "year", label: "Year of commissioning", type: "number", num: { min: 1950 }, wide: true, hint: "4 digits, e.g. 2015." },
      { kind: "many", name: "lining", label: "Current refractory lining", wide: true, options: [
        ["castable", "Castable"], ["brick", "Brick"], ["fibre", "Fibre"], ["other", "Other"],
      ] },
      { kind: "text", name: "temperature", label: "Production temperature", type: "number", num: { min: 0, max: 2000, unit: "°C" }, hint: "Whole degrees, from 0 to 2000." },
      { kind: "text", name: "maxTemperature", label: "Maximum temperature", type: "number", num: { min: 0, max: 2000, unit: "°C" }, hint: "Whole degrees, from 0 to 2000." },
      { kind: "title", name: "capacity-title", label: "Capacity" },
      { kind: "one", name: "shape", label: "Shape", wide: true, options: [
        ["cylindrical", "Cylindrical"], ["rectangular", "Rectangular"], ["square", "Square"], ["conical", "Conical"], ["other", "Other"],
      ] },
      { kind: "text", name: "dimensions", label: "Dimensions", wide: true, ltr: true, hint: "Length × width × height, then the unit (mm, cm, dm or m), e.g. 1200 × 800 × 600 mm." },
      { kind: "title", name: "structure-title", label: "Structure" },
      { kind: "many", name: "steel", label: "Steel type", wide: true, options: [
        ["carbon", "Carbon steel"], ["stainless", "Stainless steel"], ["heat", "Heat-resistant steel"], ["alloy", "Low-alloy steel"],
        ["other", "Other"], ["unknown", "Unknown"],
      ] },
      { kind: "many", name: "zone", label: "Part of the equipment concerned", wide: true, options: [
        ["wall", "Wall"], ["roof", "Roof"], ["hearth", "Hearth"], ["burner", "Burner"], ["duct", "Duct"], ["other", "Other"],
      ] },
      { kind: "one", name: "fuel", label: "Fuel or process used", wide: true, options: [
        ["gas", "Natural gas"], ["oil", "Fuel oil"], ["diesel", "Diesel"], ["electric", "Electricity"], ["other", "Other"],
      ] },
      { kind: "many", name: "conditions", label: "Known service conditions", wide: true, options: [
        ["abrasion", "Abrasion / erosion"], ["corrosion", "Corrosion / chemical attack"], ["thermal", "Thermal shock"],
        ["mechanical", "Vibration / mechanical stress"], ["dust", "Dust / fouling"], ["other", "Other"], ["unknown", "Not known"],
      ] },
      { kind: "title", name: "request-title", label: "Your request", section: true },
      { kind: "one", name: "purpose", label: "Main purpose of your request", req: true, wide: true, options: [
        ["inspection", "Refractory inspection / diagnosis"], ["supply", "Supply of refractory materials"], ["installation", "Installation / repair"],
        ["rehabilitation", "Rehabilitation or redesign"], ["maintenance", "Maintenance / urgent intervention"], ["study", "Technical study or expertise"],
        ["other", "Other"],
      ] },
      { kind: "area", name: "need", label: "Briefly describe your need or project", req: true, wide: true, hint: "Explain what you want to solve or improve." },
      { kind: "one", name: "situation", label: "Request status", req: true, wide: true, options: [
        ["breakdown", "Ongoing breakdown or problem"], ["planned", "Planned project"], ["tender", "Consultation / call for tenders"],
        ["info", "Information request"], ["other", "Other"],
      ] },
      { kind: "text", name: "replyDate", label: "Wanted date for the reply or intervention", type: "date" },
      { kind: "text", name: "shutdownDate", label: "Planned shutdown or equipment availability date", type: "date" },
      { kind: "sub", name: "problem", label: "Problem description & intervention priority", show: "problem", on: "purpose", questions: [
        { kind: "many", name: "symptoms", label: "Symptoms observed", req: true, wide: true, options: [
          ["cracks", "Cracks / detachment"], ["falling", "Falling or lost bricks / castable"], ["wear", "Wear / erosion"],
          ["hotspot", "External overheating / hot spot"], ["leak", "Heat or gas leak"], ["deformation", "Deformation / mechanical damage"],
          ["lifetime", "Service life too short"], ["energy", "High energy consumption"], ["stops", "Frequent shutdowns"], ["other", "Other"],
        ] },
        { kind: "text", name: "since", label: "Since when has the problem existed?", req: true, wide: true, type: "date", past: true },
        { kind: "one", name: "trend", label: "How is the problem evolving?", wide: true, options: [
          ["stable", "Stable"], ["worse", "Getting worse"], ["intermittent", "Intermittent"], ["unknown", "Unknown"],
        ] },
        { kind: "one", name: "state", label: "Current equipment state", req: true, wide: true, options: [
          ["running", "Running"], ["stopped", "Stopped"], ["degraded", "Running in degraded mode"], ["na", "Not applicable"],
        ] },
        { kind: "one", name: "priority", label: "Priority level", req: true, wide: true, options: [
          ["urgent", "Urgent: risk of shutdown or equipment already stopped"], ["high", "High: intervention to plan quickly"],
          ["normal", "Normal: study or improvement to prepare"],
        ] },
        { kind: "area", name: "history", label: "Repairs or inspections already carried out, and their results", wide: true },
      ] },
      { kind: "title", name: "files-title", label: "Photos & documents", section: true, hint: "Photos can show the whole equipment, the damaged area and, if possible, the equipment tag." },
      { kind: "files", name: "photos", label: "Equipment photos", req: true, min: { count: 4, hint: "At least 4 photos", error: "Please attach at least 4 photos." }, accept: ".jpg,.jpeg,.png", formats: "JPG, PNG" },
      { kind: "files", name: "plans", label: "Plans / drawings", req: true, min: { count: 1, hint: "At least 1 file", error: "Please attach at least one file." }, accept: ".pdf", formats: "PDF" },
      { kind: "files", name: "specs", label: "Specifications", req: true, accept: ".pdf,.docx,.xlsx", formats: "PDF, DOCX, XLSX" },
      { kind: "files", name: "datasheet", label: "Refractory materials data sheet", req: true, accept: ".pdf,.docx,.xlsx", formats: "PDF, DOCX, XLSX" },
    ] },
  },
  {
    id: "ct-result", title: "Expected result", questions: [
      { kind: "many", name: "results", label: "What results are you looking for?", wide: true, options: [
        ["fix", "Fix the problem"], ["life", "Extend the lining's service life"], ["energy", "Reduce heat losses / gas consumption"], ["co2", "Lower CO2 emissions"],
        ["downtime", "Reduce unplanned shutdowns"], ["safety", "Improve safety and reliability"], ["redesign", "Review the design or materials"],
        ["diagnosis", "Get a diagnosis and recommendations"], ["other", "Other"],
      ] },
      { kind: "area", name: "resultDetails", label: "Details on the expected result", wide: true },
      { kind: "one", name: "meeting", label: "Would you like a technical meeting or a site visit?", wide: true, options: [
        ["site", "Site visit"], ["company", "Visit our company"],
      ], date: { when: ["site", "company"], name: "meetingDate", label: "Date of the visit" } },
      { kind: "one", name: "visitContact", label: "Person organising the visit", wide: true, options: [
        ["same", "The contact above"], ["different", "Another person"],
      ], group: { when: "different", questions: [
        { kind: "text", name: "visitName", label: "Contact full name", req: true },
        { kind: "text", name: "visitPosition", label: "Position", req: true },
        { kind: "text", name: "visitEmail", label: "Work e-mail", req: true, type: "email" },
        { kind: "text", name: "visitMobile", label: "Mobile / direct line", req: true, type: "tel" },
        { kind: "text", name: "visitLandline", label: "Landline", type: "tel" },
      ] } },
    ],
  },
  {
    id: "ct-files", title: "Other documents",
    intro: "Files about the whole request rather than one piece of equipment. Each equipment's photos and documents go in its card in part 02.",
    questions: [
      { kind: "files", name: "other", label: "Other files (reports, repair history, audio, video)", accept: ".pdf,.docx,.xlsx,.mp3,.m4a,.wav,.mp4,.mov", formats: "PDF, DOCX, XLSX, MP3, M4A, WAV, MP4, MOV" },
      { kind: "area", name: "filesNote", label: "Comment on the attachments: place photographed, date, equipment tag", wide: true },
    ],
  },
];
