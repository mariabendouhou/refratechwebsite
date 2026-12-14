/* ==========================================================================
   Chat assistant, phase 1: finds the answer to a typed question in the
   knowledge base, in the browser. No AI and nothing sent anywhere.
   Order: contact details typed → privacy reply; a client named → references;
   else the intent or service whose keywords weigh most (see content/chat.ts
   for how keywords match). No match → "not found" with the menu.
   Kept free of "@/" imports so that `node --test` can load it.
   ========================================================================== */

export type ChatLink = { label: string; href: string };
export type KbIntent = { id: string; kw: string[]; answer: string; links: ChatLink[]; action?: "menu" | "services" | "quote" | "contact"; boost?: number };
export type KbService = { name: string; text: string; link: ChatLink; kw: string[] };
export type KbClient = { name: string; sectors: string[]; years: string[] };
export type ChatKb = {
  intents: KbIntent[];
  services: KbService[];
  clients: KbClient[];
  projectsLink: ChatLink;
  contact: { phones: { display: string; tel: string }[]; emails: string[]; addresses: string[] };
};

export type ChatMatch =
  | { kind: "personal" }
  | { kind: "intent"; intent: KbIntent }
  | { kind: "service"; index: number }
  | { kind: "clients"; clients: KbClient[] }
  | { kind: "none" };

const ARABIC = /[\u0600-\u06ff]/;

/** Lower case, no accents or Arabic vowel marks, one Arabic spelling per letter, words split by single spaces. */
export function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")                       // Latin accents
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")           // Arabic vowel marks, tatweel
    .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")       // alef forms → ا
    .replace(/\u0629/g, "\u0647").replace(/\u0649/g, "\u064a") // ة → ه, ى → ي
    .replace(/\u0624/g, "\u0648").replace(/\u0626/g, "\u064a") // ؤ → و, ئ → ي
    .replace(/\u0153/g, "oe").replace(/[\u2019']/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** An e-mail address or a phone number (8 digits or more). */
export function hasContactDetails(text: string): boolean {
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(text)) return true;
  return (text.match(/(?:\+?\d[\s.\-/]?){8,}/) ?? []).length > 0;
}

/** Weight of one keyword in an already-normalized text padded with spaces (0 = no match). */
function weigh(padded: string, keyword: string): number {
  const exact = keyword.startsWith("!");
  const kw = normalize(exact ? keyword.slice(1) : keyword);
  if (!kw) return 0;
  const hit = ARABIC.test(kw) ? padded.includes(kw)
    : exact ? padded.includes(` ${kw} `)
    : padded.includes(` ${kw}`);
  return hit ? kw.length + 2 * (kw.split(" ").length - 1) : 0;
}

const score = (padded: string, kws: string[], boost = 1) => kws.reduce((s, k) => s + weigh(padded, k), 0) * boost;

/** Words of client names too common to identify a client. */
const STOP = new Set(("sarl eurl spa societe maintenance algerie algerian algerienne algeria refinery ciment ciments cement cimenterie steel water metal metals " +
  "engineering international global industrielle industries industrie industrial group groupe company plant unit unite complexe the des and les est ouest " +
  "development developpement services four fours machines mondial fabrications briqueterie ceram home appliance incinerator laminoir lamino " +
  "algerien algiers arab eco cable atom lil ain beni sour salem mohamed halima ouahid accumulateurs gypse revet").split(" "));

/** The words that identify each client (3 letters or more, not a common word). */
export function clientWords(name: string): string[] {
  return normalize(name).split(" ").filter(w => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w));
}

export function findClients(clients: KbClient[], text: string): KbClient[] {
  const words = new Set(normalize(text).split(" ").filter(w => w.length >= 3));
  return clients.filter(c => clientWords(c.name).some(w => words.has(w)));
}

export function matchQuestion(kb: ChatKb, text: string): ChatMatch {
  if (hasContactDetails(text)) return { kind: "personal" };
  const padded = ` ${normalize(text)} `;
  if (padded.trim().length === 0) return { kind: "none" };

  let best: ChatMatch = { kind: "none" };
  let top = 0;
  for (const intent of kb.intents) {
    const s = score(padded, intent.kw, intent.boost);
    if (s > top) { top = s; best = { kind: "intent", intent }; }
  }
  for (const [index, svc] of kb.services.entries()) {
    const s = score(padded, svc.kw);
    if (s > top) { top = s; best = { kind: "service", index }; }
  }

  /* A named client answers "have you worked for…?", unless the question is about a price, a delay or a problem. */
  const clients = findClients(kb.clients, text);
  const strong = best.kind === "intent" && ["price", "delay", "urgent", "contact", "careers"].includes(best.intent.id);
  if (clients.length && !strong) return { kind: "clients", clients };
  return best;
}
