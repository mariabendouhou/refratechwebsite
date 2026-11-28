/* ==========================================================================
   PROJECTS PAGE — renders window.PROJECTS (assets/js/data/projects.js)
   - Sector filter chips (All + 4 sectors), synced with the URL hash (#cement …)
     so "See Projects" links from the Industries page open the right sector.
   - Client cards (grayscale logo → color on hover) open a dialog with the
     full project description and photo gallery.
   ========================================================================== */
(() => {
  const data = window.PROJECTS || [];
  const root = document.getElementById("project-groups");
  const chipsEl = document.getElementById("project-filters");
  const dlg = document.getElementById("project-dialog");
  if (!root || !chipsEl) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const src = path => MEDIA + path; // MEDIA comes from layout.js
  /* Cards use a 480px thumbnail (tools/make_logo_thumbs.py): the full logos are up to
     1600px wide and 74 of them decode to ~300 MB, so phones left them blank. SVGs
     stay as they are; the dialog keeps the full image. */
  const thumb = path => /\.(webp|png|jpe?g)$/i.test(path) ? path.replace(/([^/]+)\.\w+$/, "thumbs/$1.webp") : path;
  const pageLang = ["en", "fr", "ar"].includes(window.RT_LANG) ? window.RT_LANG : "en";
  /* Localized project title (nameFr/nameEn when present); internal key stays p.name. */
  const displayName = p => (pageLang === "fr" && p.nameFr) ? p.nameFr : (pageLang === "en" && p.nameEn) ? p.nameEn : p.name;
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const CAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
  const total = data.reduce((n, s) => n + s.projects.length, 0);

  /* ---- Filter chips ---- */
  chipsEl.innerHTML =
    `<button class="chip" type="button" data-filter="all" aria-pressed="true">All <span class="chip__count">${total}</span></button>` +
    data.map(s => `
      <button class="chip" type="button" data-filter="${s.id}" aria-pressed="false">
        <img src="${src(s.icon)}" alt="">${esc(s.title)} <span class="chip__count">${s.projects.length}</span>
      </button>`).join("");

  /* ---- Sector groups + client cards ---- */
  root.innerHTML = data.map(s => `
    <section class="sector" id="sector-${s.id}" data-sector="${s.id}" aria-labelledby="sector-${s.id}-t">
      <header class="sector__head">
        <span class="sector__icon"><img src="${src(s.icon)}" alt=""></span>
        <h2 class="sector__title" id="sector-${s.id}-t">${esc(s.title)}</h2>
        <span class="sector__count" aria-hidden="true">${String(s.projects.length).padStart(2, "0")}</span>
      </header>
      <ul class="clients">
        ${s.projects.map((p, i) => `
          <li>
            <button class="client" type="button" data-sector="${s.id}" data-index="${i}" style="--i:${i % 12}" aria-haspopup="dialog">
              ${p.images.length ? `<span class="client__photos" aria-label="${p.images.length} photos">${CAMERA}${p.images.length}</span>` : ""}
              <span class="client__logo"><img src="${src(thumb(p.logo))}" data-full="${src(p.logo)}" alt="" loading="eager" onerror="if(this.dataset.full){this.src=this.dataset.full;this.dataset.full=''}else{this.onerror=null;this.src='${MEDIA}media/refratech.svg'}"></span>
              <span class="client__body"><span class="client__name">${esc(displayName(p))}</span><span class="client__arrow">${ARROW}</span></span>
            </button>
          </li>`).join("")}
      </ul>
    </section>`).join("");

  /* ---- Filtering ---- */
  const sectors = [...root.querySelectorAll(".sector")];
  const chips = [...chipsEl.querySelectorAll(".chip")];
  /* Smooth re-arrangement (assets/js/flip.js): cards of sectors that disappear fade
     out, the ones that stay glide to their new place, newly shown ones rise in. */
  const flipItems = () => [...root.querySelectorAll(".sector__head, .client")];
  const flipKey = el => el.classList.contains("client")
    ? `${el.dataset.sector}-${el.dataset.index}` : `h-${el.closest(".sector").dataset.sector}`;
  let run = 0;

  const applyFilter = async (id, { scroll = false, animate = false } = {}) => {
    if (!data.some(s => s.id === id)) id = "all";
    const my = ++run;
    chips.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.filter === id)));
    const willHide = sec => id !== "all" && sec.dataset.sector !== id;
    const flip = animate && window.RTFlip;
    let before;
    if (flip) {
      before = RTFlip.snap(flipItems(), flipKey);
      const leaving = sectors.filter(sec => !sec.hidden && willHide(sec))
        .flatMap(sec => [...sec.querySelectorAll(".sector__head, .client")]);
      await RTFlip.leave(leaving);
      if (my !== run) return;                               // a newer click took over
      leaving.forEach(el => el.getAnimations().forEach(a => a.cancel()));
    }
    sectors.forEach(sec => { sec.hidden = willHide(sec); });
    if (flip) RTFlip.play(flipItems(), flipKey, before);
    const active = chipsEl.querySelector('[aria-pressed="true"]');
    if (chipsEl.scrollWidth > chipsEl.clientWidth) chipsEl.scrollLeft = active.offsetLeft - chipsEl.offsetLeft - 16; // instant: a smooth scroll here gets cancelled by the page scroll
    if (scroll) {
      const top = root.getBoundingClientRect().top + window.scrollY - 200;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
    }
  };
  chips.forEach(c => c.addEventListener("click", () => {
    const id = c.dataset.filter;
    history.replaceState(null, "", id === "all" ? location.pathname + location.search : "#" + id);
    applyFilter(id, { scroll: true, animate: true });
  }));
  applyFilter(location.hash.slice(1));
  window.addEventListener("hashchange", () => applyFilter(location.hash.slice(1), { scroll: true, animate: true }));

  /* ---- Project dialog ---- */
  if (!dlg) return;

  /* "Project overview" from the Refratech catalogue — the same texts as the home page
     client window (data/partners.js). Project name (live site, EN) -> catalogue client. */
  const CATALOGUE = window.PROJECT_CATALOGUE || {};
  const lang = ["en", "fr", "ar"].includes(window.RT_LANG) ? window.RT_LANG : "en";
  const overview = dlg.querySelector(".project__overview");
  const showOverview = name => {
    const c = (window.PARTNERS || []).find(x => x.slug === CATALOGUE[name]);
    const x = c && (c[lang] || c.en);
    overview.hidden = !x || (!x.fields.length && !x.plain);
    if (overview.hidden) return;
    overview.querySelector(".project__eyebrow").textContent = x.eyebrow || "";
    overview.querySelector(".project__fields").innerHTML = x.fields.length
      ? x.fields.map(f => `<span class="project__label">${esc(f.label)}</span><span class="project__value"${f.lang ? ` lang="${f.lang}"` : ""}${f.dir ? ` dir="${f.dir}"` : ""}>${esc(f.value)}</span>`).join("")
      : `<span class="project__value">${esc(x.plain)}</span>`;
  };
  /* Image viewer built like the home page catalogue window: dark pane,
     sliding track, prev/next round buttons + counter. */
  const media = dlg.querySelector(".project__media");
  const track = dlg.querySelector(".project__track");
  const status = dlg.querySelector(".project__status");
  const prev = dlg.querySelector(".project__prev");
  const next = dlg.querySelector(".project__next");
  let pos = 0, slideTotal = 0;
  const go = i => {
    pos = Math.max(0, Math.min(slideTotal - 1, i));
    track.style.transform = `translateX(${(document.documentElement.dir === "rtl" ? 1 : -1) * pos * 100}%)`;
    status.textContent = slideTotal ? `${pos + 1} / ${slideTotal}` : "";
    prev.disabled = pos === 0;
    next.disabled = pos >= slideTotal - 1;
    [...track.children].forEach((s, k) => s.setAttribute("aria-hidden", String(k !== pos)));
  };

  /* Caption overlay sits on the bottom edge of the RENDERED picture (object-fit: contain
     leaves a letterbox whose size depends on each image's aspect ratio). */
  const placeCaption = fig => {
    const img = fig.querySelector("img"), cap = fig.querySelector("figcaption");
    if (!cap || !img || !img.naturalWidth || !fig.clientWidth) return;
    const cs = getComputedStyle(img);
    const pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight);
    const pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
    const bw = img.clientWidth - pl - pr, bh = img.clientHeight - pt - pb;      // content box
    const k = Math.min(bw / img.naturalWidth, bh / img.naturalHeight);
    let w = img.naturalWidth * k, left = img.offsetLeft + pl + (bw - w) / 2;
    const h = img.naturalHeight * k, top = img.offsetTop + pt + (bh - h) / 2;
    if (w < 300) { left = 0; w = fig.clientWidth; }                             // very narrow scans: full width
    fig.style.setProperty("--cap-l", Math.max(0, left).toFixed(1) + "px");
    fig.style.setProperty("--cap-r", Math.max(0, fig.clientWidth - left - w).toFixed(1) + "px");
    fig.style.setProperty("--cap-b", Math.max(0, fig.clientHeight - top - h).toFixed(1) + "px");
  };
  const placeCaptions = () => track.querySelectorAll(".project__slide").forEach(placeCaption);
  track.addEventListener("load", e => { if (e.target.tagName === "IMG") placeCaption(e.target.closest(".project__slide")); }, true);
  if ("ResizeObserver" in window) new ResizeObserver(placeCaptions).observe(dlg.querySelector(".project__viewport"));

  root.addEventListener("click", e => {
    const card = e.target.closest(".client");
    if (!card) return;
    const s = data.find(x => x.id === card.dataset.sector);
    const p = s.projects[+card.dataset.index];

    dlg.querySelector(".project__sector").innerHTML = `<img src="${src(s.icon)}" alt="">${esc(s.title)}`;
    dlg.querySelector(".project__name").textContent = displayName(p);
    /* Localized client description: Arabic (descAr), French (descFr) and English
       (descEn) are the same client-supplied text; falls back to the standard
       description (auto-translated by the i18n dictionary) when absent. */
    const localizedDesc = (lang === "ar" && p.descAr) ? p.descAr
      : (lang === "fr" && p.descFr) ? p.descFr
      : (lang === "en" && p.descEn) ? p.descEn : p.desc;
    dlg.querySelector(".project__desc").textContent = localizedDesc;
    showOverview(p.name);

    /* the home page's project-description window (data/partners.js) also carries
       photos (site picture, catalogue pages) → they lead the viewer in the SAME
       order as the home window, followed by the logo and the project photos. */
    let gallery = [{ url: src(p.logo), photo: false, alt: p.name }, ...p.images.map(u => ({ url: src(u), photo: true, alt: p.name }))];
    const mapped = CATALOGUE[p.name] && (window.PARTNERS || []).find(x => x.slug === CATALOGUE[p.name]);
    const xs = mapped && (mapped[lang] || mapped.en);
    const partnerSlides = [];
    if (xs) (xs.slides || []).forEach(sl => {
      if (sl.kind !== "empty" && !gallery.some(g => g.url === sl.src)) partnerSlides.push({ url: sl.src, photo: true, cert: sl.kind === "certificate" || sl.kind === "page", alt: sl.alt || p.name, caption: sl.caption || "" });
    });
    gallery = [...partnerSlides, ...gallery];

    track.innerHTML = gallery.map(g => `
      <figure class="project__slide${g.photo ? (g.cert ? " project__slide--certificate" : " project__slide--photo") : " project__slide--logo"}" style="--slide-image:url('${new URL(g.url, location.href).href}')">
        <img src="${g.url}" alt="${esc(g.alt || "")}" loading="lazy" decoding="async">
        ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}
      </figure>`).join("");
    slideTotal = gallery.length;
    media.classList.toggle("is-single", slideTotal < 2);
    track.style.transition = "none"; go(0); track.offsetWidth; track.style.transition = "";
    dlg.showModal();
    placeCaptions();
  });
  prev.addEventListener("click", () => go(pos - 1));
  next.addEventListener("click", () => go(pos + 1));
  dlg.addEventListener("keydown", e => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowRight") go(pos + (rtl ? -1 : 1));
    if (e.key === "ArrowLeft") go(pos + (rtl ? 1 : -1));
  });
  let x0 = null; // swipe on touch screens
  track.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(pos + ((dx < 0) !== (document.documentElement.dir === "rtl") ? 1 : -1));
  });
  dlg.querySelector(".detail__close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
})();
