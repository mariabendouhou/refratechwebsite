"use client";

import { useEffect } from "react";
import { formEndpoint, submitForm } from "@/services/forms";
import { SHOW, MAX_VIDEO_MB, VIDEO_EXT } from "@/content/contact-form";
import { checkQuoteField, fieldKey, QUOTE_RULES, FORM_VERSION, type FieldError } from "@/content/quote-rules";
import * as CT from "@/components/forms/contact-classes";
import { QUOTE_PREFILL_EVENT, QUOTE_PREFILL_KEY, type QuotePrefill } from "@/content/chat";

export type ContactTexts = {
  msg: Record<"email" | "phone" | "choose" | "files" | "consent" | "rejected" | "tooMany" | FieldError, string>;
  remove: string; attach: string; request: string; opening: string; failed: string; doneTitle: string; doneText: string; version: string;
};

/* ==========================================================================
   CONTACT — the client needs questionnaire (content/contact-form.ts), attached
   to the server-rendered #contactForm.
   - Each equipment card's "Main purpose" opens that card's problem subsection
     (fieldset[data-show], data-show-for names the purpose question, see SHOW);
     closed, it is disabled, so its fields are neither checked nor sent.
   - Validation as on /cv: on blur, then live; required choice groups and file
     slots carry data-group="required".
   - Part 02 lists the equipment as cards (fieldset[data-card], all rendered, the
     first shown): "Add equipment" opens the next hidden card, "Remove" empties and
     hides one; a hidden card is disabled, so it is neither checked nor sent. The
     shown cards are numbered 1, 2, 3... in order. A card's title folds it
     (data-folded: CSS only, its fields are still checked and sent); folded, the
     title shows the type, tag, manufacturer and model given;
     adding a card folds the others. A card with an error unfolds on submit.
   - Choosing "Other" opens a required "Please specify" field (data-other-for);
     the e-mail sends it as "Other: <text>".
   - File slots: several files each (picker or drag & drop), checked against
     the slot's accept list and the size limit (larger for videos), MAX files in all; the list
     under the slot removes one file at a time.
   - Anti-spam: a filled hidden "faxNumber" field or a submit under 3 s after
     the page was ready is dropped without a word (the thank-you shows, nothing
     is sent); "startedAt" carries the start time for the API to check too.
   - Sends through services/forms.ts (one multipart POST, files under each
     slot's name). With no API, a valid form opens the visitor's e-mail app
     with the answers grouped by part and the file names to attach.
   ========================================================================== */
