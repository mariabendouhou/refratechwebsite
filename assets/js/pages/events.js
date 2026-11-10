/* ==========================================================================
   EVENTS PAGE — renders window.EVENTS (assets/js/data/events.js)
   - Newest first; all cards keep the same size (uniform grid).
   - Year filter chips (years come from the event dates), synced with #year.
   - Lightbox dialog: cover + extra photos, prev/next, thumbnails,
     keyboard arrows, swipe on touch, full description.
   ========================================================================== */
(() => {
  const events = (window.EVENTS || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  const grid = document.getElementById("event-grid");
  const chipsEl = document.getElementById("event-filters");
  const dlg = document.getElementById("event-dialog");
  if (!grid || !chipsEl) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const src = path => encodeURI(MEDIA + path); // MEDIA comes from layout.js; some event paths contain spaces
  const ICON = {
    pin:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    cal:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    arrow:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };
  const year = e => e.date.slice(0, 4);
  const years = [...new Set(events.map(year))];

  /* ---- Year chips ---- */
  chipsEl.innerHTML =
    `<button class="chip" type="button" data-filter="all" aria-pressed="true">All <span class="chip__count">${events.length}</span></button>` +
    years.map(y => `<button class="chip" type="button" data-filter="${y}" aria-pressed="false">${y} <span class="chip__count">${events.filter(e => year(e) === y).length}</span></button>`).join("");

  /* ---- Cards ---- */
  const render = filter => {
    const list = filter === "all" ? events : events.filter(e => year(e) === filter);
    grid.innerHTML = list.map((e, i) => {
      const n = 1 + e.images.length;
      return `
      <li>
        <button class="event" type="button" data-idx="${events.indexOf(e)}" style="--i:${i}" aria-haspopup="dialog">
          <span class="event__media">
            <img src="${src(e.image)}" alt="${esc(e.title)}" loading="${i < 4 ? "eager" : "lazy"}">
            <span class="event__date">${esc(e.date)}</span>
            ${n > 1 ? `<span class="event__photos" aria-label="${n} photos">${ICON.camera}${n}</span>` : ""}
          </span>
          <span class="event__body">
            <span class="event__title">${esc(e.title)}</span>
            <span class="event__loc">${ICON.pin}${esc(e.location)}</span>
            <span class="event__excerpt">${esc(e.desc)}</span>
            <span class="event__more">View Details ${ICON.arrow}</span>
          </span>
        </button>
      </li>`;
    }).join("");
  };

  const chips = [...chipsEl.querySelectorAll(".chip")];
  /* Smooth re-arrangement (assets/js/flip.js): cards of other years fade out, cards
     that stay glide, new ones rise in. */
  const flipKey = el => el.dataset.idx;
  let run = 0;
  const applyFilter = async (f, scroll, animate = false) => {
    if (!years.includes(f)) f = "all";
    const my = ++run;
    chips.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.filter === f)));
    const flip = animate && window.RTFlip && !RTFlip.reduce;
    let before;
    if (flip) {
      const cards = [...grid.querySelectorAll(".event")];
      before = RTFlip.snap(cards, flipKey);
      await RTFlip.leave(cards.filter(c => f !== "all" && year(events[+c.dataset.idx]) !== f));
      if (my !== run) return;                              // a newer click took over
    }
    grid.classList.toggle("is-flipping", !!flip);          // FLIP animates instead of the CSS entrance
    render(f);
    if (flip) RTFlip.play([...grid.querySelectorAll(".event")], flipKey, before);
    const active = chipsEl.querySelector('[aria-pressed="true"]');
    if (chipsEl.scrollWidth > chipsEl.clientWidth) chipsEl.scrollLeft = active.offsetLeft - chipsEl.offsetLeft - 16;
    if (scroll) {
      const top = grid.getBoundingClientRect().top + window.scrollY - 220;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
    }
  };
  chips.forEach(c => c.addEventListener("click", () => {
    const f = c.dataset.filter;
    history.replaceState(null, "", f === "all" ? location.pathname + location.search : "#" + f);
    applyFilter(f, true, true);
  }));
  applyFilter(location.hash.slice(1), false);
  window.addEventListener("hashchange", () => applyFilter(location.hash.slice(1), true, true));

  /* ---- Lightbox ---- */
  if (!dlg) return;
  const frameImg = dlg.querySelector(".lb__frame img");
  const counter = dlg.querySelector(".lb__counter");
  const thumbs = dlg.querySelector(".lb__thumbs");
  const navs = dlg.querySelectorAll(".lb__nav");
  let photos = [], pos = 0, current = null;

  const go = i => {
    pos = (i + photos.length) % photos.length;
    frameImg.src = src(photos[pos]);
    frameImg.alt = `${window.t ? t(current.title) : current.title} — ${pos + 1} / ${photos.length}`; // already translated: img is translate="no"
    counter.textContent = `${pos + 1} / ${photos.length}`;
    thumbs.querySelectorAll("button").forEach((b, k) => {
      b.setAttribute("aria-current", String(k === pos));
      if (k === pos) b.scrollIntoView({ block: "nearest", inline: "center" });
    });
    // re-trigger fade
    frameImg.style.animation = "none"; frameImg.offsetHeight; frameImg.style.animation = "";
  };

  grid.addEventListener("click", ev => {
    const card = ev.target.closest(".event");
    if (!card) return;
    current = events[+card.dataset.idx];
    photos = [current.image, ...current.images];
    dlg.querySelector(".lb__meta").innerHTML = `<span>${ICON.cal}${esc(current.date)}</span><span>${ICON.pin}${esc(current.location)}</span>`;
    dlg.querySelector(".lb__title").textContent = current.title;
    dlg.querySelector(".lb__desc").textContent = current.desc;
    const multi = photos.length > 1;
    thumbs.hidden = !multi; counter.hidden = !multi; navs.forEach(n => (n.hidden = !multi));
    thumbs.innerHTML = multi ? photos.map((p, k) =>
      `<button type="button" aria-label="Photo ${k + 1}"><img src="${src(p)}" alt="" loading="lazy"></button>`).join("") : "";
    dlg.showModal();
    go(0);
  });

  thumbs.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (b) go([...thumbs.children].indexOf(b));
  });
  const rtl = () => document.documentElement.dir === "rtl";
  dlg.querySelector(".lb__prev").addEventListener("click", () => go(pos - 1));
  dlg.querySelector(".lb__next").addEventListener("click", () => go(pos + 1));
  dlg.addEventListener("keydown", ev => {
    if (photos.length < 2) return;
    if (ev.key === "ArrowRight") go(pos + (rtl() ? -1 : 1));
    if (ev.key === "ArrowLeft")  go(pos + (rtl() ? 1 : -1));
  });
  // swipe
  let x0 = null;
  const frame = dlg.querySelector(".lb__frame");
  frame.addEventListener("touchstart", ev => { x0 = ev.touches[0].clientX; }, { passive: true });
  frame.addEventListener("touchend", ev => {
    if (x0 === null || photos.length < 2) return;
    const dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(pos + ((dx < 0) !== rtl() ? 1 : -1));
  });
  dlg.querySelector(".lb__close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", ev => { if (ev.target === dlg) dlg.close(); });
})();
