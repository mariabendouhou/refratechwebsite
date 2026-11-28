/* Re-imports the data + translation dictionaries of the original static site
   (../assets/js/**) into typed JSON used by the Next.js app.
   Usage: node scripts/import-legacy-data.mjs   (run from web/)
   The original files assign globals (window.X = …); they are evaluated in a sandbox. */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const legacy = p => resolve(here, "../../assets/js", p);
const out = p => resolve(here, "../src", p);

const load = files => {
  const window = {};
  const ctx = vm.createContext({ window });
  for (const f of files) vm.runInContext(readFileSync(legacy(f), "utf8"), ctx, { filename: f });
  return window;
};
const write = (p, v) => { writeFileSync(out(p), JSON.stringify(v, null, 1) + "\n"); console.log("wrote", p); };

const data = load(["data/projects.js", "data/partners.js", "data/solutions.js", "data/events.js", "data/wilayas.js"]);
write("content/data/projects.json", { sectors: data.PROJECTS, catalogue: data.PROJECT_CATALOGUE });
write("content/data/partners.json", { partners: data.PARTNERS, sectors: data.PARTNER_SECTORS, ui: data.PARTNER_UI });
write("content/data/solutions.json", data.SOLUTIONS);
write("content/data/events.json", data.EVENTS);
writeFileSync(out("content/data/wilayas.json"), JSON.stringify(data.WILAYAS) + "\n");
console.log("wrote content/data/wilayas.json");

/* Dictionaries: page texts, project/event data, CV/contact forms */
for (const [name, file] of [["pages", "i18n/translations.js"], ["data", "i18n/translations-data.js"], ["forms", "i18n/translations-cv.js"]]) {
  write(`i18n/dictionaries/${name}.json`, load([file]).I18N_DICT);
}
