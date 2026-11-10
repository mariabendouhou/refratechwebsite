/* ==========================================================================
   REFRATECH — SHARED LAYOUT (header + footer components)
   Every page has <div id="site-header"></div> and <div id="site-footer"></div>;
   this file fills them so the header/footer are edited in ONE place.

   SITE  = all shared content (copied verbatim from refratechalgerie.com).
   MEDIA = base URL for images. Currently hot-linked from the live site;
           once files are copied into /assets/img/, set MEDIA to "assets/img/".
   ========================================================================== */

const MEDIA = "https://refratechalgerie.com/";

/* Per-number certificate registry — declared BEFORE SITE so the standards
   lockups can reference their certificate files while SITE is initialised
   (a const object literal cannot reference itself, SITE.iso, mid-init). */
const ISO_CERTS = [
  { alt: "ISO 9001",  src: MEDIA + "media/iso_logo_1781795242_ISO_9001-2015.webp",  cert: MEDIA + "media/iso/certificat-iso-en-anglais-9001-2018-page-0001.jpg", onDark: "assets/img/brand/iso-9001-on-dark.png" },
  { alt: "ISO 14001", src: MEDIA + "media/iso_logo_1781795274_ISO_14001-2015.webp", cert: MEDIA + "media/iso/certificat-iso-en-anglais-14001-2015-page-0001.jpg", onDark: "assets/img/brand/iso-14001-on-dark.png" },
  { alt: "ISO 45001", src: MEDIA + "media/iso_logo_1781795309_ISO_45001-2018.webp", cert: MEDIA + "media/iso_cert_1779362701_WhatsApp_Image_2026-05-21_at_12.06.01.webp", onDark: "assets/img/brand/iso-45001-on-dark.png" },
  { alt: "ISO 50001", src: MEDIA + "media/iso_logo_1781795349_ISO_50001-2018.webp", cert: MEDIA + "media/iso_cert_1779363071_WhatsApp_Image_2026-05-21_at_12.05.52.webp", onDark: "assets/img/brand/iso-50001-on-dark.png" },
];

