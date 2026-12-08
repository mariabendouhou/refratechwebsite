"use client";

import { useEffect } from "react";
import { formEndpoint, submitForm } from "@/services/forms";
import type { Wilaya } from "@/types/content";

export type CvTexts = {
  msg: { required: string; email: string; phone: string; date: string; choose: string; pdf: string; size: string; consent: string };
  selectCommune: string; selectWilayaFirst: string;
  labels: Record<"dob" | "gender" | "marital" | "address" | "education" | "specialty" | "job" | "experience" | "application" | "position", string>;
  opening: string; failed: string; doneTitle: string; doneText: string;
};

const MAX_MB = 5;

/* ==========================================================================
   CV — application form (port of assets/js/pages/cv.js), attached to the
   server-rendered #cvForm (the wilaya options are rendered on the server).
   - Commune select filled from the chosen wilaya (Arabic names on /ar, else French).
   - Birth date between 16 and 75 years old.
   - Same validation behaviour as the contact form (on blur, then live).
   - PDF drop zone: click or drag & drop, PDF only, 5 MB max.
   - Opened from an opening (/cv?position=<slug>, careers page): shows
     "Applying for: <title>", picks its job area and sends the position along.
     An unknown slug is ignored.
   - Sends through services/forms.ts; with no API configured, a valid form
     opens the visitor's e-mail app and asks them to attach the CV.
   ========================================================================== */
export type CvPosition = { slug: string; title: string; jobField: string };

