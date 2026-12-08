/* ==========================================================================
   Get a Quote page: the client needs questionnaire (REFRATECH "Questionnaire
   d'expression du besoin client"), as data. The page renders it, ContactForm
   validates it and turns it into the e-mail. Text is English (the translator
   key); FR and AR are in i18n/dictionaries/forms.json.
   ========================================================================== */

export type Option = [value: string, label: string];
type Base = { name: string; label: string; req?: boolean; hint?: string; wide?: boolean };
export type Question =
  | (Base & { kind: "text"; type?: "text" | "email" | "tel" | "url" | "date" | "number"; auto?: string })
  | (Base & { kind: "area" })
  | (Base & { kind: "one"; options: Option[] })
  | (Base & { kind: "many"; options: Option[] })
  | (Base & { kind: "files"; accept: string; formats: string });
/** "install" / "problem": the part only opens for the purposes listed in SHOW. */
export type Part = { id: string; title: string; show?: keyof typeof SHOW; intro?: string; questions: Question[] };

const TECH = ["inspection", "installation", "rehabilitation", "maintenance", "study"];
/** Which "Main purpose" answers open the technical parts (supply needs the equipment, not the problem). */
export const SHOW = { install: [...TECH, "supply"], problem: TECH };

export const MAX_FILES = 10;
export const MAX_MB = 20;
/** Videos may be larger. */
export const MAX_VIDEO_MB = 200;
export const VIDEO_EXT = [".mp4", ".mov"];

