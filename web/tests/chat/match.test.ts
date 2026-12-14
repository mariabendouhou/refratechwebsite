// node --test tests/chat/match.test.ts — the chat assistant's answers to typed questions (phase 1, no AI)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CHAT_INTENTS, CHAT_SERVICES } from "../../src/content/chat.ts";
import { hasContactDetails, matchQuestion, normalize, type ChatKb, type KbClient } from "../../src/lib/chat/match.ts";

const projects = JSON.parse(readFileSync(new URL("../../src/content/data/projects.json", import.meta.url), "utf8")) as { sectors: { title: string; projects: { name: string }[] }[] };
const clients: KbClient[] = [...new Set(projects.sectors.flatMap(s => s.projects.map(p => p.name)))].map(name => ({ name, sectors: [], years: [] }));

const kb: ChatKb = {
  intents: CHAT_INTENTS.map(i => ({ id: i.id, kw: i.kw, answer: i.answer.fr, links: [], action: i.action, boost: i.boost })),
  services: CHAT_SERVICES.map(s => ({ name: s.name.en, text: "", link: { label: "", href: "" }, kw: s.kw })),
  clients,
  projectsLink: { label: "", href: "" },
  contact: { phones: [], emails: [], addresses: [] },
};

/** What the assistant answers: an intent id, "service:<English name>", "clients", "personal" or "none". */
const answer = (q: string) => {
  const m = matchQuestion(kb, q);
  return m.kind === "intent" ? m.intent.id : m.kind === "service" ? `service:${kb.services[m.index].name}` : m.kind;
};

test("normalize: accents, case, punctuation and Arabic spellings", () => {
  assert.equal(normalize("Où êtes-vous situés ?"), "ou etes vous situes");
  assert.equal(normalize("L'Œuvre"), "l oeuvre");
  assert.equal(normalize("أَهْلاً"), "اهلا");
  assert.equal(normalize("الشَّركة"), "الشركه");
});

test("contact details are never answered as a question", () => {
  assert.ok(hasContactDetails("Je suis Karim, rappelez-moi au 0550 12 34 56 pour mon four"));
  assert.ok(hasContactDetails("mon mail: karim@example.com"));
  assert.ok(!hasContactDetails("ISO 9001 et 14001"));
  assert.ok(!hasContactDetails("projets en 2024 et 2025"));
  assert.equal(answer("Je suis Karim, rappelez-moi au 0550 12 34 56 pour mon four"), "personal");
});

test("French questions", () => {
  assert.equal(answer("Bonjour"), "greeting");
  assert.equal(answer("Comment vous contacter ?"), "contact");
  assert.equal(answer("Quel est votre numéro de téléphone ?"), "contact");
  assert.equal(answer("Où se trouve votre siège ?"), "location");
  assert.equal(answer("Quel est le prix de la prestation ?"), "price");
  assert.equal(answer("Combien coûte l'installation de briques ?"), "price");
  assert.equal(answer("J'ai un point chaud sur mon four, que faire ?"), "urgent");
  assert.equal(answer("Êtes-vous certifiés ISO ?"), "certifications");
  assert.equal(answer("Dans quels secteurs intervenez-vous ?"), "sectors");
  assert.equal(answer("Vous recrutez ? Je veux envoyer mon CV"), "careers");
  assert.equal(answer("Je veux calculer mon bilan carbone"), "carbon");
  assert.equal(answer("Faites-vous le séchage des fours ?"), "service:Dry out");
  assert.equal(answer("Proposez-vous une formation pour nos équipes ?"), "service:Training");
  assert.equal(answer("Travaux en hauteur sur corde"), "service:Rope access works");
  assert.equal(answer("Quels services proposez-vous ?"), "services");
  assert.equal(answer("Qui êtes-vous ?"), "about");
  assert.equal(answer("Vendez-vous du béton réfractaire ?"), "products");
  assert.equal(answer("Merci beaucoup"), "thanks");
});

test("Arabic questions", () => {
  assert.equal(answer("السلام عليكم"), "greeting");
  assert.equal(answer("كيف أتصل بكم؟"), "contact");
  assert.equal(answer("ما هو سعر التركيب؟"), "price");
  assert.equal(answer("هل لديكم شهادة الأيزو؟"), "certifications");
  assert.equal(answer("هل تقومون بتجفيف الأفران؟"), "service:Dry out");
  assert.equal(answer("أين يقع مقر الشركة؟"), "location");
  assert.equal(answer("هل توجد وظائف؟"), "careers");
  assert.equal(answer("يوجد تشقق في الفرن"), "urgent");
});

test("English questions", () => {
  assert.equal(answer("How much does a kiln relining cost?"), "price");
  assert.equal(answer("Do you do thermal inspection with infrared cameras?"), "service:Inspection");
  assert.equal(answer("Which industries do you work in?"), "sectors");
  assert.equal(answer("Are you hiring?"), "careers");
});

test("a client named: references", () => {
  assert.equal(answer("Avez-vous travaillé avec Lafarge ?"), "clients");
  assert.equal(answer("Sonatrach"), "clients");
  assert.equal(answer("هل عملتم مع GICA؟"), "clients");
  const m = matchQuestion(kb, "Avez-vous travaillé pour Sonatrach ?");
  assert.ok(m.kind === "clients" && m.clients.every(c => /SONATRACH/.test(c.name)));
  /* the price still wins */
  assert.equal(answer("Quel prix pour Lafarge ?"), "price");
  /* common words don't name a client */
  assert.equal(answer("Vous travaillez dans le ciment ?"), "sectors");
});

test("unknown questions: no answer", () => {
  assert.equal(answer("Quelle est la météo demain ?"), "none");
  assert.equal(answer("   "), "none");
});
