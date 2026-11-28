/* ==========================================================================
   INDUSTRIES — hero industry selector (static site).
   Same behaviour as web/src/components/industries/IndustriesHero.tsx:
   selecting a tab cross-fades the hero photo, shows that industry's text
   and points "See Projects" at its projects; "View Details" opens the
   industry's full description in a card dialog. Arrow keys / Home / End
   move between tabs (WAI-ARIA tabs pattern), mirrored in RTL.
   industries.html#oil (links from the home page) pre-selects that industry.
   ========================================================================== */
(function () {
  "use strict";
  var hero = document.querySelector("[data-ind-hero]");
  if (!hero) return;

  var tabs = [].slice.call(hero.querySelectorAll(".ind-hero__tab"));
  var panels = [].slice.call(hero.querySelectorAll(".ind-hero__panel"));
  var imgs = [].slice.call(hero.querySelectorAll(".ind-hero__img"));
  var bignums = [].slice.call(hero.querySelectorAll(".ind-hero__bignum"));
  var cta = hero.querySelector(".ind-hero__cta");
  var dialog = hero.querySelector("dialog.ind-detail");
  var cards = dialog ? [].slice.call(dialog.querySelectorAll(".ind-detail__card")) : [];
  var active = 0;

  function select(i, focus) {
    active = i;
    tabs.forEach(function (t, k) {
      t.setAttribute("aria-selected", k === i ? "true" : "false");
      t.tabIndex = k === i ? 0 : -1;
    });
    panels.forEach(function (p, k) { p.hidden = k !== i; });
    imgs.forEach(function (img, k) { img.classList.toggle("is-active", k === i); });
    bignums.forEach(function (n, k) { n.classList.toggle("is-active", k === i); });
    cards.forEach(function (c, k) { c.hidden = k !== i; });
    if (dialog && cards[i]) dialog.setAttribute("aria-labelledby", cards[i].querySelector(".ind-detail__title").id);
    if (cta && panels[i].dataset.projects) cta.setAttribute("href", panels[i].dataset.projects);
    if (focus) tabs[i].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(i, false); });
    tab.addEventListener("keydown", function (e) {
      var rtl = document.documentElement.dir === "rtl";
      var last = tabs.length - 1, next = null;
      if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = active === last ? 0 : active + 1;
      else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = active === 0 ? last : active - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = last;
      if (next === null) return;
      e.preventDefault();
      select(next, true);
    });
  });

  /* "View Details" dialog: close button, Esc (native) or a click on the backdrop */
  if (dialog) {
    var open = hero.querySelector("[data-ind-details]");
    if (open) open.addEventListener("click", function () { dialog.showModal(); });
    dialog.querySelectorAll(".ind-detail__close").forEach(function (b) {
      b.addEventListener("click", function () { dialog.close(); });
    });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  }

  /* #cement / #oil / #steel / #diverse in the URL pre-selects that industry */
  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    panels.forEach(function (p, k) { if (p.id === "ind-panel-" + id) select(k, false); });
  }
  fromHash();
  window.addEventListener("hashchange", fromHash);
})();