export const PARTS: Part[] = [
  {
    id: "ct-company", title: "Your company", questions: [
      { kind: "text", name: "company", label: "Company name", req: true, auto: "organization" },
      { kind: "text", name: "hqAddress", label: "Head office address", req: true },
      { kind: "text", name: "siteAddress", label: "Plant address, if different", wide: true },
      { kind: "one", name: "profile", label: "Organisation profile", req: true, wide: true, options: [
        ["operator", "Industrial operator / plant"], ["epc", "EPC company / contractor"], ["engineering", "Engineering firm"],
        ["distributor", "Distributor / intermediary"], ["supplier", "Supplier"], ["other", "Other"],
      ] },
      { kind: "text", name: "activity", label: "Main business activity", req: true },
      { kind: "text", name: "products", label: "Main products or services" },
      { kind: "text", name: "capacity", label: "Nominal production capacity", hint: "Product, quantity and unit: tonnes/day, tonnes/year, MW, etc." },
      { kind: "text", name: "production", label: "Current average production, if known" },
      { kind: "text", name: "lines", label: "Number of production lines or units concerned", wide: true },
      { kind: "text", name: "contactName", label: "Contact full name", req: true, auto: "name" },
      { kind: "text", name: "position", label: "Position", req: true, auto: "organization-title" },
      { kind: "text", name: "email", label: "Work e-mail", req: true, type: "email", auto: "email" },
      { kind: "text", name: "mobile", label: "Mobile / direct line", req: true, type: "tel", auto: "tel" },
      { kind: "text", name: "landline", label: "Landline", type: "tel" },
      { kind: "text", name: "website", label: "Website or NIF" },
      { kind: "text", name: "location", label: "Wilaya, city and site location", req: true, wide: true },
      { kind: "one", name: "language", label: "Preferred language", wide: true, options: [["fr", "French"], ["ar", "Arabic"], ["en", "English"]] },
    ],
  },
  {
    id: "ct-request", title: "Your request", questions: [
      { kind: "one", name: "purpose", label: "Main purpose of your request", req: true, wide: true, options: [
        ["inspection", "Refractory inspection / diagnosis"], ["supply", "Supply of refractory materials"], ["installation", "Installation / repair"],
        ["rehabilitation", "Rehabilitation or redesign"], ["maintenance", "Maintenance / urgent intervention"], ["study", "Technical study or expertise"],
        ["training", "Training"], ["other", "Other"],
      ] },
      { kind: "area", name: "need", label: "Briefly describe your need or project", req: true, wide: true, hint: "Explain what you want to solve or improve." },
      { kind: "one", name: "situation", label: "Request status", req: true, wide: true, options: [
        ["breakdown", "Ongoing breakdown or problem"], ["planned", "Planned project"], ["tender", "Consultation / call for tenders"],
        ["info", "Information request"], ["other", "Other"],
      ] },
      { kind: "text", name: "replyDate", label: "Wanted date for the reply or intervention", type: "date" },
      { kind: "text", name: "shutdownDate", label: "Planned shutdown or equipment availability date", type: "date" },
    ],
  },
  {
    id: "ct-install", title: "Installation & equipment", show: "install", questions: [
      { kind: "text", name: "plant", label: "Plant name and unit / workshop concerned", req: true, wide: true },
      { kind: "text", name: "units", label: "Number of pieces of equipment concerned", req: true, type: "number" },
      { kind: "text", name: "tag", label: "Equipment name / tag", req: true },
      { kind: "text", name: "equipType", label: "Equipment type and function (kiln, boiler, reactor, duct, stack, other)", req: true, wide: true },
      { kind: "area", name: "moreEquip", label: "Other equipment: type, tag and problem for each", wide: true },
      { kind: "text", name: "maker", label: "Manufacturer, model and year of commissioning", wide: true },
      { kind: "text", name: "lining", label: "Current refractory lining (castable, brick, fibre, other)", wide: true },
      { kind: "text", name: "temperature", label: "Normal and maximum operating temperature", hint: "Give the value and unit if known, e.g. °C." },
      { kind: "text", name: "size", label: "Equipment capacity, dimensions or volume" },
      { kind: "text", name: "zone", label: "Part of the equipment concerned (wall, roof, hearth, burner, duct, other)", wide: true },
      { kind: "text", name: "fuel", label: "Fuel or process used", wide: true },
      { kind: "many", name: "conditions", label: "Known service conditions", wide: true, options: [
        ["abrasion", "Abrasion / erosion"], ["corrosion", "Corrosion / chemical attack"], ["thermal", "Thermal shock"],
        ["mechanical", "Vibration / mechanical stress"], ["dust", "Dust / fouling"], ["other", "Other"], ["unknown", "Not known"],
      ] },
    ],
  },
  {
    id: "ct-problem", title: "Problem & priority", show: "problem", questions: [
      { kind: "many", name: "symptoms", label: "Symptoms observed", req: true, wide: true, options: [
        ["cracks", "Cracks / detachment"], ["falling", "Falling or lost bricks / castable"], ["wear", "Wear / erosion"],
        ["hotspot", "External overheating / hot spot"], ["leak", "Heat or gas leak"], ["deformation", "Deformation / mechanical damage"],
        ["lifetime", "Service life too short"], ["energy", "High energy consumption"], ["stops", "Frequent shutdowns"], ["other", "Other"],
      ] },
      { kind: "text", name: "since", label: "Since when has the problem existed?", req: true, wide: true },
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
    ],
  },
  {
    id: "ct-result", title: "Expected result", questions: [
      { kind: "many", name: "results", label: "What results are you looking for?", wide: true, options: [
        ["fix", "Fix the problem"], ["life", "Extend the lining's service life"], ["energy", "Reduce heat losses / gas consumption"],
        ["downtime", "Reduce unplanned shutdowns"], ["safety", "Improve safety and reliability"], ["redesign", "Review the design or materials"],
        ["diagnosis", "Get a diagnosis and recommendations"], ["other", "Other"],
      ] },
      { kind: "area", name: "resultDetails", label: "Details on the expected result", wide: true },
      { kind: "one", name: "meeting", label: "Would you like a technical meeting or a site visit?", wide: true, options: [
        ["meeting", "Yes, a technical meeting"], ["visit", "Yes, a site visit"], ["both", "Yes, both"], ["no", "Not for now"],
      ] },
      { kind: "text", name: "visitContact", label: "Contact for the visit, if different", wide: true },
    ],
  },
  {
    id: "ct-files", title: "Photos & documents",
    intro: "Attach anything useful for the analysis. Photos can show the whole equipment, the damaged area and, if possible, the equipment tag.",
    questions: [
      { kind: "files", name: "photos", label: "Equipment photos", req: true, accept: ".jpg,.jpeg,.png", formats: "JPG, PNG" },
      { kind: "files", name: "plans", label: "Plans / drawings", req: true, accept: ".pdf", formats: "PDF" },
      { kind: "files", name: "specs", label: "Specifications / data sheet", req: true, accept: ".pdf,.docx,.xlsx", formats: "PDF, DOCX, XLSX" },
      { kind: "files", name: "other", label: "Other files (reports, repair history, audio, video)", accept: ".pdf,.docx,.xlsx,.mp3,.m4a,.wav,.mp4,.mov", formats: "PDF, DOCX, XLSX, MP3, M4A, WAV, MP4, MOV" },
      { kind: "area", name: "filesNote", label: "Comment on the attachments: place photographed, date, equipment tag", wide: true },
    ],
  },
];