type Ctl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export default function ContactForm({ email, tx, maxFiles, maxMb }: { email: string; tx: ContactTexts; maxFiles: number; maxMb: number }) {
  useEffect(() => {
    const form = document.getElementById("contactForm") as HTMLFormElement | null;
    if (!form) return;
    const status = document.getElementById("form-status") as HTMLElement;
    const M = tx.msg;
    const offs: (() => void)[] = [];
    const on = (el: EventTarget, ev: string, fn: EventListener) => { el.addEventListener(ev, fn); offs.push(() => el.removeEventListener(ev, fn)); };
    const MIN_MS = 3000;
    const started = Date.now();
    (form.elements.namedItem("startedAt") as HTMLInputElement).value = String(started);
    const off = (el: Element) => el.matches(":disabled") || !!el.closest("[hidden]");
    const wilayaCodes = [...form.querySelectorAll<HTMLOptionElement>("select[name=wilaya] option")].map(o => o.value).filter(Boolean);

    /* ---- Long labels wrap: each field keeps room for its label's height (--label-h, see forms/classes) ---- */
    const labels = [...form.querySelectorAll<HTMLElement>(".field > .field__control ~ label")];
    const fit = () => labels.forEach(l => { if (l.offsetHeight) l.parentElement!.style.setProperty("--label-h", `${l.offsetHeight}px`); });
    const resized = new ResizeObserver(fit);   // width changes and parts opening re-measure
    resized.observe(form);
    offs.push(() => resized.disconnect());

    /* ---- Files: one list per slot, kept in the input through a DataTransfer ---- */
    const slots = [...form.querySelectorAll<HTMLInputElement>("input[type=file]")];
    const picked = new Map<HTMLInputElement, File[]>(slots.map(s => [s, []]));
    const total = () => slots.reduce((n, s) => n + (off(s) ? 0 : picked.get(s)!.length), 0);
    const fmt = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
    const ext = (name: string) => (name.match(/\.[^.]+$/)?.[0] ?? "").toLowerCase();

    /* ---- Validation ---- */
    const check = (el: Ctl) => {
      const wrap = el.closest<HTMLElement>(".field")!;
      if (el.type === "file") {   // a slot may ask for more than one file (data-min)
        const n = picked.get(el as HTMLInputElement)!.length, min = Number(wrap.dataset.min ?? 1);
        return wrap.dataset.group === "required" && n < min ? wrap.dataset.minMsg ?? M.files : "";
      }
      if (el.type === "radio" || el.type === "checkbox") {
        if (el.name === "consent") return (el as HTMLInputElement).checked ? "" : M.consent;
        return wrap.dataset.group === "required" && !form.querySelector(`[name="${el.name}"]:checked`) ? M.choose : "";
      }
      const v = el.value.trim();
      /* Structured answers (quote-rules.ts, the same checks as the API): a number box that holds no number
         ("e", "1e5"...) reads as "" and fails its rule; a calendar sends its YYYY-MM-DD from a hidden input. */
      const name = el.name || el.dataset.name || "";
      const rule = QUOTE_RULES[fieldKey(name)];
      if (rule && (el as HTMLInputElement).validity.badInput) return M[rule === "year" ? "year" : "temperature"];
      if (el.required && !v) return M.required;
      if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return M.email;
      if (el.type === "tel" && v && !/^\+?[\d\s().-]{6,}$/.test(v)) return M.phone;
      if (rule && v) {
        const raw = el.dataset.name ? wrap.querySelector<HTMLInputElement>(`input[type=hidden][name="${name}"]`)!.value : v;
        const bad = checkQuoteField(name, raw, new Date(), wilayaCodes);
        if (bad) return M[bad];
      }
      return "";
    };
    const paint = (el: Ctl, note = "") => {
      const wrap = el.closest(".field")!;
      const err = check(el) || note;
      const filled = el.type === "radio" || el.type === "checkbox" ? !!form.querySelector(`[name="${el.name}"]:checked`)
        : el.type === "file" ? picked.get(el as HTMLInputElement)!.length > 0 : el.value.trim() !== "";
      wrap.classList.toggle("is-invalid", !!err);
      wrap.classList.toggle("is-valid", !err && filled);
      el.setAttribute("aria-invalid", String(!!err));
      const out = wrap.querySelector(".field__error");
      if (out) out.textContent = err;
      return !check(el);
    };
    const clear = (el: Ctl) => {
      delete el.dataset.touched;
      el.closest(".field")!.classList.remove("is-valid", "is-invalid");
      el.removeAttribute("aria-invalid");
      const out = el.closest(".field")!.querySelector(".field__error");
      if (out) out.textContent = "";
    };

    /* one element per question (the first input of a choice group stands for it) */
    const seen = new Set<string>();
    const fields = [...form.querySelectorAll<Ctl>(".field__control, input[type=radio], input[type=checkbox], input[type=file]")].filter(el => {
      if (el.type !== "radio" && el.type !== "checkbox") return true;
      if (seen.has(el.name)) return false;
      seen.add(el.name);
      return true;
    });
    fields.forEach(el => {
      const group = el.type === "radio" || el.type === "checkbox" ? [...form.querySelectorAll<Ctl>(`[name="${el.name}"]`)] : [el];
      group.forEach(g => {
        on(g, "blur", e => {
          if (g.closest(".field")!.contains((e as FocusEvent).relatedTarget as Node | null)) return;   // focus moved into the field's own picker
          if (g.type !== "radio" && g.type !== "checkbox" && g.type !== "file") { el.dataset.touched = "1"; paint(el); }
        });
        on(g, "input", () => { if (el.dataset.touched && g.type !== "file") paint(el); });
        on(g, "change", () => { if (g.type === "file") return; el.dataset.touched = "1"; paint(el); });
      });
    });

    /* ---- "Other" answers: choosing Other opens a required text field under the choices
           (data-when names the option, or several separated by spaces; the visit options open a date picker the same way) ---- */
    form.querySelectorAll<HTMLElement>("[data-other-for]").forEach(box => {
      const name = box.dataset.otherFor!;
      const input = box.querySelector("input")!;
      const toggle = (e?: Event) => {
        const open = box.dataset.when!.split(" ").some(w => form.querySelector(`[name="${name}"][value="${w}"]:checked`));
        if (open === !box.hidden) return;
        box.hidden = !open;
        input.required = open;
        input.disabled = !open;   // not sent while hidden
        if (open) { if (e) input.focus(); } else { input.value = ""; clear(input); }
      };
      form.querySelectorAll(`[name="${name}"]`).forEach(c => on(c, "change", toggle));
      toggle();
    });

    /* ---- Groups of questions an option shows (data-group-for): enabled only while it is chosen, emptied when closed ---- */
    form.querySelectorAll<HTMLFieldSetElement>("fieldset[data-group-for]").forEach(box => {
      const name = box.dataset.groupFor!;
      const toggle = () => {
        const open = !!form.querySelector(`[name="${name}"][value="${box.dataset.when}"]:checked`);
        if (open === !box.hidden) return;
        box.hidden = !open;
        box.disabled = !open;   // not checked nor sent while hidden
        if (!open) fields.filter(el => box.contains(el)).forEach(el => { if (el.type !== "radio" && el.type !== "checkbox") el.value = ""; clear(el); });
      };
      form.querySelectorAll(`[name="${name}"]`).forEach(c => on(c, "change", toggle));
      toggle();
    });

    /* ---- File slots ---- */
    const render = (input: HTMLInputElement) => {
      const files = picked.get(input)!;
      const dt = new DataTransfer();
      files.forEach(f => dt.items.add(f));
      input.files = dt.files;
      const list = input.closest(".upload")!.querySelector(".upload__list")!;
      list.replaceChildren(...files.map((f, i) => {
        const li = document.createElement("li");
        li.className = CT.FILE;
        li.innerHTML = `<span class="${CT.BADGE}" aria-hidden="true"></span><span class="flex-1 min-w-0 grid gap-[2px]"><span class="font-semibold text-text text-sm whitespace-nowrap overflow-hidden text-ellipsis [direction:ltr] rtl:text-right" translate="no"></span><span class="text-xs text-text-muted [direction:ltr] rtl:text-right" translate="no"></span></span><button type="button" class="flex-none size-[34px] rounded-ctl grid place-items-center [background:var(--c-graphite-100)] text-text [transition:background_var(--dur-fast),color_var(--dur-fast)] hover:[background:var(--graphite-700)] hover:text-[#fff] [&_svg]:size-4"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
        const [badge, meta, btn] = li.children as unknown as [HTMLElement, HTMLElement, HTMLButtonElement];
        badge.textContent = ext(f.name).slice(1).toUpperCase();
        meta.children[0].textContent = f.name;
        meta.children[1].textContent = fmt(f.size);
        btn.setAttribute("aria-label", `${tx.remove}: ${f.name}`);
        btn.addEventListener("click", () => { files.splice(i, 1); render(input); paint(input); input.focus(); });
        return li;
      }));
    };
    const add = (input: HTMLInputElement, incoming: File[]) => {
      const ok = input.accept.split(",");
      const files = picked.get(input)!;
      let note = "";
      for (const f of incoming) {
        if (!ok.includes(ext(f.name)) || f.size > (VIDEO_EXT.includes(ext(f.name)) ? MAX_VIDEO_MB : maxMb) * 1024 * 1024) { note = M.rejected; continue; }
        if (files.some(x => x.name === f.name && x.size === f.size)) continue;
        if (total() >= maxFiles) { note = M.tooMany; break; }
        files.push(f);
      }
      render(input);
      input.dataset.touched = "1";
      paint(input, note);
    };
    slots.forEach(input => {
      on(input, "change", () => { if (input.files) add(input, [...input.files].filter(f => !picked.get(input)!.includes(f))); });
      const up = input.closest(".upload")!;
      const zone = up.querySelector<HTMLElement>(".upload__zone")!;
      ["dragenter", "dragover"].forEach(ev => on(zone, ev, e => { e.preventDefault(); up.classList.add("is-drag"); }));
      ["dragleave", "drop"].forEach(ev => on(zone, ev, e => { e.preventDefault(); up.classList.remove("is-drag"); }));
      on(zone, "drop", e => { const fs = (e as DragEvent).dataTransfer?.files; if (fs?.length) add(input, [...fs]); });
    });

    /* ---- Equipment cards ---- */
    const cards = [...form.querySelectorAll<HTMLFieldSetElement>("fieldset[data-card]")];
    const addCard = form.querySelector<HTMLButtonElement>("[data-card-add]");
    const renumber = () => {
      const shown = cards.filter(c => !c.hidden);
      shown.forEach((c, i) => (c.querySelector("[data-card-num]")!.textContent = String(i + 1)));
      if (addCard) addCard.hidden = shown.length === cards.length;
    };
    const fold = (card: HTMLFieldSetElement, folded: boolean) => {
      card.toggleAttribute("data-folded", folded);
      card.querySelector("[data-card-toggle]")!.setAttribute("aria-expanded", String(!folded));
      const type = card.querySelector<HTMLInputElement>("input[type=radio]:checked")?.nextElementSibling?.textContent ?? "";
      const text = (f: string) => card.querySelector<HTMLInputElement>(`input[name$='[${f}]']`)?.value.trim() ?? "";
      card.querySelector("[data-card-summary]")!.textContent = folded ? [type, text("tag"), text("manufacturer"), text("model")].filter(Boolean).join(" · ") : "";
    };
    cards.forEach(card => {
      const btn = card.querySelector("[data-card-toggle]");
      if (btn) on(btn, "click", () => fold(card, !card.hasAttribute("data-folded")));
    });
    const emptyCard = (card: HTMLFieldSetElement) => {
      card.querySelectorAll<HTMLInputElement>("input, textarea, select").forEach(el => {
        if (el.type === "radio" || el.type === "checkbox") el.checked = false;
        else if (el.type === "file") { picked.set(el, []); render(el); }
        else el.value = "";
      });
      card.querySelectorAll<HTMLElement>("[data-other-for]").forEach(box => {
        const input = box.querySelector("input")!;
        box.hidden = true; input.required = false; input.disabled = true;
      });
      fields.filter(el => card.contains(el)).forEach(clear);
    };
    if (addCard) on(addCard, "click", () => {
      const card = cards.find(c => c.hidden);
      if (!card) return;
      cards.forEach(c => { if (!c.hidden) fold(c, true); });   // the cards already filled fold away
      card.hidden = false; card.disabled = false;
      fold(card, false);
      renumber();
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      card.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
    });
    cards.forEach(card => {
      const btn = card.querySelector("[data-card-remove]");
      if (btn) on(btn, "click", () => {
        emptyCard(card);
        sync();   // its purpose is cleared: the problem subsection closes
        card.hidden = true; card.disabled = true;
        renumber();
        addCard?.focus();
      });
    });
    renumber();

    /* ---- Subsections that open with the purpose ---- */
    const parts = [...form.querySelectorAll<HTMLFieldSetElement>("fieldset[id]")];
    const subs = [...form.querySelectorAll<HTMLFieldSetElement>("fieldset[data-show]")];
    const sync = () => {
      subs.forEach(p => {
        const purpose = form.querySelector<HTMLInputElement>(`[name="${p.dataset.showFor}"]:checked`)?.value ?? "";
        const open = SHOW[p.dataset.show as keyof typeof SHOW].includes(purpose);
        if (!open && !p.hidden) fields.filter(el => p.contains(el)).forEach(clear);
        p.hidden = !open; p.disabled = !open;
      });
    };
    subs.forEach(p => form.querySelectorAll(`[name="${p.dataset.showFor}"]`).forEach(r => on(r, "change", sync)));
    sync();

    /* Thank-you message in place of the form */
    const showDone = () => {
      const card = form.closest(".form-card")!;
      const done = document.createElement("div");
      done.className = "text-center py-12 [animation:file-in_500ms_var(--ease-out)]"; done.setAttribute("role", "status");
      done.innerHTML = `<span class="grid place-items-center size-[72px] mt-0 mx-auto mb-6 rounded-[50%] [background:rgba(22,163,74,0.12)] text-success [&_svg]:size-9" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span><h2 class="text-xl mb-3"></h2><p class="text-text-muted max-w-[46ch] mx-auto"></p>`;
      done.querySelector("h2")!.textContent = tx.doneTitle;
      done.querySelector("p")!.textContent = tx.doneText;
      /* hide (not remove) the React-rendered form so React's tree stays intact */
      [...card.children].forEach(c => ((c as HTMLElement).hidden = true));
      card.append(done);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    /* ---- Submit ---- */
    const answer = (q: HTMLElement) => {
      /* the sent value: a calendar's YYYY-MM-DD (hidden input) rather than its readable text */
      const ctl = q.querySelectorAll<HTMLInputElement>("input[name]:not([type=file]), textarea, select");
      const sel = ctl[0] as unknown as HTMLSelectElement | undefined;
      if (sel?.tagName === "SELECT") return sel.value ? sel.selectedOptions[0].text : "";   // wilaya: "31 - Oran"
      const file = q.querySelector<HTMLInputElement>("input[type=file]");
      if (file) return picked.get(file)!.map(f => f.name).join(", ");
      if (ctl[0]?.type === "radio" || ctl[0]?.type === "checkbox")
        return [...ctl].filter(c => c.checked).map(c => {
          const text = c.nextElementSibling?.textContent ?? "";
          const other = form.querySelector<HTMLInputElement>(`[data-other-for="${c.name}"][data-when~="${c.value}"] input`)?.value.trim();
          return other ? `${text}: ${other}` : text;
        }).join(", ");
      return (ctl[0]?.value ?? "").trim();
    };
    on(form, "submit", async e => {
      e.preventDefault();
      let firstBad: Ctl | null = null;
      fields.forEach(el => {
        if (off(el)) return;
        el.dataset.touched = "1";
        if (!paint(el) && !firstBad) firstBad = el;
      });
      cards.forEach(c => { if (c.hasAttribute("data-folded") && c.querySelector(".is-invalid")) fold(c, false); });
      if (firstBad) {
        const bad = firstBad as Ctl;
        (bad.closest<HTMLElement>(".field") ?? bad).scrollIntoView({ behavior: "smooth", block: "center" });
        bad.focus({ preventScroll: true });
        return;
      }

      const btn = form.querySelector("[type=submit]")!;
      const data = new FormData(form);
      if (data.get("faxNumber") || Date.now() - started < MIN_MS) return showDone();
      const company = String(data.get("company") ?? "");
      /* the subject gives the first card's purpose */
      const purpose = form.querySelector<HTMLInputElement>("fieldset[data-card]:not([disabled]) [name$='[purpose]']:checked")?.nextElementSibling?.textContent ?? "";

      if (!formEndpoint("contact")) {
        // Fallback: compose an e-mail with the answers; the visitor attaches the files themself
        const names = slots.flatMap(s => (off(s) ? [] : picked.get(s)!.map(f => f.name)));
        const lines: string[] = names.length ? [tx.attach, ...names.map(x => `- ${x}`), ""] : [];
        parts.filter(p => !p.disabled && p.dataset.part).forEach(p => {
          /* each equipment card's answers under its own heading ("-- Equipment 2 --") */
          const rows: string[] = [];
          let card: Element | null = null;
          [...p.querySelectorAll<HTMLElement>("[data-q]")].filter(q => !q.closest("fieldset[disabled]")).forEach(q => {
            const v = answer(q);
            if (!v) return;
            const c = q.closest("[data-card]");
            if (c && c !== card) { card = c; rows.push(`-- ${c.querySelector("[data-card-name]")!.textContent!.trim()} --`); }
            rows.push(`${q.dataset.q}: ${v}`);
          });
          if (!rows.length) return;
          lines.push(`== ${p.querySelector("legend")!.textContent!.replace(/^\d+/, "").trim()} ==`, ...rows, "");
        });
        lines.push(`${tx.version}: ${FORM_VERSION}`);
        status.textContent = tx.opening;
        status.dataset.state = "ok";
        location.href = `mailto:${email}?subject=${encodeURIComponent(`${tx.request} — ${purpose} — ${company}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
        return;
      }

      btn.setAttribute("aria-busy", "true");
      status.textContent = ""; delete status.dataset.state;
      try {
        await submitForm("contact", data);
        showDone();
      } catch {
        status.textContent = tx.failed;
        status.dataset.state = "error";
      } finally {
        btn.removeAttribute("aria-busy");
      }
    });
    /* ---- Answers chosen in the chat assistant (sector, equipment, service; never contact details), read once ---- */
    const prefill = () => {
      let p: QuotePrefill | null = null;
      try { p = JSON.parse(sessionStorage.getItem(QUOTE_PREFILL_KEY) ?? "null"); sessionStorage.removeItem(QUOTE_PREFILL_KEY); } catch { return; }
      if (!p) return;
      /* "Other" is left for the visitor: it opens a required "Please specify" box */
      const pick = (name: string, value: string | undefined) => {
        if (!value || value === "other" || !/^[a-z]+$/.test(value)) return;
        const radio = form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
        if (radio && !radio.checked) { radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); }
      };
      pick("equipment[0][equipType]", p.equipType);
      pick("equipment[0][purpose]", p.purpose);
      const activity = form.elements.namedItem("activity") as HTMLInputElement | null;
      if (activity && !activity.value && typeof p.activity === "string") {
        activity.value = p.activity.slice(0, 120);
        activity.dispatchEvent(new Event("input", { bubbles: true }));
      }
    };
    prefill();
    on(window, QUOTE_PREFILL_EVENT, prefill);

    return () => offs.forEach(f => f());
  }, [email, tx, maxFiles, maxMb]);
  return null;
}
