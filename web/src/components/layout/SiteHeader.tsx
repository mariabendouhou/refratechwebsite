"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LANGUAGES, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { LOGO_HORIZONTAL } from "@/content/site";
import { IconArrow, IconChev, IconClose, IconGlobe } from "@/components/ui/icons";

export type NavItem = { href: string; label: string };
export type HeaderLabels = {
  skip: string; home: string; main: string; mobile: string; language: string; menu: string;
  openMenu: string; closeMenu: string;
};

/* Shared header: dark one-row navbar, globe language menu, burger + full-screen
   mobile menu (ported from layout.js renderHeader + main.js behaviour). */
/* Remember the choice, then do a full page load of the same path in the other
   language (keeps ?query and #hash). A full load on purpose: <html lang/dir>,
   fonts and the RTL layout switch at once, exactly like the static site. */
/* Navbar fit steps, applied in order until the bar fits (styles in main.css). */
const NAV_FIT_STEPS = ["nav-tight", "nav-tighter", "nav-nonums", "nav-collapsed"];

/* Applies the fewest NAV_FIT_STEPS that make the bar fit; returns them as a class suffix. */
function fitNav(header: HTMLElement): string {
  const bar = header.querySelector<HTMLElement>(".nav-bar");
  const list = header.querySelector<HTMLElement>(".nav-list");
  if (!bar || !list) return "";
  const over = () => bar.scrollWidth > bar.clientWidth + 1 || list.scrollWidth > list.clientWidth + 1;
  header.classList.remove(...NAV_FIT_STEPS);
  const applied: string[] = [];
  for (const step of NAV_FIT_STEPS) {        // steps add up until the bar fits
    if (!over()) break;
    header.classList.add(step);
    applied.push(step);
  }
  return applied.map(c => " " + c).join("");
}

function loadLanguage(code: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
  const rest = window.location.pathname.replace(/^\/(en|fr|ar)(?=\/|$)/, "");
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full reload (see above)
  window.location.assign(`/${code}${rest}${window.location.search}${window.location.hash}`);
}

