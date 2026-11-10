/* ==========================================================================
   CONTACT PAGE — form validation + submission
   - Validates on blur (after first interaction) and on submit; sets
     .is-valid / .is-invalid, aria-invalid and the error message.
   - FORM_ENDPOINT: set this to the server URL that receives the form
     (POST, FormData). While empty, a valid form opens the visitor's e-mail
     app with the message pre-filled (fallback, nothing is lost).
   ========================================================================== */
(() => {
  const FORM_ENDPOINT = "";                              // TODO: backend URL
  const FALLBACK_EMAIL = "commercial@refratechalgerie.com";

  /* Validation messages — NEW wording (not on the live site), please review. */
  const MSG = {
    required: "This field is required.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    sent: "Thank you! Your message has been sent.",
    failed: "Sending failed. Please try again or contact us by e-mail.",
  };

  const form = document.getElementById("contactForm");
  if (!form) return;
  const status = document.getElementById("form-status");
  const fields = [...form.querySelectorAll(".field__control")];

  const check = el => {
    const v = el.value.trim();
    if (el.required && !v) return MSG.required;
    if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return MSG.email;
    if (el.type === "tel" && v && !/^[+()\d\s.-]{6,}$/.test(v)) return MSG.phone;
    return "";
  };

  const paint = el => {
    const wrap = el.closest(".field");
    const err = check(el);
    const out = wrap.querySelector(".field__error");
    wrap.classList.toggle("is-invalid", !!err);
    wrap.classList.toggle("is-valid", !err && el.value.trim() !== "");
    el.setAttribute("aria-invalid", String(!!err));
    if (out) out.textContent = err;
    return !err;
  };

  fields.forEach(el => {
    el.addEventListener("blur", () => { el.dataset.touched = "1"; paint(el); });
    el.addEventListener("input", () => { if (el.dataset.touched) paint(el); });
    el.addEventListener("change", () => { if (el.tagName === "SELECT") paint(el); });
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    let firstBad = null;
    fields.forEach(el => { el.dataset.touched = "1"; if (!paint(el) && !firstBad) firstBad = el; });
    if (firstBad) { firstBad.focus(); return; }

    const btn = form.querySelector("[type=submit]");
    const data = new FormData(form);

    if (!FORM_ENDPOINT) {
      // Fallback: compose an e-mail with the form content
      const industry = form.industry.selectedIndex > 0 ? form.industry.options[form.industry.selectedIndex].text : "";
      const product = form.product ? (form.product.selectedIndex > 0 ? form.product.options[form.product.selectedIndex].text : "") : "";
      const subjectBase = product ? `Quote request — ${product}` : (data.get("subject") || "");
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
      location.href = `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(subjectBase)}&body=${encodeURIComponent(lines.join("\n"))}`;
      return;
    }

    btn.setAttribute("aria-busy", "true");
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", body: data });
      if (!res.ok) throw new Error(res.status);
      status.textContent = MSG.sent; status.dataset.state = "ok";
      form.reset();
      fields.forEach(el => { delete el.dataset.touched; el.closest(".field").classList.remove("is-valid", "is-invalid"); });
    } catch {
      status.textContent = MSG.failed; status.dataset.state = "error";
    } finally {
      btn.removeAttribute("aria-busy");
    }
  });
})();