export default function CvForm({ wilayas, ar, email, positions, tx }: { wilayas: Wilaya[]; ar: boolean; email: string; positions: CvPosition[]; tx: CvTexts }) {
  useEffect(() => {
    const form = document.getElementById("cvForm") as HTMLFormElement | null;
    if (!form) return;
    const status = document.getElementById("form-status") as HTMLElement;
    const $ = <E extends Element = HTMLInputElement>(name: string) => form.elements.namedItem(name) as unknown as E;
    const wilayaEl = $<HTMLSelectElement>("wilaya"), communeEl = $<HTMLSelectElement>("commune");
    const offs: (() => void)[] = [];
    const on = (el: EventTarget, ev: string, fn: EventListener) => { el.addEventListener(ev, fn); offs.push(() => el.removeEventListener(ev, fn)); };
    const MSG = tx.msg;

    /* ---- Wilaya → commune ---- */
    const opt = (value: string, text: string) => { const o = document.createElement("option"); o.value = value; o.textContent = text; return o; };
    const fillCommunes = () => {
      const w = wilayas.find(x => x.code === wilayaEl.value);
      communeEl.replaceChildren(opt("", w ? tx.selectCommune : tx.selectWilayaFirst));
      if (w) {
        const list = w.c.map(c => (ar ? c[1] : c[0]));
        list.sort((a, b) => a.localeCompare(b, ar ? "ar" : "fr"));
        list.forEach(c => communeEl.append(opt(c, c)));
      }
      communeEl.disabled = !w;
      communeEl.closest(".field")!.classList.remove("is-valid", "is-invalid");
      delete communeEl.dataset.touched;
    };
    fillCommunes();
    on(wilayaEl, "change", fillCommunes);

    /* ---- Birth date: between 16 and 75 years old ---- */
    const today = new Date();
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const yearsAgo = (n: number) => new Date(today.getFullYear() - n, today.getMonth(), today.getDate());
    const birth = $("birthDate");
    birth.max = iso(yearsAgo(16));
    birth.min = iso(yearsAgo(75));

    /* ---- Validation ---- */
    type Ctl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    const fileEl = $("cv");
    const check = (el: Ctl) => {
      if (el.type === "radio") return form.querySelector(`[name="${el.name}"]:checked`) ? "" : MSG.choose;
      if (el.type === "checkbox") return (el as HTMLInputElement).checked ? "" : MSG.consent;
      if (el.type === "file") {
        const f = (el as HTMLInputElement).files?.[0];
        if (!f) return MSG.pdf;
        if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") return MSG.pdf;
        if (f.size > MAX_MB * 1024 * 1024) return MSG.size;
        return "";
      }
      const v = el.value.trim();
      if (el.required && !v) return el.tagName === "SELECT" ? MSG.choose : MSG.required;
      if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return MSG.email;
      if (el.type === "tel" && v && !/^\+?[\d\s().-]{9,}$/.test(v)) return MSG.phone;
      const inp = el as HTMLInputElement;
      if (el.type === "date" && v && ((inp.min && v < inp.min) || (inp.max && v > inp.max))) return MSG.date;
      return "";
    };
    const paint = (el: Ctl) => {
      const wrap = el.closest(".field")!;
      const err = check(el);
      const out = wrap.querySelector(".field__error");
      const filled = el.type === "radio" || el.type === "checkbox" || el.type === "file" ? !err : el.value.trim() !== "";
      wrap.classList.toggle("is-invalid", !!err);
      wrap.classList.toggle("is-valid", !err && filled);
      el.setAttribute("aria-invalid", String(!!err));
      if (out) out.textContent = err;
      return !err;
    };

    // one element per field to validate (first radio of a group stands for the group)
    const fields = [...form.querySelectorAll<Ctl>(".field__control, [type=radio][required], [type=checkbox][required], [type=file]")]
      .filter(el => !el.disabled || el === communeEl);
    fields.forEach(el => {
      const group = el.type === "radio" ? [...form.querySelectorAll<Ctl>(`[name="${el.name}"]`)] : [el];
      group.forEach(g => {
        on(g, "blur", () => { if (g.type !== "radio") { el.dataset.touched = "1"; paint(el); } });
        on(g, "input", () => { if (el.dataset.touched) paint(el); });
        on(g, "change", () => { el.dataset.touched = "1"; paint(el); });
      });
    });

    /* ---- Opening from the careers page ---- */
    const slug = new URLSearchParams(location.search).get("position");
    const pos = positions.find(p => p.slug === slug);
    if (pos) {
      $("position").value = pos.title;
      const note = document.getElementById("cv-position")!;
      note.querySelector("strong")!.textContent = pos.title;
      note.hidden = false;
      const job = $<HTMLSelectElement>("jobField");
      if ([...job.options].some(o => o.value === pos.jobField)) { job.value = pos.jobField; job.dispatchEvent(new Event("change")); }
    }

    /* ---- PDF drop zone ---- */
    const up = fileEl.closest(".upload")!;
    const box = up.querySelector<HTMLElement>(".upload__file")!;
    const fmt = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
    const showFile = () => {
      const f = fileEl.files?.[0];
      const ok = !!f && !check(fileEl);
      up.classList.toggle("has-file", ok);
      box.hidden = !ok;
      if (ok) {
        box.querySelector(".upload__name")!.textContent = f!.name;
        box.querySelector(".upload__size")!.textContent = fmt(f!.size);
      }
    };
    on(fileEl, "change", showFile);
    on(box.querySelector(".upload__remove")!, "click", () => {
      fileEl.value = ""; showFile();
      up.classList.remove("is-valid", "is-invalid");
      fileEl.focus();
    });
    const zone = up.querySelector<HTMLElement>(".upload__zone")!;
    ["dragenter", "dragover"].forEach(ev => on(zone, ev, e => { e.preventDefault(); up.classList.add("is-drag"); }));
    ["dragleave", "drop"].forEach(ev => on(zone, ev, e => { e.preventDefault(); up.classList.remove("is-drag"); }));
    on(zone, "drop", e => {
      const files = (e as DragEvent).dataTransfer?.files;
      if (!files?.length) return;
      const dt = new DataTransfer(); dt.items.add(files[0]);
      fileEl.files = dt.files;
      fileEl.dispatchEvent(new Event("change"));
    });

    /* ---- Submit ---- */
    const label = (el: HTMLSelectElement | null) => (el && el.selectedIndex > 0 ? el.options[el.selectedIndex].text : "");
    on(form, "submit", async e => {
      e.preventDefault();
      let firstBad: Ctl | null = null;
      fields.forEach(el => { el.dataset.touched = "1"; if (!paint(el) && !firstBad) firstBad = el; });
      if (firstBad) {
        const bad = firstBad as Ctl;
        (bad.type === "file" ? zone : bad).scrollIntoView({ behavior: "smooth", block: "center" });
        bad.focus({ preventScroll: true });
        return;
      }

      const btn = form.querySelector("[type=submit]")!;
      const data = new FormData(form);
      const w = wilayas.find(x => x.code === wilayaEl.value);
      data.set("wilaya", w ? `${w.code} - ${w.fr} (${w.ar})` : "");
      const L = tx.labels;

      if (!formEndpoint("cv")) {
        // Fallback: compose an e-mail; the visitor attaches the PDF themself
        const g = form.querySelector("[name=gender]:checked");
        const lines = [
          ...(pos ? [`${L.position}: ${pos.title}`, ""] : []),
          `${data.get("firstName")} ${data.get("lastName")}`,
          `${data.get("email")} — ${data.get("phone")}`,
          `${L.dob}: ${data.get("birthDate")}`,
          `${L.gender}: ${g ? g.nextElementSibling?.textContent : ""}`,
          `${L.marital}: ${label($<HTMLSelectElement>("maritalStatus"))}`,
          `${L.address}: ${data.get("commune")}, ${data.get("wilaya")}`,
          `${L.education}: ${label($<HTMLSelectElement>("education"))}`,
          `${L.specialty}: ${data.get("specialty")}`,
          `${L.job}: ${label($<HTMLSelectElement>("jobField"))}`,
          `${L.experience}: ${label($<HTMLSelectElement>("experience"))}`,
          "",
          data.get("message"),
        ];
        const subject = `${L.application}${pos ? ` (${pos.title})` : ""} — ${data.get("firstName")} ${data.get("lastName")}`;
        status.textContent = tx.opening;
        status.dataset.state = "ok";
        location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
        return;
      }

      btn.setAttribute("aria-busy", "true");
      status.textContent = ""; delete status.dataset.state;
      try {
        await submitForm("cv", data);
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
      } catch {
        status.textContent = tx.failed;
        status.dataset.state = "error";
      } finally {
        btn.removeAttribute("aria-busy");
      }
    });
    return () => offs.forEach(f => f());
  }, [wilayas, ar, email, positions, tx]);
  return null;
}
