"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { QUOTE_PREFILL_EVENT, QUOTE_PREFILL_KEY, type ChatUi, type QuotePrefill } from "@/content/chat";
import { matchQuestion, type ChatKb, type ChatLink, type KbIntent } from "@/lib/chat/match";

/* ==========================================================================
   Chat assistant, phase 1 (no AI, nothing leaves the browser): a bubble at
   the bottom of every page opens a panel. The bot greets, then shows its
   choices as a card (a title and one full-width button per choice): main
   menu, services, quote steps. Choices stay active until the visitor
   answers, then they are greyed out. After an answer the bot asks "Did we
   answer your question?": Yes → main menu again; No → menu, an expert,
   a quote or end the conversation. Free questions are answered from the
   knowledge base /chat-kb/{locale}.json, loaded at the first opening.
   The quote steps (sector → equipment → service) open the quote form with
   those answers filled in (sessionStorage, read by ContactForm), never
   with contact details. Escape closes; focus goes back to the bubble.
   Each bot reply comes after a short "typing" pause (three dots), longer
   for longer answers; none when the visitor asks for reduced motion.
   ========================================================================== */

export type ChatWidgetProps = {
  locale: string;
  ui: ChatUi;
  quoteHref: string;
  sectors: string[];
  /** [form value, label] of the quote form's "Equipment type" and "Main purpose". */
  equipment: [string, string][];
  purposes: [string, string][];
};

type Act =
  | { t: "menu" } | { t: "services" } | { t: "service"; i: number } | { t: "contact" } | { t: "refs" }
  | { t: "quote" } | { t: "sector"; v: string } | { t: "equip"; v: string } | { t: "purpose"; v: string }
  | { t: "go" } | { t: "yes" } | { t: "no" } | { t: "end" };
type Chip = { label: string; act: Act };
/** A bot message is a text bubble, a card of choices (title + buttons), or both; `at` = time shown under it. */
type Msg = { from: "bot" | "user"; text?: string; title?: string; links?: ChatLink[]; chips?: Chip[]; contact?: boolean; at: number };
type NewMsg = Omit<Msg, "at">;
type Draft = { sector: string; equip: string; purpose: string };

const MAX_CHARS = 300;
/** "Typing" pause before a bot reply, in ms: TYPING_MIN + per character, at most TYPING_MAX; a card alone: TYPING_CARD. */
const TYPING_MIN = 450;
const TYPING_PER_CHAR = 5;
const TYPING_MAX = 1400;
const TYPING_CARD = 350;