export default function SiteHeader({ locale, nav, labels, lockups }: {
  locale: Locale; nav: NavItem[]; labels: HeaderLabels; lockups: React.ReactNode;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuWasOpen = useRef(false);
  const langRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [fit, setFit] = useState("");   // extra header classes from NAV_FIT_STEPS, e.g. " nav-tight nav-tighter"

  /* Fit the bar (measured, works for every language): if links + language +
     Contact Us are wider than the bar, shrink it in steps (tighter spacing,
     smaller font, hide the certificate numbers) and only then fall back to
     the burger menu, so the CTA is never pushed off-screen.
     Same logic as the static site's main.js; re-checked on resize, font load,
     scroll state (see below) and page change (the current link is bold, so a bit wider). */
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let timer = 0;
    const queue = () => { window.clearTimeout(timer); timer = window.setTimeout(() => setFit(fitNav(header)), 60); };
    setFit(fitNav(header));
    window.addEventListener("resize", queue);
    document.fonts?.ready.then(queue);
    return () => { window.clearTimeout(timer); window.removeEventListener("resize", queue); };
  }, [pathname]);

  /* Re-fit after the compact/full switch, but only once the height/logo
     transition (--dur-med, 420ms) has finished: measuring at the start of the
     transition gave a different fit step than the settled bar, so the links
     jumped sideways. */
  const firstScrollFit = useRef(true);
  useEffect(() => {
    if (firstScrollFit.current) { firstScrollFit.current = false; return; }
    const header = headerRef.current;
    if (!header) return;
    const t = window.setTimeout(() => setFit(fitNav(header)), 460);
    return () => window.clearTimeout(t);
  }, [scrolled]);

  /* compact state on scroll, with hysteresis: the sticky header shrinks by
     12px, which moves the page (and scroll anchoring moves scrollY) — with a
     single threshold the state flipped back and forth near 40px and the bar
     shook. Compact after 60px, full again only near the very top (< 8px). */
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled(prev => (prev ? y > 8 : y > 60));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* dropdown: any click elsewhere or Escape closes it; Escape also closes the menu.
     React handles clicks on the document itself, so stopPropagation() in the
     button can't keep this listener from firing: ignore clicks inside instead. */
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!langRef.current?.contains(e.target as Node)) setLangOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setLangOpen(false); setMenuOpen(false); } };
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", onKey); };
  }, []);

  /* mobile menu: body scroll lock + focus like the original */
  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    if (menuOpen) closeRef.current?.focus();
    else if (menuWasOpen.current) burgerRef.current?.focus();
    menuWasOpen.current = menuOpen;
  }, [menuOpen]);

  /* close the menu after navigating (state adjusted during render, no effect) */
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) { setMenuPath(pathname); setMenuOpen(false); }

  const isCurrent = (href: string) => (pathname === href ? "page" : undefined);
  const cta = nav[nav.length - 1];
  const links = nav.slice(0, -1);
  const cur = LANGUAGES.find(l => l.code === locale) ?? LANGUAGES[0];
  const curName = cur.label.replace(/^\S+\s/, "");   // drop the flag

  /* Same behaviour as the static site: remember the choice, then load the
     same page in the other language (keeps the #hash). */
  const switchTo = (code: Locale) => {
    setLangOpen(false);
    setMenuOpen(false);
    if (code !== locale) loadLanguage(code);
  };
  const langButtons = LANGUAGES.map(l => (
    <button key={l.code} type="button" data-lang={l.code} lang={l.code} dir={l.dir} translate="no"
      aria-current={l.code === locale ? "true" : "false"} onClick={() => switchTo(l.code)}>{l.label}</button>
  ));

  return (
    <>
      <a className="skip-link" href="#main">{labels.skip}</a>
      <header ref={headerRef} className={"site-header" + (scrolled ? " is-scrolled" : "") + fit} id="top">
        <div className="nav-bar">
          <div className="brand">
            <Link className="brand__logo" href={`/${locale}`} aria-label={labels.home}>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, sized by CSS */}
              <img src={LOGO_HORIZONTAL} alt="REFRATECH" width={181} height={36} />
            </Link>
            {lockups}
          </div>

          <nav className="header-nav" aria-label={labels.main}>
            <ul className="nav-list">
              {links.map(n => <li key={n.href}><Link href={n.href} aria-current={isCurrent(n.href)}>{n.label}</Link></li>)}
            </ul>
            <div className="dd dd--lang" ref={langRef}>
              <button className="dd__btn" type="button" aria-expanded={langOpen} aria-controls="dd-lang" aria-label={labels.language}
                onClick={() => setLangOpen(o => !o)}>
                <IconGlobe /><span className="dd__label" lang={cur.code} translate="no">{curName}</span><IconChev />
              </button>
              <div className={"dd__menu" + (langOpen ? " is-open" : "")} id="dd-lang">{langButtons}</div>
            </div>
            <ul className="nav-cta">
              <li><Link className="btn btn--sm header-cta" href={cta.href} aria-current={isCurrent(cta.href)}>{cta.label} <IconArrow /></Link></li>
            </ul>
          </nav>

          <button ref={burgerRef} className="burger" type="button" aria-label={labels.openMenu} aria-expanded={menuOpen}
            aria-controls="mobile-menu" onClick={() => setMenuOpen(true)}><span /></button>
        </div>
      </header>

      <div className={"mobile-menu" + (menuOpen ? " is-open" : "")} id="mobile-menu" role="dialog" aria-modal="true" aria-label={labels.menu}>
        <div className="mobile-menu__top">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, sized by CSS */}
          <img src={LOGO_HORIZONTAL} alt="REFRATECH" width={161} height={32} />
          <button ref={closeRef} className="mobile-menu__close" type="button" aria-label={labels.closeMenu} onClick={() => setMenuOpen(false)}><IconClose /></button>
        </div>
        <nav aria-label={labels.mobile}>
          <ul>
            {nav.map((n, i) => <li key={n.href}><Link href={n.href} aria-current={isCurrent(n.href)}><small>0{i + 1}</small>{n.label}</Link></li>)}
          </ul>
        </nav>
        <div className="mobile-menu__meta">
          <div><h3>{labels.language}</h3><div className="mobile-menu__langs">{langButtons}</div></div>
          {lockups}
        </div>
      </div>
    </>
  );
}
