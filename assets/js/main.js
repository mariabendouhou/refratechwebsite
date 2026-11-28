/* ==========================================================================
   REFRATECH — SHARED BEHAVIOUR (vanilla JS, no dependencies)
   Header scroll state, dropdowns, mobile menu, language/RTL, ISO lightbox,
   scroll reveal, counters, bar chart, parallax, page transitions.
   Each module only runs if its elements exist on the page.
   ========================================================================== */

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Header: compact state on scroll ---------- */
  const header = $(".site-header");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Header: fit the bar (measured, works for every language) ----------
     If links + language + Contact Us are wider than the bar, shrink it in steps
     (tighter spacing, smaller font, hide the certificate numbers) and only then
     fall back to the burger menu, so the CTA is never pushed off-screen.
     Re-checked on resize, font load and scroll state. */
  const NAV_FIT_STEPS = ["nav-tight", "nav-tighter", "nav-nonums", "nav-collapsed"];
  const fitNav = () => {
    const bar = header && $(".nav-bar", header), list = header && $(".nav-list", header);
    if (!bar || !list) return;
    const over = () => bar.scrollWidth > bar.clientWidth + 1 || list.scrollWidth > list.clientWidth + 1;
    header.classList.remove(...NAV_FIT_STEPS);
    for (const step of NAV_FIT_STEPS) {          /* steps add up until the bar fits */
      if (!over()) return;
      header.classList.add(step);
    }
  };
  let fitTimer = 0;
  const queueFit = () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitNav, 60); };
  fitNav();
  window.addEventListener("resize", queueFit);
  document.fonts?.ready.then(queueFit);
  let wasScrolled = header?.classList.contains("is-scrolled");
  window.addEventListener("scroll", () => {          /* compact bar = smaller sizes: re-check */
    const now = header?.classList.contains("is-scrolled");
    if (now !== wasScrolled) { wasScrolled = now; queueFit(); }
  }, { passive: true });

  /* ---------- Dropdowns (E-mail / Phone / Language) ---------- */
  const closeAllDropdowns = except => {
    $$(".dd__btn").forEach(b => {
      if (b === except) return;
      b.setAttribute("aria-expanded", "false");
      document.getElementById(b.getAttribute("aria-controls"))?.classList.remove("is-open");
    });
  };
  $$(".dd__btn").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const open = btn.getAttribute("aria-expanded") === "true";
      closeAllDropdowns(btn);
      btn.setAttribute("aria-expanded", String(!open));
      document.getElementById(btn.getAttribute("aria-controls"))?.classList.toggle("is-open", !open);
    });
  });
  document.addEventListener("click", () => closeAllDropdowns());
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAllDropdowns(); });

  /* ---------- Mobile full-screen menu ---------- */
  const menu = $("#mobile-menu");
  const burger = $(".burger");
  const setMenu = open => {
    menu?.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    burger?.setAttribute("aria-expanded", String(open));
    if (open) $(".mobile-menu__close")?.focus(); else burger?.focus();
  };
  burger?.addEventListener("click", () => setMenu(true));
  $(".mobile-menu__close")?.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu?.classList.contains("is-open")) setMenu(false); });

  /* ---------- Language switch ----------
     The active language is set by i18n.js (same ?lang=en|fr|ar parameter as the
     live site, remembered in localStorage). Choosing another language saves it
     and reloads the page, which is then translated before it is shown. */
  const current = window.RT_LANG || "en";
  $$("[data-lang]").forEach(btn => {
    btn.setAttribute("aria-current", String(btn.dataset.lang === current));
    btn.addEventListener("click", () => {
      const code = btn.dataset.lang;
      closeAllDropdowns();
      if (code === current) return;
      localStorage.setItem("rt-lang", code);
      const url = new URL(location.href);
      url.searchParams.set("lang", code);
      location.href = url.toString();
    });
  });

  /* ---------- ISO certificate lightbox ---------- */
  /* .iso-link = whole-logo certificates, .iso-num = per-number certificates
     (ISO 9001/14001/45001/50001 buttons in the navbar/footer lockups). */
  const certModal = $("#cert-modal");
  $$(".iso-link, .iso-num").forEach(a => a.addEventListener("click", e => {
    if (!certModal?.showModal) return; // old browser: follow the link
    e.preventDefault();
    const img = $("img", certModal);
    img.src = a.dataset.cert;
    img.alt = a.dataset.certAlt;
    certModal.showModal();
  }));
  $(".cert-modal__close")?.addEventListener("click", () => certModal.close());
  certModal?.addEventListener("click", e => { if (e.target === certModal) certModal.close(); });

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(el => el.classList.add("is-visible"));
  } else {
    /* Photos that wipe in start fully clipped (clip-path), which Chrome counts as
       "not intersecting" forever, so their parent is watched instead. */
    const targets = new Map();                                   // watched element -> elements to reveal
    revealEls.forEach(el => {
      const watch = el.matches(".field__media, .product__media") ? el.parentElement : el;
      targets.set(watch, [...(targets.get(watch) || []), el]);
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        targets.get(entry.target).forEach(el => el.classList.add("is-visible"));
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    targets.forEach((_, watch) => io.observe(watch));
  }

  /* ---------- Animated counters: <span data-count="317" data-suffix="+"> ---------- */
  const runCounter = el => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const dur = 1800, start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = $$("[data-count]");
  if (counters.length) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(el => cio.observe(el));
  }

  /* ---------- "Business figures development" bar chart ----------
     Data copied from the live site (js/index.js). Growth % between
     consecutive years is computed exactly like the original chart. */
  const chart = $("#figures-chart");
  if (chart) {
    const years = ["2018", "2019", "2020", "2021", "2022", "2023", "2024"];
    const data  = [3, 9.8, 3.5, 5.6, 3.8, 7.1, 11.8];
    const max = 14;
    const ticks = [0, 2, 4, 6, 8, 10, 12, 14];

    $(".chart__axis", chart).innerHTML = ticks.slice().reverse().map(t => `<span>${t}</span>`).join("");
    $(".chart__grid", chart).innerHTML = ticks.map(() => "<i></i>").join("");
    $(".chart__bars", chart).innerHTML = data.map((v, i) => {
      let growth = "";
      if (i > 0) {
        const pct = ((v - data[i - 1]) / data[i - 1] * 100).toFixed(1);
        const up = parseFloat(pct) >= 0;
        growth = `<span class="bar__growth ${up ? "is-up" : "is-down"}">${up ? "+" : ""}${pct}%</span>`;
      }
      return `
        <div class="bar" style="--h:${(v / max) * 100}%; --i:${i}">
          <div class="bar__col" role="img" aria-label="${years[i]}: ${v}">${growth}</div>
          <span class="bar__year">${years[i]}</span>
        </div>`;
    }).join("");

    /* Trend line through the bar tops (draws after the bars have grown).
       Points use each bar's FINAL height, in pixels of the plot, so the line
       matches the bars at any size and follows their order in RTL. */
    const plot = $(".chart__plot", chart);
    const NS = "http://www.w3.org/2000/svg";
    const trend = document.createElementNS(NS, "svg");
    trend.setAttribute("class", "chart__trend"); trend.setAttribute("aria-hidden", "true");
    plot.append(trend);
    const drawTrend = () => {
      // layout sizes (offset*/client*), NOT getBoundingClientRect: the chart is still
      // scaled by its "zoom" reveal when this first runs, and rects include transforms
      const pw = plot.clientWidth, ph = plot.clientHeight;
      if (!pw) return;
      const pts = $$(".bar", plot).map((bar, i) => {
        const content = bar.clientHeight - parseFloat(getComputedStyle(bar).paddingBottom);   // minus year strip
        return [bar.offsetLeft + bar.offsetWidth / 2, bar.offsetTop + content * (1 - data[i] / max)];
      });
      trend.setAttribute("viewBox", `0 0 ${pw} ${ph}`);
      trend.innerHTML =
        `<polyline class="chart__line" pathLength="1" points="${pts.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ")}"/>` +
        pts.map(([x, y], i) => `<circle class="chart__point" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" style="--i:${i}"/>`).join("");
    };
    drawTrend();
    if ("ResizeObserver" in window) new ResizeObserver(drawTrend).observe(plot);

    if (reduceMotion) chart.classList.add("is-drawn");
    else new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { chart.classList.add("is-drawn"); obs.disconnect(); }
    }, { threshold: 0.35 }).observe(chart);
  }

  /* ---------- Headline word-mask reveal: <h1 data-split> ----------
     Runs after i18n.js, so it splits the translated words. Each word is wrapped in
     .w > span; CSS slides the inner span up from behind the mask with a stagger. */
  $$("[data-split]").forEach(el => {
    let i = 0;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    nodes.forEach(node => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(" "); return; }
        const w = document.createElement("span"); w.className = "w";
        const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
        w.append(inner); frag.append(w);
      });
      node.replaceWith(frag);
    });
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim()); // read as one phrase
    el.setAttribute("translate", "no");                                       // already translated
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
  });

  /* ---------- Subtle parallax on [data-parallax] (heroes) ---------- */
  const para = $$("[data-parallax]");
  if (para.length && !reduceMotion) {
    let ticking = false;
    const update = () => {
      para.forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0.2;
        el.style.transform = `translate3d(0, ${window.scrollY * speed}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  }

  /* ---------- Timelines: rail fills and nodes light up as you scroll ----------
     <ol class="timeline" data-timeline> … sets --progress (0..1) on the list. */
  const timelines = $$("[data-timeline]");
  if (timelines.length) {
    const updateTimelines = () => {
      const mark = window.innerHeight * 0.6; // reading line at 60% of the viewport
      timelines.forEach(tl => {
        const r = tl.getBoundingClientRect();
        const p = reduceMotion ? 1 : Math.min(Math.max((mark - r.top) / r.height, 0), 1);
        tl.style.setProperty("--progress", p.toFixed(3));
        $$("li", tl).forEach(li => li.classList.toggle("is-reached", reduceMotion || li.getBoundingClientRect().top + 10 < mark));
      });
    };
    let tTick = false;
    window.addEventListener("scroll", () => { if (!tTick) { requestAnimationFrame(() => { updateTimelines(); tTick = false; }); tTick = true; } }, { passive: true });
    window.addEventListener("resize", updateTimelines);
    updateTimelines();
  }

  /* ---------- Scroll-spy: <nav data-scrollspy> with links to #sections ----------
     Marks the link of the section currently in view with aria-current="true". */
  $$("[data-scrollspy]").forEach(nav => {
    const links = $$('a[href^="#"]', nav);
    const targets = links.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const setActive = id => links.forEach(a => {
      const on = a.getAttribute("href") === "#" + id;
      a.setAttribute("aria-current", String(on));
      if (on) { // keep the active chip visible in the horizontally scrolling list (mobile), without moving the page
        const list = a.closest("ul");
        if (list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: a.offsetLeft - 16, behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach(t => spy.observe(t));
  });

  /* Lazy <img> that never starts loading on some engines (WebP cards near the
     viewport can stall) — flip to eager + touch the src once close. Sync
     rect check on scroll: does not rely on IntersectionObserver delivery. */
  const lazyWake = () => $$("img[loading='lazy']").forEach(im => {
    if (im.complete || im.currentSrc) return;
    const r = im.getBoundingClientRect();
    if (r.top < innerHeight + 400 && r.bottom > -400) {
      /* some Chromium builds ignore a plain loading="eager" flip;
         re-assigning the src restarts the (pending) load */
      im.loading = "eager";
      im.src = im.src;
    }
  });
  {
    let t = 0;
    const lazyTick = () => { const now = performance.now(); if (now - t < 150) return; t = now; lazyWake(); };
    lazyWake();
    addEventListener("scroll", lazyTick, { passive: true });
    addEventListener("resize", lazyTick, { passive: true });
  }
  window.__lazySweep = lazyWake;   // debug hook (?sx-debug)
  /* ---------- Detail dialogs (e.g. Our Solutions cards) ----------
     <button data-dialog="id"> opens <dialog id="id">. */
  /* Lazy images inside a <dialog> may never start loading on some browsers
     (no scroll/intersection events fire from the top layer) — nudge on open. */
  const wakeMedia = dlg => $$("img[loading='lazy']", dlg).forEach(im => {
    if (!im.complete && !im.currentSrc) { im.loading = "eager"; im.src = im.src; }
  });
  $$("[data-dialog]").forEach(btn => btn.addEventListener("click", () => {
    const dlg = document.getElementById(btn.dataset.dialog);
    if (dlg) { wakeMedia(dlg); dlg.showModal(); }
  }));
  /* Shared dialog filled from a card (Services): <button data-card-detail="dialog-id">
     inside a card with [data-card-title], [data-card-img] and [data-card-text]. Text lives once, in the card. */
  $$("[data-card-detail]").forEach(btn => btn.addEventListener("click", () => {
    const dlg = document.getElementById(btn.dataset.cardDetail);
    const card = btn.closest("[data-card]");
    if (!dlg || !card) return;
    $(".detail__media img", dlg).src = $("[data-card-img]", card).src;
    $(".detail__media h2", dlg).textContent = $("[data-card-title]", card).textContent;
    $(".detail__body", dlg).innerHTML = $("[data-card-text]", card).innerHTML;
    dlg.showModal();
  }));
  $$("dialog.detail").forEach(dlg => {
    $(".detail__close", dlg)?.addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  });

  /* ---------- Page transitions: fade out before internal navigation ---------- */
  if (!reduceMotion) {
    document.addEventListener("click", e => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(() => { location.href = a.href; }, 240);
    });
    // Restore if the page is shown from bfcache (back button)
    window.addEventListener("pageshow", ev => { if (ev.persisted) document.body.classList.remove("is-leaving"); });
  }
})();