const SITE = {
  logo: MEDIA + "media/logo_1788029787_NV_LOGO_REFRATECH.webp",
  logoOnDark: "assets/img/brand/logo-on-dark.png",   // transparent white/red version for the dark navbar (tools/make_on_dark_logos.py)
  /* Official horizontal lockup (client-supplied "refratech-horizontal-initial.svg").
     -on-dark = same file with white letterforms for the black navbar. */
  logoHorizontal: "assets/img/brand/refratech-horizontal-on-dark.svg",

  /* Four ISO badges; clicking opens the certificate (same as the live site). */
  iso: ISO_CERTS,

  /* Standards lockups shown in the header/mobile/footer: ONE logo + its
     numbers beside it, exactly like the client layout (2026-11 red poster
     strip). Each ISO number is a button that opens THAT certificate.
     Red source files everywhere — the dark bars (header/footer) get a white
     monochrome treatment from CSS, while the mobile menu and light surfaces
     (about.html) show them red. */
  standards: [
    { alt: "ISO", logo: "assets/img/brand/iso.png", lines: [
      { prefix: "ISO", certs: [["9001", ISO_CERTS[0]], ["14001", ISO_CERTS[1]]] },
      { prefix: "ISO", certs: [["45001", ISO_CERTS[2]], ["50001", ISO_CERTS[3]]] },
    ] },
    { alt: "API", logo: "assets/img/brand/api.png", lines: [
      { prefix: "API", certs: [["936", null], ["982", null]] },
      { prefix: "API", certs: [["560", null]] },
    ] },
    { alt: "ASTM International", logo: "assets/img/brand/astm.png", lines: [] },
  ],

  nav: [
    { label: "Home",                href: "index.html" },
    { label: "About Us",            href: "about.html" },
    { label: "Industries",          href: "industries.html" },
    { label: "Products & Services", href: "products-services.html" },
    { label: "Projects",            href: "projects.html" },
    { label: "Events",              href: "events.html" },
    { label: "Submit Your CV",      href: "cv.html" },
    { label: "Contact Us",          href: "contact.html" },
  ],

  emails: ["commercial@refratechalgerie.com", "foreigntrade@refratechalgerie.com"],

  phones: [
    { display: "+213 (0) 770 31 89 16", tel: "+213770318916", note: "(National)" },
    { display: "+213 (0) 40 47 74 82",  tel: "+21340477482",  note: "(National)" },
    { display: "+213 (0) 770 31 89 16", tel: "+213770318916", note: "(Inter-National)" },
  ],

  languages: [
    { code: "en", label: "🇺🇸 English",  dir: "ltr" },
    { code: "fr", label: "🇫🇷 Français", dir: "ltr" },
    { code: "ar", label: "🇩🇿 العربية",  dir: "rtl" },
  ],

  /* Official social profiles (client-supplied). An entry without a URL is not shown. */
  social: [
    { name: "LinkedIn",  icon: "linkedin",  url: "https://www.linkedin.com/company/refratechspa/" },
    { name: "Facebook",  icon: "facebook",  url: "https://web.facebook.com/refratechalgerie" },
    { name: "YouTube",   icon: "youtube",   url: "https://www.youtube.com/@RefratechSPA" },
    { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/refratech" },
    { name: "TikTok",    icon: "tiktok",    url: "https://www.tiktok.com/@refratech_" },
  ],

  footer: {
    /* Short company description (NEW wording, 2026 footer — see README) */
    about: "REFRATECH SPA designs and delivers refractory products, systems and thermal solutions for cement plants, the steel industry, oil & gas and other demanding industries, from technical study to installation and maintenance.",
    linksTitle: "Quick Links",
    contactTitle: "Contact Information",
    address: [
      "Headquarters in Oran: Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran",
      "Annex Algiers : Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim",
    ],
    hours: "Oran: Sunday - Thursday: 8:00 AM - 4:00 PM / Algiers: Sunday - Thursday: 9:00 AM - 5:00 PM",
    urgent: "For urgent questions outside of business hours, please send us an email and we will respond as soon as possible.",
    tagline: "Together towards a more sustainable industry",
    copyright: "© 2026 REFRATECH SPA. All rights reserved.",
  },
};

/* ---------- Inline SVG icons (stroke icons, inherit currentColor) ---------- */
const ICON = {
  mail:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  chev:  '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  pin:   '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  link:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/></svg>',
  chevS: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

/* Brand icons for the footer (filled, inherit currentColor) */
const SOCIAL_ICON = {
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3.3 9h3.4v11.5H3.3zM9.2 9h3.3v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.2 2.4 4.2 5.4v6.4h-3.4v-5.7c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3v5.8H9.2z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.2v3h2.4V21z"/></svg>',
  youtube:  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  instagram:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
  tiktok:   '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.2 1.8 3.7 4 4v3.1c-1.5 0-2.9-.4-4-1.2v6.3A6.2 6.2 0 1 1 10.4 9v3.2a3 3 0 1 0 3 3V3z"/></svg>',
};

/* Which nav item is the current page? */
function currentPage() {
  const file = location.pathname.split("/").pop() || "index.html";
  return file === "" ? "index.html" : file;
}

function isoBadgesHTML(onDark = false) {
  /* ONE logo per family + its numbers beside it (client layout):
        [ISO logo] ISO 9001 · 14001      [API logo] API 936 · 982      [ASTM]
                          ISO 45001 · 50001          API 560
     Each CERTIFIED number (SITE.iso has a cert file) is a button that opens
     THAT certificate in the lightbox; uncertified numbers (API) are plain. */
  const numHTML = (num, badge) =>
    badge
      ? `<button type="button" class="iso-num" data-cert="${badge.cert}" data-cert-alt="${badge.alt} certificate" title="${badge.alt} certificate">${num}</button>`
      : `<span class="std-num">${num}</span>`;
  const lineHTML = line =>
    `<span class="std-line">${line.prefix} ${line.certs.map(([n, b]) => numHTML(n, b)).join('<i class="std-sep">·</i>')}</span>`;
  return SITE.standards.map(b => {
    const inner = `<img src="${b.logo}" alt="${b.alt}">` +
      (b.lines?.length ? `<span class="std-nums" dir="ltr">${b.lines.map(lineHTML).join("")}</span>` : "");
    return `<span class="std-lockup">${inner}</span>`;
  }).join("");
}

function renderHeader() {
  const here = currentPage();
  /* SITE.nav minus the trailing CTA pair. The quote item (variant: "quote") is
     rendered as its own outline button next to the red Contact CTA. */
  const quote = SITE.nav.find(n => n.variant === "quote");
  const cta = SITE.nav[SITE.nav.length - 1];
  const links = SITE.nav.filter(n => !n.variant && n !== cta);
  const cur = href => (href === here ? ' aria-current="page"' : "");
  const navItems = links.map(n => `<li><a href="${n.href}"${cur(n.href)}>${n.label}</a></li>`).join("");
  const mobileItems = SITE.nav.map((n, i) =>
    `<li><a href="${n.href}"${cur(n.href)}><small>0${i + 1}</small>${n.label}</a></li>`).join("");
  const langBtns = SITE.languages.map(l =>
    `<button type="button" data-lang="${l.code}" lang="${l.code}" dir="${l.dir}" translate="no">${l.label}</button>`).join("");
  /* Label of the language currently shown (in its own language, never translated) */
  const curLang = SITE.languages.find(l => l.code === (window.RT_LANG || document.documentElement.lang)) || SITE.languages[0];
  const curLangName = curLang.label.replace(/^\S+\s/, "");   // drop the flag

  return `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" id="top">
    <div class="nav-bar">
      <div class="brand">
        <a class="brand__logo" href="index.html" aria-label="REFRATECH — Home">
          <img src="${SITE.logoHorizontal}" alt="REFRATECH" width="181" height="36">
        </a>
        <div class="iso-badges" aria-label="International standards">${isoBadgesHTML(true)}</div>
      </div>

      <nav class="header-nav" aria-label="Main">
        <ul class="nav-list">${navItems}</ul>
        <div class="dd dd--lang">
          <button class="dd__btn" type="button" aria-expanded="false" aria-controls="dd-lang" aria-label="Language">
            ${ICON.globe}<span class="dd__label" lang="${curLang.code}" translate="no">${curLangName}</span>${ICON.chev}
          </button>
          <div class="dd__menu" id="dd-lang">${langBtns}</div>
        </div>
        <ul class="nav-cta">
          ${quote ? `<li><a class="btn btn--sm header-quote" href="${quote.href}"${cur(quote.href)}>${quote.label}</a></li>` : ""}
          <li><a class="btn btn--sm header-cta" href="${cta.href}"${cur(cta.href)}>${cta.label} ${ICON.arrow}</a></li>
        </ul>
      </nav>

      <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span></span></button>
    </div>
  </header>

  <div class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="mobile-menu__top">
      <img src="${SITE.logoHorizontal}" alt="REFRATECH" width="161" height="32">
      <button class="mobile-menu__close" type="button" aria-label="Close menu">${ICON.close}</button>
    </div>
    <nav aria-label="Mobile"><ul>${mobileItems}</ul></nav>
    <div class="mobile-menu__meta">
      <div><h3>Language</h3><div class="mobile-menu__langs">${langBtns}</div></div>
      <div class="iso-badges" aria-label="International standards">${isoBadgesHTML(true)}</div>
    </div>
  </div>

  <dialog class="cert-modal" id="cert-modal" aria-label="ISO certificate">
    <button class="cert-modal__close" type="button" aria-label="Close">${ICON.close}</button>
    <img src="" alt="">
  </dialog>`;
}

function renderFooter() {
  const f = SITE.footer;
  const phones = [...new Map(SITE.phones.map(p => [p.tel, p])).values()];   // same number listed twice (national / international)
  const social = SITE.social.filter(x => x.url);
  const contact = SITE.nav[SITE.nav.length - 1];
  /* Minimal footer: brand + CTA · one line of links · contact strip · bottom bar.
     (Business hours and the urgent-contact note live on the Contact page.) */
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="footer-logo" href="index.html" aria-label="REFRATECH — Home">
            <img src="${SITE.logoHorizontal}" alt="REFRATECH" width="201" height="40" loading="lazy">
          </a>
          <p class="footer-tagline">${f.tagline}</p>
        </div>
        <a class="footer-cta" href="${contact.href}"><span>${contact.label}</span>${ICON.arrow}</a>
      </div>

      <nav class="footer-nav" aria-label="Footer">
        <ul>${SITE.nav.slice(0, -1).map(n => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}</ul>
      </nav>

      <div class="footer-info">
        <div class="footer-item footer-item--address">
          <h3 class="footer-label">Address</h3>
          <address>${f.address.map(a => `<p>${a}</p>`).join("")}</address>
        </div>
        <div class="footer-item">
          <h3 class="footer-label">Phone</h3>
          <ul class="footer-phones">${phones.map(p => `<li><a href="tel:${p.tel}">${p.display}</a></li>`).join("")}</ul>
        </div>
        <div class="footer-item">
          <h3 class="footer-label">E-mail</h3>
          <ul class="footer-emails">${SITE.emails.map(e => `<li><a href="mailto:${e}">${e}</a></li>`).join("")}</ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p class="footer-copy">${f.copyright}</p>
        <div class="iso-badges" aria-label="International standards">${isoBadgesHTML(true)}</div>
        ${social.length ? `<ul class="footer-social">${social.map(x =>
          `<li><a href="${x.url}" target="_blank" rel="noopener noreferrer" aria-label="${x.name}">${SOCIAL_ICON[x.icon]}</a></li>`).join("")}</ul>` : ""}
      </div>
    </div>
  </footer>`;
}

/* Inject immediately (script is loaded at end of <body>, before main.js) */
document.getElementById("site-header")?.insertAdjacentHTML("afterbegin", renderHeader());
document.getElementById("site-footer")?.insertAdjacentHTML("afterbegin", renderFooter());
