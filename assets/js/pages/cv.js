/* ==========================================================================
   CV PAGE — application form
   - Wilaya / commune selects filled from window.WILAYAS (data/wilayas.js):
     69 wilayas, 1541 communes, names in Arabic on the Arabic page, else French.
   - Same validation behaviour as the contact form (on blur, then live).
   - PDF drop zone: click or drag & drop, PDF only, 5 MB max.
   - FORM_ENDPOINT: server URL that receives the form (POST, multipart FormData,
     CV file in the "cv" field). While empty, a valid form opens the visitor's
     e-mail app with the details pre-filled and asks them to attach the CV.
   ========================================================================== */
(() => {
  const FORM_ENDPOINT = "";                              // TODO: backend URL
  const CV_EMAIL = "commercial@refratechalgerie.com";    // TODO: HR address
  const MAX_MB = 5;

  const form = document.getElementById("cvForm");
  if (!form) return;
  const t = s => (window.t ? window.t(s) : s);
  const ar = (window.RT_LANG || document.documentElement.lang) === "ar";
  const status = document.getElementById("form-status");

  /* ---- Wilaya → commune ---- */
  const wilayaEl = form.wilaya, communeEl = form.commune;
  const W = window.WILAYAS || [];
  const name = x => (ar ? x.ar : x.fr);
  const opt = (value, text) => { const o = document.createElement("option"); o.value = value; o.textContent = text; return o; };

  wilayaEl.firstElementChild.textContent = t("Select your wilaya");
  W.forEach(w => wilayaEl.append(opt(w.code, `${w.code} - ${name(w)}`)));

  const fillCommunes = () => {
    const w = W.find(x => x.code === wilayaEl.value);
    communeEl.replaceChildren(opt("", t(w ? "Select your commune" : "Select a wilaya first")));
    if (w) {
      const list = w.c.map(c => (ar ? c[1] : c[0]));
      list.sort((a, b) => a.localeCompare(b, ar ? "ar" : "fr"));
      list.forEach(c => communeEl.append(opt(c, c)));
    }
    communeEl.disabled = !w;
    const wrap = communeEl.closest(".field");
    wrap.classList.remove("is-valid", "is-invalid");
    delete communeEl.dataset.touched;
  };
  fillCommunes();                                         // translated placeholder (selects are translate="no")
  wilayaEl.addEventListener("change", fillCommunes);

  /* ---- Birth date: between 16 and 75 years old ---- */
  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  const yearsAgo = n => new Date(today.getFullYear() - n, today.getMonth(), today.getDate());
  form.birthDate.max = iso(yearsAgo(16));
  form.birthDate.min = iso(yearsAgo(75));

  /* ---- Validation ---- */
  const MSG = {
    required: "This field is required.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    date: "Please enter a valid date of birth.",
    choose: "Please select an option.",
    pdf: "Please upload your CV as a PDF file.",
    size: "The file is too large (5 MB maximum).",
    consent: "Please accept the processing of your personal data.",
  };
  const fileEl = form.cv;
  const check = el => {
    if (el.type === "radio") return form.querySelector(`[name="${el.name}"]:checked`) ? "" : MSG.choose;
    if (el.type === "checkbox") return el.checked ? "" : MSG.consent;
    if (el.type === "file") {
      const f = el.files[0];
      if (!f) return MSG.pdf;
      if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") return MSG.pdf;
      if (f.size > MAX_MB * 1024 * 1024) return MSG.size;
      return "";
    }
    const v = el.value.trim();
    if (el.required && !v) return el.tagName === "SELECT" ? MSG.choose : MSG.required;
    if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return MSG.email;
    if (el.type === "tel" && v && !/^\+?[\d\s().-]{9,}$/.test(v)) return MSG.phone;
    if (el.type === "date" && v && ((el.min && v < el.min) || (el.max && v > el.max))) return MSG.date;
    return "";
  };
  const paint = el => {
    const wrap = el.closest(".field");
    const err = check(el);
    const out = wrap.querySelector(".field__error");
    const filled = el.type === "radio" || el.type === "checkbox" || el.type === "file" ? !err : el.value.trim() !== "";
    wrap.classList.toggle("is-invalid", !!err);
    wrap.classList.toggle("is-valid", !err && filled);
    el.setAttribute("aria-invalid", String(!!err));
    if (out) out.textContent = err ? t(err) : "";
    return !err;
  };

  // one element per field to validate (first radio of a group stands for the group)
  const fields = [...form.querySelectorAll(".field__control, [type=radio][required], [type=checkbox][required], [type=file]")]
    .filter(el => !el.disabled || el === communeEl);
  fields.forEach(el => {
    const group = el.type === "radio" ? [...form.querySelectorAll(`[name="${el.name}"]`)] : [el];
    group.forEach(g => {
      g.addEventListener("blur", () => { if (g.type !== "radio") { el.dataset.touched = "1"; paint(el); } });
      g.addEventListener("input", () => { if (el.dataset.touched) paint(el); });
      g.addEventListener("change", () => { el.dataset.touched = "1"; paint(el); });
    });
  });

  /* ---- PDF drop zone ---- */
  const up = fileEl.closest(".upload");
  const box = up.querySelector(".upload__file");
  const fmt = b => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
  const showFile = () => {
    const f = fileEl.files[0];
    const ok = f && !check(fileEl);
    up.classList.toggle("has-file", !!ok);
    box.hidden = !ok;
    if (ok) {
      box.querySelector(".upload__name").textContent = f.name;
      box.querySelector(".upload__size").textContent = fmt(f.size);
    }
  };
  fileEl.addEventListener("change", showFile);
  box.querySelector(".upload__remove").addEventListener("click", () => {
    fileEl.value = ""; showFile();
    up.classList.remove("is-valid", "is-invalid");
    fileEl.focus();
  });
  const zone = up.querySelector(".upload__zone");
  ["dragenter", "dragover"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); up.classList.add("is-drag"); }));
  ["dragleave", "drop"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); up.classList.remove("is-drag"); }));
  zone.addEventListener("drop", e => {
    if (!e.dataTransfer.files.length) return;
    const dt = new DataTransfer(); dt.items.add(e.dataTransfer.files[0]);
    fileEl.files = dt.files;
    fileEl.dispatchEvent(new Event("change"));
  });

  /* ---- Submit ---- */
  const label = el => (el && el.selectedIndex > 0 ? el.options[el.selectedIndex].text : "");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    let firstBad = null;
    fields.forEach(el => { el.dataset.touched = "1"; if (!paint(el) && !firstBad) firstBad = el; });
    if (firstBad) {
      (firstBad.type === "file" ? zone : firstBad).scrollIntoView({ behavior: "smooth", block: "center" });
      firstBad.focus({ preventScroll: true });
      return;
    }

    const btn = form.querySelector("[type=submit]");
    const data = new FormData(form);
    const w = W.find(x => x.code === wilayaEl.value);
    data.set("wilaya", w ? `${w.code} - ${w.fr} (${w.ar})` : "");

    if (!FORM_ENDPOINT) {
      // Fallback: compose an e-mail; the visitor attaches the PDF themself
      const g = form.querySelector("[name=gender]:checked");
      const lines = [
        `${data.get("firstName")} ${data.get("lastName")}`,
        `${data.get("email")} — ${data.get("phone")}`,
        `${t("Date of Birth")}: ${data.get("birthDate")}`,
        `${t("Gender")}: ${g ? g.nextElementSibling.textContent : ""}`,
        `${t("Marital Status")}: ${label(form.maritalStatus)}`,
        `${t("Address")}: ${data.get("commune")}, ${data.get("wilaya")}`,
        `${t("Education Level")}: ${label(form.education)}`,
        `${t("Specialty / Diploma")}: ${data.get("specialty")}`,
        `${t("Job / Function")}: ${label(form.jobField)}`,
        `${t("Professional Experience")}: ${label(form.experience)}`,
        "",
        data.get("message"),
      ];
      const subject = `${t("Application")} — ${data.get("firstName")} ${data.get("lastName")}`;
      status.textContent = t("Your e-mail app is opening: please attach your CV (PDF) before sending.");
      status.dataset.state = "ok";
      location.href = `mailto:${CV_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
      return;
    }

    btn.setAttribute("aria-busy", "true");
    status.textContent = ""; delete status.dataset.state;
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      form.closest(".form-card").innerHTML = `
        <div class="cv-done" role="status">
          <span class="cv-done__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>
          <h2>Thank you!</h2>
          <p>Your application has been sent. Our HR team will contact you if your profile matches one of our positions.</p>
        </div>`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      status.textContent = t("Sending failed. Please try again or contact us by e-mail.");
      status.dataset.state = "error";
    } finally {
      btn.removeAttribute("aria-busy");
    }
  });
})();
