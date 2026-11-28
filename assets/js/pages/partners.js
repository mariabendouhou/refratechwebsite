/* ==========================================================================
   HOME — partner logos from the Refratech catalogue (assets/js/data/partners.js)
   - Sector chips (All + 5 sectors) filter the scrolling logo strip.
   - Clicking a logo opens the client's details window, built like the
     catalogue's: title + subtitle, "Project overview" (designation /
     interventions) and a viewer with the site photo and certificate pages.
   All texts come from the catalogue data in the active language (RT_LANG),
   so this section is excluded from the page translator (translate="no").
   ========================================================================== */
(() => {
  const data = window.PARTNERS || [];
  const root = document.getElementById("partners");
  const dlg = document.getElementById("partner-dialog");
  if (!root || !data.length) return;

  const lang = ["en", "fr", "ar"].includes(window.RT_LANG) ? window.RT_LANG : "en";
  const L = c => c[lang] || c.en;
  const UI = (window.PARTNER_UI || {})[lang] || { prev: "Previous image", next: "Next image", close: "Close" };
  const SECTORS = (window.PARTNER_SECTORS || {})[lang] || {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- sector chips ---------- */
  const chipsEl = root.querySelector(".partners__filters");
  const order = ["all", "cement", "oil", "gypsum", "steel", "others"];
  const count = s => s === "all" ? data.length : data.filter(c => c.sector === s).length;
  chipsEl.innerHTML = order.filter(s => count(s)).map(s => `
    <button class="pchip" type="button" data-sector="${s}" aria-pressed="${s === "all"}">
      ${esc(SECTORS[s] || s)}<span class="pchip__count">${String(count(s)).padStart(2, "0")}</span>
    </button>`).join("");

  /* ---------- logo strip (rendered twice for a seamless loop) ---------- */
  const marquee = root.querySelector(".marquee");
  const card = (c, hidden) => {
    const v = L(c).variant;
    return `<li><button class="logo-card" type="button" data-slug="${c.slug}" ${hidden ? 'tabindex="-1" aria-hidden="true"' : `aria-haspopup="dialog" aria-label="${esc(c.company + (v ? " · " + v : ""))}"`}>
      <span class="logo-card__img"><img src="${c.logo}" alt="" loading="lazy" decoding="async"></span>
      ${v ? `<span class="logo-card__variant">${esc(v)}</span>` : ""}
    </button></li>`;
  };
  const render = sector => {
    const list = sector === "all" ? data : data.filter(c => c.sector === sector);
    // short lists don't need to scroll: show them centred and still
    const still = list.length < 7;
    marquee.classList.toggle("is-still", still);
    marquee.style.setProperty("--marquee-dur", Math.max(30, list.length * 3.2) + "s");
    marquee.innerHTML =
      `<ul class="marquee__list">${list.map(c => card(c, false)).join("")}</ul>` +
      (still ? "" : `<ul class="marquee__list" aria-hidden="true">${list.map(c => card(c, true)).join("")}</ul>`);
    if (!reduce) marquee.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-out" });
  };
  chipsEl.addEventListener("click", e => {
    const b = e.target.closest(".pchip"); if (!b) return;
    chipsEl.querySelectorAll(".pchip").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    render(b.dataset.sector);
  });
  render("all");

  /* ---------- details window ---------- */
  if (!dlg) return;
  /* Project descriptions live in data/projects.js (same source as the Projects
     page): slug -> project name -> localized description. */
  const CATALOGUE = window.PROJECT_CATALOGUE || {};
  const NAME_BY_SLUG = {};
  for (const [name, s] of Object.entries(CATALOGUE)) NAME_BY_SLUG[s] = name;
  const projectDesc = slug => {
    const name = NAME_BY_SLUG[slug];
    if (!name) return null;
    const p = (window.PROJECTS || []).flatMap(sec => sec.projects).find(pr => pr.name === name);
    if (!p) return null;
    if (lang === "ar" && p.descAr) return p.descAr;
    if (lang === "fr" && p.descFr) return p.descFr;
    if (lang === "en" && p.descEn) return p.descEn;
    return p.desc || null;
  };
  const $ = s => dlg.querySelector(s);
  const track = $(".cat-dialog__track");
  const status = $(".cat-dialog__status");
  const prev = $(".cat-dialog__prev"), next = $(".cat-dialog__next");
  prev.setAttribute("aria-label", UI.prev); next.setAttribute("aria-label", UI.next);
  $(".cat-dialog__close").setAttribute("aria-label", UI.close);
  let pos = 0, total = 0;

  const go = i => {
    pos = Math.max(0, Math.min(total - 1, i));
    track.style.transform = `translateX(${(document.documentElement.dir === "rtl" ? 1 : -1) * pos * 100}%)`;
    status.textContent = total ? `${pos + 1} / ${total}` : "";
    prev.disabled = pos === 0; next.disabled = pos >= total - 1;
    [...track.children].forEach((s, k) => s.setAttribute("aria-hidden", String(k !== pos)));
  };

  const open = slug => {
    const c = data.find(x => x.slug === slug); if (!c) return;
    const x = L(c);
    $(".cat-dialog__title").innerHTML = `${esc(x.title)}${x.sub ? `<span>${esc(x.sub)}</span>` : ""}`;
    $(".cat-dialog__eyebrow").textContent = x.eyebrow || "";
    /* Same description as the Projects page (data/projects.js), localized;
       falls back to the catalogue fields when the client has no project entry. */
    const pdesc = projectDesc(slug);
    $(".cat-dialog__desc").innerHTML = pdesc != null
      ? `<span class="cat-dialog__value cat-dialog__value--project">${esc(pdesc)}</span>`
      : x.fields.length
      ? x.fields.map(f => `<span class="cat-dialog__label">${esc(f.label)}</span><span class="cat-dialog__value"${f.lang ? ` lang="${f.lang}"` : ""}${f.dir ? ` dir="${f.dir}"` : ""}>${esc(f.value)}</span>`).join("")
      : esc(x.plain || "");
    /* Photos from the Projects page (data/projects.js "images") — the same
       photos the project description window shows on the Projects page,
       now also in this window. */
    const pname = NAME_BY_SLUG[slug];
    const proj = pname && (window.PROJECTS || []).flatMap(sec => sec.projects).find(pr => pr.name === pname);
    const photoCaption = { en: "Project photo · REFRATECH", fr: "Photo du projet · REFRATECH", ar: "صورة المشروع · REFRATECH" }[lang];
    const slides = x.slides.filter(s => s.kind !== "empty" || !proj || !proj.images.length);
    if (proj && proj.images.length) {
      proj.images.forEach(u => slides.push({ kind: "site", src: MEDIA + u, alt: proj.name, caption: photoCaption }));
    }
    track.innerHTML = slides.map(s => s.kind === "empty"
      ? `<p class="cat-slide cat-slide--empty">${esc(s.text)}</p>`
      : `<figure class="cat-slide cat-slide--${s.kind}" style="--slide-image:url('${new URL(s.src, location.href).href}')">
           <img src="${s.src}" alt="${esc(s.alt)}" loading="lazy" decoding="async">
           <figcaption>${esc(s.caption)}</figcaption>
         </figure>`).join("");
    total = slides.filter(s => s.kind !== "empty").length;
    dlg.classList.toggle("is-empty", !total);
    track.style.transition = "none"; go(0); track.offsetWidth; track.style.transition = "";
    dlg.showModal();
  };

  marquee.addEventListener("click", e => {
    const b = e.target.closest(".logo-card");
    if (b) open(b.dataset.slug);
  });
  prev.addEventListener("click", () => go(pos - 1));
  next.addEventListener("click", () => go(pos + 1));
  $(".cat-dialog__close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", e => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowRight") go(pos + (rtl ? -1 : 1));
    if (e.key === "ArrowLeft") go(pos + (rtl ? 1 : -1));
  });
  let x0 = null;                                         // swipe on touch screens
  track.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(pos + ((dx < 0) !== (document.documentElement.dir === "rtl") ? 1 : -1));
  });
})();
