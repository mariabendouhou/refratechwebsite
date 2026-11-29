"use client";

import { useEffect } from "react";
import { formEndpoint, submitForm } from "@/services/forms";

export type ContactMessages = { required: string; email: string; phone: string; sent: string; failed: string };

/* ==========================================================================
   CONTACT — validation + submission (port of assets/js/pages/contact.js),
   attached to the server-rendered #contactForm (progressive enhancement: the
   markup and its translations stay on the server).
   - Validates on blur (after first interaction) and on submit; sets
     .is-valid / .is-invalid, aria-invalid and the error message.
   - Sends through services/forms.ts; with no API configured, a valid form
     opens the visitor's e-mail app with the message pre-filled.
   ========================================================================== */
export default function ContactForm({ msg, fallbackEmail }: { msg: ContactMessages; fallbackEmail: string }) {
  useEffect(() => {
    const form = document.getElementById("contactForm") as HTMLFormElement | null;
    if (!form) return;
    const status = document.getElementById("form-status") as HTMLElement;
    const fields = [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(".field__control")];

    const check = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      if (el.closest<HTMLElement>(".field")?.hidden) return "";   // the "Other subject" text while "Quote request" is chosen
      const v = el.value.trim();
      if (el.required && !v) return msg.required;
      if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return msg.email;
      if (el.type === "tel" && v && !/^[+()\d\s.-]{6,}$/.test(v)) return msg.phone;
      return "";
    };
    const paint = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      const wrap = el.closest(".field")!;
      const err = check(el);
      const out = wrap.querySelector(".field__error");
      wrap.classList.toggle("is-invalid", !!err);
      wrap.classList.toggle("is-valid", !err && el.value.trim() !== "");
      el.setAttribute("aria-invalid", String(!!err));
      if (out) out.textContent = err;
      return !err;
    };

    const offs: (() => void)[] = [];
    const on = (el: EventTarget, ev: string, fn: EventListener) => { el.addEventListener(ev, fn); offs.push(() => el.removeEventListener(ev, fn)); };
    /* Subject: "Other subject" reveals a required text field; "Quote request" needs nothing more */
    const topic = form.elements.namedItem("topic") as HTMLSelectElement | null;
    const subjectField = document.getElementById("subject-field");
    const subjectInput = subjectField?.querySelector<HTMLInputElement>(".field__control") ?? null;
    const syncTopic = () => {
      if (!topic || !subjectField || !subjectInput) return;
      const other = topic.value === "other";
      subjectField.hidden = !other;
      subjectInput.required = other;
      if (!other) {
        delete subjectInput.dataset.touched;
        subjectField.classList.remove("is-valid", "is-invalid");
        subjectInput.removeAttribute("aria-invalid");
      }
    };
    if (topic) { syncTopic(); on(topic, "change", syncTopic); }

    fields.forEach(el => {
      on(el, "blur", () => { el.dataset.touched = "1"; paint(el); });
      on(el, "input", () => { if (el.dataset.touched) paint(el); });
      on(el, "change", () => { if (el.tagName === "SELECT") paint(el); });
    });

    on(form, "submit", async e => {
      e.preventDefault();
      let firstBad: HTMLElement | null = null;
      fields.forEach(el => { el.dataset.touched = "1"; if (!paint(el) && !firstBad) firstBad = el; });
      if (firstBad) { (firstBad as HTMLElement).focus(); return; }

      const btn = form.querySelector("[type=submit]")!;
      const data = new FormData(form);
      const sel = (name: string) => form.elements.namedItem(name) as HTMLSelectElement | null;

      if (!formEndpoint("contact")) {
        // Fallback: compose an e-mail with the form content
        const industryEl = sel("industry"), productEl = sel("product");
        const industry = industryEl && industryEl.selectedIndex > 0 ? industryEl.options[industryEl.selectedIndex].text : "";
        const product = productEl && productEl.selectedIndex > 0 ? productEl.options[productEl.selectedIndex].text : "";
        const topicText = topic && topic.selectedIndex > 0 ? topic.options[topic.selectedIndex].text : "";
        const subjectBase = topic?.value === "other"
          ? String(data.get("subject") || "")
          : [topicText, product].filter(Boolean).join(" — ");
        const lines = [
          `${data.get("firstName")} ${data.get("lastName")}`,
          data.get("email"),
          data.get("phone"),
          [data.get("company"), data.get("position")].filter(Boolean).join(" — "),
          product ? `Product / Service: ${product}` : "",
          industry,
          "",
          data.get("message"),
        ].filter((l, i) => l || i === 7);
        location.href = `mailto:${fallbackEmail}?subject=${encodeURIComponent(subjectBase)}&body=${encodeURIComponent(lines.join("\n"))}`;
        return;
      }

      btn.setAttribute("aria-busy", "true");
      try {
        await submitForm("contact", data);
        status.textContent = msg.sent; status.dataset.state = "ok";
        form.reset();
        syncTopic();
        fields.forEach(el => { delete el.dataset.touched; el.closest(".field")!.classList.remove("is-valid", "is-invalid"); });
      } catch {
        status.textContent = msg.failed; status.dataset.state = "error";
      } finally {
        btn.removeAttribute("aria-busy");
      }
    });
    return () => offs.forEach(f => f());
  }, [msg, fallbackEmail]);
  return null;
}
