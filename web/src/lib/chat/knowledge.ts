import "server-only";
import type { Locale } from "@/i18n/config";
import { getTranslator } from "@/i18n/translate";
import { pageHref } from "@/i18n/server";
import { CHAT_INTENTS, CHAT_SERVICES, LINK_LABELS } from "@/content/chat";
import { EMAILS, FOOTER, PHONES } from "@/content/site";
import projectsData from "@/content/data/projects.json";
import solutionsData from "@/content/data/solutions.json";
import type { ChatKb, KbClient } from "./match";

/* ==========================================================================
   The chat assistant's knowledge base for one language, built at build time
   from the site's own content (published as /chat-kb/{locale}.json, loaded
   when the visitor first opens the assistant): the answers of content/chat.ts,
   the services (solutions.json), the clients (projects.json) and the contact
   details (content/site.ts).
   ========================================================================== */

type Project = { name: string; year?: string };
type Sector = { title: string; projects: Project[] };
type SolutionData = { name: string } & Record<Locale, { lead: string }>;

export function buildChatKb(locale: Locale): ChatKb {
  const t = getTranslator(locale, ["pages", "data"]);
  const sectors = projectsData.sectors as unknown as Sector[];
  const count = sectors.reduce((n, s) => n + s.projects.length, 0);
  const rounded = Math.floor(count / 10) * 10;

  /* One entry per client, with its sectors and years (newest first). */
  const byName = new Map<string, KbClient>();
  for (const s of sectors) {
    for (const p of s.projects) {
      const c = byName.get(p.name) ?? { name: p.name, sectors: [], years: [] };
      const sector = t(s.title);
      if (!c.sectors.includes(sector)) c.sectors.push(sector);
      if (p.year && !c.years.includes(p.year)) c.years.push(p.year);
      byName.set(p.name, c);
    }
  }
  const clients = [...byName.values()].map(c => ({ ...c, years: c.years.sort().reverse() }));

  const solutions = solutionsData as unknown as SolutionData[];
  return {
    intents: CHAT_INTENTS.map(i => ({
      id: i.id, kw: i.kw, action: i.action, boost: i.boost,
      answer: i.answer[locale].replace("{count}", String(rounded)),
      links: (i.links ?? []).map(l => ({ label: LINK_LABELS[l.label][locale], href: pageHref(locale, l.page, l.hash) })),
    })),
    services: CHAT_SERVICES.map(s => ({
      name: s.name[locale],
      text: solutions.find(x => x.name === s.solution)?.[locale].lead ?? "",
      link: { label: LINK_LABELS.products[locale], href: pageHref(locale, "products-services", s.hash) },
      kw: s.kw,
    })),
    clients,
    projectsLink: { label: LINK_LABELS.projects[locale], href: pageHref(locale, "projects") },
    contact: {
      /* the same number is listed twice on the site (national / international) */
      phones: PHONES.filter((p, i) => PHONES.findIndex(q => q.tel === p.tel) === i).map(p => ({ display: p.display, tel: p.tel })),
      emails: EMAILS,
      addresses: FOOTER.address.map(a => t(a)),
    },
  };
}
