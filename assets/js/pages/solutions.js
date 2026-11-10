/* ==========================================================================
   HOME — "Our Solutions" service explorer
   Data: window.SOLUTIONS (assets/js/data/solutions.js, existing site texts).

   Desktop (≥ 900 px): one 3-column frame, no scroll pinning (client request)
     [service list] [featured photo + text + dots] [key points].
     Clicking a row (or a dot, or ↑/↓ in the list) shows that service.
   Phones (< 900 px): the 10 services are stacked cards and the one being read
     is highlighted (IntersectionObserver).
   Reduced motion: same behaviour, no crossfades.
   ========================================================================== */
(() => {
  const data = window.SOLUTIONS || [];
  const root = document.querySelector("[data-sx]");
  if (!root || !data.length) return;

  const lang = ["en", "fr", "ar"].includes(window.RT_LANG) ? window.RT_LANG : "en";
  const t = s => (window.t ? window.t(s) : s);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const COUNT = data.length;
  root.style.setProperty("--sx-count", COUNT);   // one grid row per service

  /* ---------- line icons drawn after the approved reference (24px, stroke = currentColor) ---------- */
  const P = {
    // 01 brick pyramid 3-2-1
    bricks: '<path d="M2.5 15.5h19v5h-19zM8.83 15.5v5M15.17 15.5v5M5.5 10.5h13v5h-13zM12 10.5v5M8.75 5.5h6.5v5h-6.5z"/>',
    // 02 brick stack 1-2-2 on a ground line
    wall:   '<path d="M9 3.5h6v4H9zM5.5 7.5h13v5h-13zM12 7.5v5M3 12.5h18v5H3zM9 12.5v5M15 12.5v5M1.5 20.5h21"/>',
    // 03 two fibre rolls
    fiber:  '<circle cx="8.5" cy="15" r="6"/><circle cx="8.5" cy="15" r="3.3"/><circle cx="8.5" cy="15" r="1"/><circle cx="17.5" cy="7" r="4"/><circle cx="17.5" cy="7" r="1.8"/>',
    // 04 isometric box
    box:    '<path d="M21 7.5 12 2.5l-9 5v9l9 5 9-5z"/><path d="m3 7.5 9 5 9-5M12 12.5v9M7.5 5l9 5"/>',
    // 05 cloud with CO2
    co2:    '<path d="M6.5 19a4.5 4.5 0 0 1-.6-8.96A6.5 6.5 0 0 1 18.3 9.6 4.7 4.7 0 0 1 17.5 19z"/><path d="M9.6 12.9a1.5 1.5 0 1 0 0 2.2M12.9 12.2c-.9 0-1.3.7-1.3 1.8s.4 1.8 1.3 1.8 1.3-.7 1.3-1.8-.4-1.8-1.3-1.8zM15.3 15.4a.6.6 0 1 1 1 .5l-1 1.1h1.3"/>',
    // 06 open book
    book:   '<path d="M12 6.5C10 5 7 4.5 2.5 4.8v13.4c4.5-.3 7.5.2 9.5 1.7 2-1.5 5-2 9.5-1.7V4.8C17 4.5 14 5 12 6.5zM12 6.5v13.4"/>',
    // 07 trainer + trainee
    people: '<circle cx="8.5" cy="7" r="3.3"/><path d="M2.5 20.5a6 6 0 0 1 12 0"/><circle cx="17" cy="10.5" r="2.4"/><path d="M13.7 20.5a3.4 3.4 0 0 1 6.8 0"/>',
    // 08 open-end wrench
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    // 09 flame with inner flame
    flame:  '<path d="M12 22c4 0 7-2.6 7-6.6 0-3.5-2.4-6.1-4.4-8.4-.4 1.9-1.4 3.2-2.8 3.9.2-3.3-1.3-6.4-3.8-8.9C8.2 6 5 9.3 5 14.6 5 19.2 8 22 12 22z"/><path d="M12 22c-1.7 0-3-1.2-3-3 0-2 1.6-3.2 3-4.6 1.4 1.4 3 2.6 3 4.6 0 1.8-1.3 3-3 3z"/>',
    // 10 coiled rope on an anchor line
    rope:   '<path d="M12 2v6"/><ellipse cx="12" cy="10.5" rx="6.5" ry="2.8"/><ellipse cx="12" cy="13.8" rx="6.5" ry="2.8"/><ellipse cx="12" cy="17.1" rx="6.5" ry="2.8"/><path d="M18.5 17.1v4.4"/>',
    // badges + key points
    shield: '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    gear:   '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    leaf:   '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12M10 14.5V11M12.6 12.4l.4-3"/>',
    thermo: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z"/><path d="M12 9v8"/><circle cx="12" cy="17.6" r="1.4" fill="currentColor"/><path d="M17 5h2M17 8h2M17 11h2"/>',
    // key-point icons (tools/key_points.py)
    clock:  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    check:  '<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.8 2.8L16.2 9"/>',
    ruler:  '<path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="m7 12.5 2 2M10 9.5l1.5 1.5M13 6.5l2 2"/>',
    bolt:   '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    trend:  '<path d="m3 7 6 6 4-4 8 8"/><path d="M21 11v6h-6"/>',
    chart:  '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/><path d="M16 8h4v4"/>',
    recycle:'<path d="M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18.5 3v4.5H14M5.5 21v-4.5H10"/>',
    bulb:   '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M9 11h6M9 14.5h6M9 18h3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14.5h2M14 14.5h2"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5M3 16.5l9 5 9-5"/>',
    hardhat:'<path d="M2 19h20M4 19v-3a8 8 0 0 1 16 0v3M10 8.3V5h4v3.3M8.5 19v-5M15.5 19v-5"/>',
    arrow:  '<path d="M5 12h14M13 6l6 6-6 6"/>',
  };
  const icon = (k, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ""}</svg>`;
  const L = d => d[lang] || d.en;

  const pointsHTML = d => L(d).points.map(p => `
    <li class="sx__point">
      ${icon(p.icon, "sx__point-icon")}
      <div><strong>${esc(p.title)}</strong><p>${esc(p.text)}</p></div>
    </li>`).join("");

  /* ---------- desktop frame ---------- */
  const list = root.querySelector(".sx__list");
  const stage = root.querySelector(".sx__stage");
  const layers = [...stage.querySelectorAll(".sx__img")];
  const content = stage.querySelector(".sx__content");
  const pointsEl = root.querySelector(".sx__points-list");
  const dotsEl = root.querySelector(".sx__dots");

  // fixed labels inside the translate="no" frame
  const more = content.querySelector(".sx__more");
  more.firstChild.nodeValue = t("View Details") + " ";
  const pointsLabel = root.querySelector(".sx__points-label");   // panel was removed from the markup; optional
  if (pointsLabel) pointsLabel.textContent = t("Key points");
  root.querySelector(".sx__list-wrap")?.setAttribute("aria-label", t("Our Solutions"));

  list.innerHTML = data.map((d, i) => `
    <button class="sx__row" type="button" data-i="${i}" aria-current="${i === 0}">
      <span class="sx__num">${d.n}</span>${icon(d.icon, "sx__icon")}
      <span class="sx__name">${esc(t(d.name))}</span>${icon("arrow", "sx__go")}
    </button>`).join("");
  const rows = [...list.children];
  dotsEl.innerHTML = data.map((d, i) => `<button class="sx__dot" type="button" data-i="${i}" aria-label="${d.n}"></button>`).join("");
  const dots = [...dotsEl.children];

  let active = -1, front = 0, renderToken = 0;
  const setContent = d => {
    content.querySelector(".sx__n").textContent = d.n;
    content.querySelector(".sx__title").textContent = t(d.name);
    content.querySelector(".sx__lead").textContent = L(d).lead;
    content.querySelector(".sx__more").dataset.dialog = d.dialog;
    if (pointsEl) pointsEl.innerHTML = pointsHTML(d);
  };
  const show = (i, instant = false) => {
    if (i === active) return;
    active = i;
    const d = data[i], my = ++renderToken;
    rows.forEach((r, k) => r.setAttribute("aria-current", String(k === i)));
    dots.forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
    // image: load into the back layer, then crossfade (never shows a half-loaded photo)
    const back = layers[1 - front];
    back.alt = "";
    const swapImg = () => {
      if (my !== renderToken) return;
      back.classList.add("is-front"); layers[front].classList.remove("is-front"); front = 1 - front;
    };
    if (back.getAttribute("src") !== d.image) back.src = d.image;
    // wait for the load event — img.decode() can stay pending forever on some
    // WebP encodes, so race it with a failsafe instead of relying on it
    const ready = (back.complete && back.naturalWidth > 0)
      ? Promise.resolve()
      : Promise.race([
          new Promise(res => back.addEventListener("load", res, { once: true })),
          new Promise(res => setTimeout(res, 4000)),
        ]);
    if (instant || reduce) swapImg();
    else ready.catch(() => {}).then(swapImg);
    // text: quick fade out → swap → fade in
    if (instant || reduce) { setContent(d); return; }
    stage.classList.add("is-swapping"); root.querySelector(".sx__points")?.classList.add("is-swapping");
    setTimeout(() => {
      if (my !== renderToken) return;
      setContent(d);
      stage.classList.remove("is-swapping"); root.querySelector(".sx__points")?.classList.remove("is-swapping");
    }, 180);
  };

  /* ---------- click a row or a dot → show that service (no scrolling) ---------- */
  const isDesktop = () => window.matchMedia("(min-width: 900px)").matches;
  list.addEventListener("click", e => { const r = e.target.closest(".sx__row"); if (r) show(+r.dataset.i); });
  dotsEl.addEventListener("click", e => { const d = e.target.closest(".sx__dot"); if (d) show(+d.dataset.i); });
  // keyboard: ↑/↓ inside the list moves between rows (Tab still leaves the list)
  list.addEventListener("keydown", e => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const i = rows.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault();
    const n = Math.min(COUNT - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)));
    rows[n].focus(); rows[n].click();
  });

  /* preload all ten photos once the section gets close */
  new IntersectionObserver((en, obs) => {
    if (!en[0].isIntersecting) return;
    data.forEach(d => { const im = new Image(); im.src = d.image; });
    obs.disconnect();
  }, { rootMargin: "800px 0px" }).observe(root);

  /* ---------- phones: stacked cards ---------- */
  const cards = root.querySelector(".sx__cards");
  cards.innerHTML = data.map(d => `
    <article class="sx-card">
      <div class="sx-card__media"><img src="${d.image}" alt="" loading="lazy" decoding="async">
        <span class="sx-card__n">${d.n}</span></div>
      <div class="sx-card__body">
        <h3 class="sx-card__title">${icon(d.icon, "sx-card__icon")}${esc(t(d.name))}</h3>
        <p class="sx-card__lead">${esc(L(d).lead)}</p>
        <button class="btn btn--sm sx-card__more" type="button" data-dialog="${d.dialog}" aria-haspopup="dialog">${esc(t("View Details"))} ${icon("arrow")}</button>
      </div>
    </article>`).join("");
  const cardIO = new IntersectionObserver(en => en.forEach(e => e.target.classList.toggle("is-active", e.isIntersecting)),
    { rootMargin: "-45% 0px -45% 0px" });
  cards.querySelectorAll(".sx-card").forEach(c => cardIO.observe(c));

  show(0, true);
  setContent(data[0]);

  if (/[?&]sx-debug/.test(location.search)) window.__sx = { show, active: () => active, isDesktop };
})();