export default function ChatWidget({ locale, ui, quoteHref, sectors, equipment, purposes }: ChatWidgetProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [kb, setKb] = useState<ChatKb | null>(null);
  const [failed, setFailed] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const draft = useRef<Draft>({ sector: "", equip: "", purpose: "" });
  const loading = useRef<Promise<ChatKb | null> | null>(null);
  const bubble = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);
  /* Messages are shown one after the other, in the order they were sent; `gen` drops those of an ended conversation. */
  const queue = useRef<Promise<void>>(Promise.resolve());
  const gen = useRef(0);

  /* ---- Cards of choices ---- */
  const menuMsg = (): NewMsg => ({
    from: "bot", title: ui.back, chips: [
      { label: ui.menuServices, act: { t: "services" } },
      { label: ui.menuQuote, act: { t: "quote" } },
      { label: ui.menuRefs, act: { t: "refs" } },
      { label: ui.menuContact, act: { t: "contact" } },
    ],
  });
  const feedbackMsg = (): NewMsg => ({
    from: "bot", title: ui.feedbackQ, chips: [{ label: ui.yes, act: { t: "yes" } }, { label: ui.no, act: { t: "no" } }],
  });
  const helpMsg = (): NewMsg => ({
    from: "bot", title: ui.helpQ, chips: [
      { label: ui.back, act: { t: "menu" } },
      { label: ui.menuContact, act: { t: "contact" } },
      { label: ui.menuQuote, act: { t: "quote" } },
      { label: ui.closeChat, act: { t: "end" } },
    ],
  });
  const quoteChip: Chip = { label: ui.menuQuote, act: { t: "quote" } };
  const backChip: Chip = { label: ui.back, act: { t: "menu" } };

  /* The knowledge base, loaded once (at the first opening). */
  const loadKb = useCallback(() => {
    loading.current ??= fetch(`/chat-kb/${locale}.json`)
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<ChatKb>; })
      .then(data => { setKb(data); return data; })
      .catch(() => { setFailed(true); return null; });
    return loading.current;
  }, [locale]);

  const openPanel = () => {
    setOpen(true);
    if (!msgs.length) {
      const at = now();
      setMsgs([{ from: "bot", text: ui.welcome, at }, { ...menuMsg(), at }]);
    }
    void loadKb();
  };
  const closePanel = () => { setOpen(false); refocus.current = true; };
  /** "End the conversation": close, and start afresh at the next opening. */
  const endChat = () => {
    gen.current++;
    setTyping(false);
    setMsgs([]);
    draft.current = { sector: "", equip: "", purpose: "" };
    closePanel();
  };

  /* Open: focus the question box (not on touch screens, where it would open the keyboard). */
  useEffect(() => {
    if (open && !matchMedia("(pointer: coarse)").matches) input.current?.focus();
    /* Closed: the bubble is visible again only after this render, so focus it here. */
    if (!open && refocus.current) { refocus.current = false; bubble.current?.focus(); }
  }, [open]);

  /* New message: scroll to it. */
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [msgs, typing]);

  const say = (m: NewMsg) => {
    const g = gen.current;
    queue.current = queue.current.then(async () => {
      if (g !== gen.current) return;
      const len = (m.text ?? "").length;
      const wait = m.from === "user" || matchMedia("(prefers-reduced-motion: reduce)").matches ? 0
        : len ? Math.min(TYPING_MIN + len * TYPING_PER_CHAR, TYPING_MAX) : TYPING_CARD;
      if (wait) {
        setTyping(true);
        await new Promise(r => setTimeout(r, wait));
        setTyping(false);
      }
      if (g === gen.current) setMsgs(prev => [...prev, { ...m, at: now() }]);
    });
  };

  /* ---- Replies ---- */
  const contactMsg = (t: string, links?: ChatLink[]): NewMsg =>
    ({ from: "bot", text: t, contact: true, links: links?.length ? links : [{ label: ui.menuQuote, href: quoteHref }] });
  const servicesMsg = (k: ChatKb): NewMsg => ({
    from: "bot", title: ui.menuServices, chips: [...k.services.map((s, i) => ({ label: s.name, act: { t: "service", i } as Act })), backChip],
  });
  const serviceMsg = (k: ChatKb, i: number): NewMsg => {
    const s = k.services[i];
    return { from: "bot", text: `${s.name}\n${s.text}`, links: [s.link], chips: [quoteChip] };
  };
  /** An answer from the knowledge base, then what comes after it (menu, services or "did we answer?"). */
  const answer = (k: ChatKb, intent: KbIntent) => {
    switch (intent.action) {
      case "menu": say({ from: "bot", text: intent.answer, links: intent.links }); return say(menuMsg());
      case "services": say({ from: "bot", text: intent.answer, links: intent.links }); return say(servicesMsg(k));
      case "contact": say(contactMsg(intent.answer, intent.links)); return say(feedbackMsg());
      case "quote": say({ from: "bot", text: intent.answer, links: intent.links, chips: [quoteChip] }); return say(feedbackMsg());
      default: say({ from: "bot", text: intent.answer, links: intent.links }); return say(feedbackMsg());
    }
  };
  const failedReply = () => say({ from: "bot", text: ui.error, contact: true, chips: [backChip] });

  const recap = (): NewMsg => {
    const d = draft.current;
    const none = ui.notSpecified;
    return {
      from: "bot",
      text: ui.recap.replace("{sector}", d.sector || none)
        .replace("{equip}", equipment.find(e => e[0] === d.equip)?.[1] ?? none)
        .replace("{purpose}", purposes.find(p => p[0] === d.purpose)?.[1] ?? none),
      chips: [{ label: ui.go, act: { t: "go" } }, { label: ui.edit, act: { t: "quote" } }, { label: ui.cancel, act: { t: "menu" } }],
    };
  };
  const dontKnow = (t: "sector" | "equip" | "purpose"): Chip => ({ label: ui.dontKnow, act: { t, v: "" } });

  /** Opens the quote form with the chosen answers (no contact details). */
  const goToForm = () => {
    const d = draft.current;
    const prefill: QuotePrefill = { activity: d.sector || undefined, equipType: d.equip || undefined, purpose: d.purpose || undefined };
    try { sessionStorage.setItem(QUOTE_PREFILL_KEY, JSON.stringify(prefill)); } catch { /* storage off: the form opens empty */ }
    setOpen(false);
    if (pathname === quoteHref) window.dispatchEvent(new Event(QUOTE_PREFILL_EVENT));
    else router.push(quoteHref);
  };

  const act = async (chip: Chip) => {
    const a = chip.act;
    if (a.t === "end") return endChat();
    say({ from: "user", text: chip.label });
    switch (a.t) {
      case "menu": return say(menuMsg());
      case "yes": say({ from: "bot", text: ui.feedbackYes }); return say(menuMsg());
      case "no": return say(helpMsg());
      case "quote":
        draft.current = { sector: "", equip: "", purpose: "" };
        return say({ from: "bot", title: ui.quoteSector, chips: [...sectors.map(s => ({ label: s, act: { t: "sector", v: s } as Act })), dontKnow("sector")] });
      case "sector":
        draft.current.sector = a.v;
        return say({ from: "bot", title: ui.quoteEquip, chips: [...equipment.map(([v, l]) => ({ label: l, act: { t: "equip", v } as Act })), dontKnow("equip")] });
      case "equip":
        draft.current.equip = a.v;
        return say({ from: "bot", title: ui.quotePurpose, chips: [...purposes.map(([v, l]) => ({ label: l, act: { t: "purpose", v } as Act })), dontKnow("purpose")] });
      case "purpose":
        draft.current.purpose = a.v;
        return say(recap());
      case "go": return goToForm();
    }
    /* the other choices need the knowledge base */
    const k = kb ?? await loadKb();
    if (!k) return failedReply();
    switch (a.t) {
      case "services": return say(servicesMsg(k));
      case "service": say(serviceMsg(k, a.i)); return say(feedbackMsg());
      case "contact": say(contactMsg(k.intents.find(i => i.id === "contact")?.answer ?? ui.menuContact)); return say(feedbackMsg());
      case "refs": {
        const refs = k.intents.find(i => i.id === "references");
        if (refs) return answer(k, refs);
        say({ from: "bot", text: ui.menuRefs, links: [k.projectsLink] });
        return say(feedbackMsg());
      }
    }
  };

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = text.trim().slice(0, MAX_CHARS);
    if (!q) return;
    setText("");
    say({ from: "user", text: q });
    const k = kb ?? await loadKb();
    if (!k) return failedReply();
    const m = matchQuestion(k, q);
    switch (m.kind) {
      case "personal": say(contactMsg(ui.personal)); return say(helpMsg());
      case "intent": return answer(k, m.intent);
      case "service": say(serviceMsg(k, m.index)); return say(feedbackMsg());
      case "clients": {
        const shown = m.clients.slice(0, 5).map(c => `${c.name} (${[c.sectors.join(", "), yearsText(c.years)].filter(Boolean).join(", ")})`);
        const more = m.clients.length > 5 ? ` ${ui.refsMore.replace("{n}", String(m.clients.length - 5))}` : "";
        say({ from: "bot", text: ui.refsFound.replace("{list}", shown.join(" · ") + more), links: [k.projectsLink], chips: [quoteChip] });
        return say(feedbackMsg());
      }
      default: say({ from: "bot", text: ui.notFound }); return say(helpMsg());
    }
  };

  /* Links inside the panel: on a phone the panel covers the page, so close it. */
  const onLink = () => { if (matchMedia("(max-width: 560px)").matches) setOpen(false); };

  /* Choices answer the visitor's last turn: those before their last message are greyed out. */
  let lastUser = -1;
  msgs.forEach((m, i) => { if (m.from === "user") lastUser = i; });
  const time = (at: number) => new Date(at).toLocaleTimeString(TIME_LOCALE[locale] ?? locale, { hour: "2-digit", minute: "2-digit" });

  return (
    <>
      <button ref={bubble} type="button" className={BUBBLE} aria-label={open ? ui.close : ui.open} aria-expanded={open} aria-controls="rt-chat"
        onClick={() => (open ? closePanel() : openPanel())} hidden={open}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" />
          <path d="M8.5 9.5h7M8.5 12.5h4" />
        </svg>
      </button>

      {open && (
        <section id="rt-chat" className={PANEL} role="dialog" aria-modal="false" aria-labelledby="rt-chat-title"
          onKeyDown={e => { if (e.key === "Escape") { e.stopPropagation(); closePanel(); } }}>
          <header className={HEAD}>
            <span className={AVATAR} aria-hidden="true"><Monogram className={MONO} /></span>
            <div className="flex-1 min-w-0">
              <h2 className={TITLE} id="rt-chat-title">{ui.title}</h2>
              <p className={SUBTITLE}>{ui.subtitle}</p>
            </div>
            <button type="button" className={CLOSE} aria-label={ui.close} onClick={closePanel}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </header>

          <div ref={log} className={LOG} role="log" aria-live="polite" aria-relevant="additions">
            <p className={PRIVACY}>{ui.privacy}</p>
            {msgs.map((m, i) => {
              /* the avatar and the time close a run of messages from the same side */
              const end = msgs[i + 1]?.from !== m.from || (m.from === "bot" && typing && i === msgs.length - 1);
              if (m.from === "user") {
                return (
                  <div key={i} className={USER_ROW}>
                    <p className={USER_MSG}><span className="sr-only">{ui.you}: </span>{m.text}</p>
                    {end && <p className={TIME}>{time(m.at)}</p>}
                  </div>
                );
              }
              const active = i > lastUser;
              return (
                <div key={i} className={BOT_WRAP}>
                  <div className={BOT_ROW}>
                    {end ? <span className={MINI_AVATAR} aria-hidden="true"><Monogram className={MONO_MINI} /></span> : <span className={SPACER} aria-hidden="true" />}
                    <div className={BOT_COL}>
                      {m.text && <p className={BOT_MSG}><span className="sr-only">{ui.bot}: </span>{m.text}</p>}
                      {m.contact && <Contact kb={kb} ui={ui} />}
                      {!!m.links?.length && (
                        <div className={LINKS}>
                          {m.links.map(l => <Link key={l.href} href={l.href} className={LINK_CHIP} onClick={onLink}>{l.label}<Arrow /></Link>)}
                        </div>
                      )}
                      {!!m.chips?.length && (
                        <div className={CARD} role="group" aria-label={m.title ?? m.text}>
                          {m.title && <p className={CARD_TITLE}>{m.title}</p>}
                          {m.chips.map(c => (
                            <button key={c.label} type="button" className={CHOICE} disabled={!active || typing} onClick={() => void act(c)}>{c.label}</button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  {end && <p className={BOT_TIME}>{time(m.at)}</p>}
                </div>
              );
            })}
            {typing && (
              <div className={BOT_WRAP}>
                <div className={BOT_ROW}>
                  <span className={MINI_AVATAR} aria-hidden="true"><Monogram className={MONO_MINI} /></span>
                  <p className={TYPING} role="status">
                    <span className="sr-only">{ui.typing}</span>
                    <span className={DOT} aria-hidden="true" />
                    <span className={DOT} aria-hidden="true" style={{ animationDelay: "150ms" }} />
                    <span className={DOT} aria-hidden="true" style={{ animationDelay: "300ms" }} />
                  </p>
                </div>
              </div>
            )}
            {!kb && !failed && open && msgs.length > 2 && <p className={PRIVACY} role="status">{ui.loading}</p>}
          </div>

          <form className={FORM} onSubmit={ask}>
            <label className="sr-only" htmlFor="rt-chat-input">{ui.placeholder}</label>
            <input ref={input} id="rt-chat-input" className={INPUT} type="text" value={text} maxLength={MAX_CHARS} autoComplete="off"
              placeholder={ui.placeholder} onChange={e => setText(e.target.value)} />
            <button type="submit" className={SEND} aria-label={ui.send} disabled={!text.trim()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </form>
        </section>
      )}
    </>
  );
}

/** Time of a message (called from event handlers, never while rendering). */
const now = () => Date.now();

/** Hours shown in Latin digits, 24-hour clock. */
const TIME_LOCALE: Record<string, string> = { en: "en-GB", fr: "fr-FR", ar: "ar-DZ" };

/** "2026" or "2019–2026". */
const yearsText = (years: string[]) => (years.length > 1 ? `${years[years.length - 1]}–${years[0]}` : years[0] ?? "");

function Contact({ kb, ui }: { kb: ChatKb | null; ui: ChatUi }) {
  if (!kb) return null;
  const c = kb.contact;
  return (
    <dl className={CONTACT}>
      <dt className={DT}>{ui.phones}</dt>
      {c.phones.map(p => <dd key={p.tel}><a className={A} href={`tel:${p.tel}`} dir="ltr">{p.display}</a></dd>)}
      <dt className={DT}>{ui.emails}</dt>
      {c.emails.map(e => <dd key={e}><a className={A} href={`mailto:${e}`} dir="ltr">{e}</a></dd>)}
      <dt className={DT}>{ui.addresses}</dt>
      {c.addresses.map(a => <dd key={a} className="text-text-muted">{a}</dd>)}
    </dl>
  );
}

const Arrow = () => (
  <svg className="size-3.5 shrink-0 rtl:-scale-x-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

/* Bubble at the bottom end corner, under the cookie banner and the mobile menu. */
const BUBBLE =
  "fixed bottom-5 end-5 z-[90] grid place-items-center size-14 rounded-[50%] bg-btn text-x-white cursor-pointer [border:0] " +
  "[box-shadow:var(--sh-lg)] transition-[background-color,transform] duration-200 hover:bg-btn-press active:scale-95 " +
  "focus-visible:[outline:2px_solid_var(--c-text)] focus-visible:[outline-offset:3px] [&_svg]:size-7 menu-open:hidden print:hidden lte-560:bottom-4 lte-560:end-4";
/* A card above the corner; full screen on phones (above the header, under the mobile menu). */
const PANEL =
  "fixed bottom-5 end-5 z-[105] flex flex-col w-[min(390px,calc(100vw-2.5rem))] h-[min(620px,calc(100dvh-2.5rem))] overflow-hidden " +
  "bg-card text-text rounded-lg [border:var(--border-w)_solid_var(--border)] [box-shadow:var(--sh-lg)] rtl:[font-family:var(--font-ar)] " +
  "[animation:file-in_250ms_var(--ease-out)] motion-reduce:[animation:none] menu-open:hidden print:hidden " +
  "lte-560:inset-0 lte-560:w-auto lte-560:h-dvh lte-560:rounded-none lte-560:[border:0]";
const HEAD = "flex items-center gap-3 py-3 ps-4 pe-2 bg-btn text-x-white";
/** The REFRATECH monogram from the brand mark: a black R, its teardrop cut out, and the red flame. */
function Monogram({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="374 77 526 473" aria-hidden="true">
      <path fill="#111" fillRule="evenodd" d="M443 87H700C790 87 853 145 853 222C853 282 818 330 765 352L890 535H760L637 355V535H443Z M616 163H702C741 163 770 191 770 225C770 259 741 287 702 287H701Z" />
      <path fill="#fff" d="M527 160C527 280 608 330 608 445A112 112 0 0 1 384 445C384 352 470 262 527 160Z" />
      <path fill="var(--btn)" d="M496 540A95 95 0 0 1 401 445C401 395 420 355 446 325C440 350 444 375 456 396C454 335 470 280 502 236C512 285 538 345 540 396C552 378 556 352 548 330C576 360 591 400 591 445A95 95 0 0 1 496 540Z" />
    </svg>
  );
}
const MONO = "block w-[24px] h-[22px]";
const MONO_MINI = "block w-[18px] h-[16px]";
const AVATAR = "grid place-items-center size-9 shrink-0 rounded-[50%] bg-x-white";
const TITLE = "font-heading text-base font-semibold leading-tight rtl:[font-family:var(--font-ar)]";
const SUBTITLE = "text-xs text-x-white/85";
const CLOSE =
  "grid place-items-center size-10 rounded-[50%] text-x-white [background:none] [border:0] cursor-pointer hover:bg-[rgba(255,255,255,0.15)] " +
  "focus-visible:[outline:2px_solid_var(--x-white)] [&_svg]:size-5";
const LOG = "flex-1 overflow-y-auto overscroll-contain px-3 py-4 flex flex-col gap-2.5 bg-bg";
const PRIVACY = "text-xs text-text-muted text-center leading-snug px-2";
/* Bot: small avatar at the start, then the bubble and/or the card of choices; the time under the run. */
const BOT_WRAP = "flex flex-col gap-1 w-full max-w-[94%] [animation:file-in_220ms_var(--ease-out)] motion-reduce:[animation:none]";
const BOT_ROW = "flex items-end gap-2";
const BOT_COL = "flex flex-col items-start gap-2 min-w-0 flex-1";
const MINI_AVATAR = "grid place-items-center size-7 shrink-0 rounded-[50%] bg-x-white [border:var(--border-w)_solid_var(--border)]";
const SPACER = "size-7 shrink-0";
const USER_ROW = "flex flex-col items-end gap-1 self-end max-w-[85%]";
const BOT_MSG = "whitespace-pre-line text-sm leading-[1.55] bg-card [border:var(--border-w)_solid_var(--border)] rounded-[var(--r-md)] rounded-es-[4px] px-3.5 py-2.5";
const USER_MSG = "whitespace-pre-line text-sm leading-[1.55] bg-btn text-x-white rounded-[var(--r-md)] rounded-ee-[4px] px-3.5 py-2.5";
const TIME = "text-[11px] leading-none text-text-muted";
const BOT_TIME = `${TIME} ps-9`;
const TYPING = "inline-flex items-center gap-1 h-[42px] bg-card [border:var(--border-w)_solid_var(--border)] rounded-[var(--r-md)] rounded-es-[4px] px-4";
const DOT = "size-2 rounded-[50%] bg-text-muted [animation:typing-dot_1s_ease-in-out_infinite]";
/* Card of choices: a bold centred title, then one full-width button per choice. */
const CARD = "w-full flex flex-col gap-2 bg-card [border:var(--border-w)_solid_var(--border)] rounded-[var(--r-md)] rounded-es-[4px] p-3";
const CARD_TITLE = "text-sm font-semibold text-center leading-snug px-1 pb-0.5";
const CHOICE =
  "w-full text-center text-sm leading-snug px-3 py-2.5 rounded-[var(--r-ctl)] bg-bg text-text cursor-pointer [border:var(--border-w)_solid_transparent] transition-colors " +
  "enabled:hover:[border-color:var(--c-red)] enabled:hover:bg-red-soft focus-visible:[outline:2px_solid_var(--c-red)] focus-visible:[outline-offset:2px] " +
  "disabled:cursor-default disabled:opacity-50";
const LINKS = "flex flex-wrap gap-2";
const LINK_CHIP =
  "inline-flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-[var(--r-ctl)] bg-btn text-x-white no-underline hover:bg-btn-press " +
  "focus-visible:[outline:2px_solid_var(--c-text)] focus-visible:[outline-offset:2px]";
const CONTACT = "[&_dd]:m-0 text-sm bg-card [border:var(--border-w)_solid_var(--border)] rounded-[var(--r-md)] px-3.5 py-2.5 grid gap-0.5";
const DT = "font-semibold text-xs text-text-muted mt-1.5 first:mt-0";
const A = "text-text underline decoration-red underline-offset-[3px] hover:text-red";
const FORM = "flex items-center gap-2 p-3 bg-card [border-top:var(--border-w)_solid_var(--border)]";
const INPUT =
  "flex-1 min-w-0 h-11 px-3.5 text-base rounded-[var(--r-ctl)] bg-bg text-text [border:var(--border-w)_solid_var(--border)] " +
  "focus:[outline:2px_solid_var(--c-red)] focus:[outline-offset:1px] rtl:[font-family:var(--font-ar)]";
const SEND =
  "grid place-items-center size-11 shrink-0 rounded-[var(--r-ctl)] bg-btn text-x-white [border:0] cursor-pointer hover:bg-btn-press " +
  "disabled:opacity-40 disabled:cursor-default [&_svg]:size-5 rtl:[&_svg]:-scale-x-100 focus-visible:[outline:2px_solid_var(--c-text)] focus-visible:[outline-offset:2px]";
