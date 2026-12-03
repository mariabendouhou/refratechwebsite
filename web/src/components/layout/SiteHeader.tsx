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
/* Navbar fit steps, applied in order until the bar fits (the nav-* variants in globals.css). */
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

export default function SiteHeader({ locale, nav, labels, headerLockups, menuLockups }: {
  locale: Locale; nav: NavItem[]; labels: HeaderLabels; headerLockups: React.ReactNode; menuLockups: React.ReactNode;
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
  const langButtons = (className: string) => LANGUAGES.map(l => (
    <button key={l.code} type="button" className={className} data-lang={l.code} lang={l.code} dir={l.dir} translate="no"
      aria-current={l.code === locale ? "true" : "false"} onClick={() => switchTo(l.code)}>{l.label}</button>
  ));

  /* The bar's own classes stay as hooks: .site-header / .is-scrolled / nav-* drive the
     header-scrolled and nav-* variants (globals.css), .nav-bar / .nav-list the fit check. */
  return (
    <>
      <a className="absolute start-4 top-[-100px] z-[999] bg-red text-[#fff] py-2 px-4 rounded-sm font-semibold focus:top-4" href="#main">{labels.skip}</a>
      <header ref={headerRef} id="top" className={"site-header" + (scrolled ? " is-scrolled" : "") + fit + " " + HEADER}>
        <div className="nav-bar flex items-center gap-[clamp(1rem,0.2rem+1.6vw,1.75rem)] h-header max-w-[1760px] mx-auto px-[clamp(1rem,0.4rem+2vw,2.4rem)] [transition:height_var(--dur-med)_var(--ease-out)] header-scrolled:h-[calc(var(--header-top-h)-12px)] lte-1540:gap-3 lte-1540:px-4 lte-1100:gap-2 lte-1100:px-3 nav-tight:gap-3 nav-tighter:gap-2">
          <div className="flex items-center flex-none gap-[clamp(0.9rem,0.3rem+1.2vw,1.5rem)] pe-[clamp(0.9rem,0.3rem+1.2vw,1.5rem)] [border-inline-end:1px_solid_var(--x-line)] lte-1540:gap-3 lte-1540:pe-3 lte-1100:gap-2 lte-1100:pe-2 lte-640:pe-0 lte-640:[border-inline-end:0] nav-tight:gap-3 nav-tight:pe-3 nav-tighter:gap-2 nav-tighter:pe-2">
            <Link className="block rounded-[4px]" href={`/${locale}`} aria-label={labels.home}>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, sized by CSS */}
              <img src={LOGO_HORIZONTAL} alt="REFRATECH" width={181} height={36}
                className="h-[34px] w-auto [transition:height_var(--dur-med)_var(--ease-out)] header-scrolled:h-[30px] lte-1540:h-7 lte-1540:header-scrolled:h-7 lte-380:h-6 lte-380:header-scrolled:h-6 nav-tight:h-7" />
            </Link>
            {headerLockups}
          </div>

          <nav className="flex items-center flex-1 min-w-0 h-full gap-4 lte-1540:gap-2 lte-1024:justify-end nav-tight:gap-2 nav-collapsed:justify-end" aria-label={labels.main}>
            <ul className="nav-list flex items-center justify-center flex-1 h-full gap-(--nav-gap) lte-1024:hidden nav-collapsed:hidden">
              {links.map(n => <li key={n.href} className="h-full"><Link href={n.href} aria-current={isCurrent(n.href)} className={NAV_LINK}>{n.label}</Link></li>)}
            </ul>
            <div className="relative lte-1024:hidden nav-collapsed:hidden" ref={langRef}>
              <button type="button" aria-expanded={langOpen} aria-controls="dd-lang" aria-label={labels.language}
                className="group inline-flex items-center gap-2 h-[42px] py-0 px-3 rounded-pill [border:1px_solid_rgba(255,255,255,0.16)] text-sm font-medium text-[rgba(255,255,255,0.86)] whitespace-nowrap [transition:background_var(--dur-fast),color_var(--dur-fast),border-color_var(--dur-fast)] hover:[background:rgba(255,255,255,0.06)] hover:[border-color:rgba(255,255,255,0.32)] hover:text-x-white aria-expanded:[background:rgba(255,255,255,0.06)] aria-expanded:[border-color:rgba(255,255,255,0.32)] aria-expanded:text-x-white lte-1540:h-[38px] lte-1540:px-[10px] nav-tight:h-[38px] nav-tight:px-[10px]"
                onClick={() => setLangOpen(o => !o)}>
                <IconGlobe className="size-[18px] flex-none" />
                <span className="hidden" lang={cur.code} translate="no">{curName}</span>
                <IconChev className="size-3 flex-none opacity-70 [transition:transform_var(--dur-fast)] group-aria-expanded:[transform:rotate(180deg)] lte-1100:hidden nav-tighter:hidden" />
              </button>
              <div id="dd-lang" className={"absolute end-0 top-[calc(100%+10px)] z-60 min-w-[190px] p-2 bg-x-charcoal [border:1px_solid_var(--x-line)] rounded-md [box-shadow:0_24px_50px_-12px_rgba(0,0,0,0.7)] [transition:opacity_var(--dur-fast),transform_var(--dur-fast),visibility_var(--dur-fast)] "
                + (langOpen ? "opacity-100 visible [transform:none]" : "opacity-0 invisible [transform:translateY(-6px)]")}>
                {langButtons("flex w-full items-center gap-3 py-2 px-3 rounded-sm text-sm text-start text-[rgba(255,255,255,0.82)] hover:[background:rgba(255,255,255,0.06)] hover:text-x-white aria-[current=true]:text-x-white aria-[current=true]:font-semibold aria-[current=true]:[background:rgba(243,22,43,0.14)]")}
              </div>
            </div>
            <ul className="flex gap-3 items-center">
              {/* .btn / .btn--sm are component classes (globals.css): the utilities override them */}
              <li><Link href={cta.href} aria-current={isCurrent(cta.href)} className="btn btn--sm flex-none [--btn-bg:var(--x-red)] min-h-[46px] py-0 px-4 whitespace-nowrap font-text text-sm tracking-[0] [box-shadow:0_8px_22px_-10px_rgba(243,22,43,0.7)] hover:[--btn-bg:var(--x-red-deep)] hover:[box-shadow:0_10px_26px_-10px_rgba(243,22,43,0.85)] hover:[transform:none] aria-[current=page]:[--btn-bg:var(--x-red-deep)] lte-1540:px-[14px] lte-1540:text-[0.8125rem] lte-1024:min-h-[42px] lte-640:px-3 lte-640:min-h-10 header-scrolled:min-h-10 nav-tight:px-[14px] nav-tight:text-[0.8125rem]">
                {cta.label} <IconArrow className="lte-1540:hidden lte-1024:inline lte-380:hidden nav-tight:hidden nav-collapsed:inline" />
              </Link></li>
            </ul>
          </nav>

          <button ref={burgerRef} type="button" aria-label={labels.openMenu} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(true)}
            className="hidden flex-none size-11 rounded-md items-center justify-center [border:1px_solid_rgba(255,255,255,0.14)] hover:[background:rgba(255,255,255,0.06)] lte-1024:inline-flex nav-collapsed:inline-flex">
            <span className="relative block w-5 h-0.5 bg-x-white rounded-[2px] before:absolute before:start-0 before:top-[-6px] before:block before:w-5 before:h-0.5 before:bg-x-white before:rounded-[2px] after:absolute after:start-0 after:top-[6px] after:block after:w-5 after:h-0.5 after:bg-x-white after:rounded-[2px]" />
          </button>
        </div>
      </header>

      <div id="mobile-menu" role="dialog" aria-modal="true" aria-label={labels.menu}
        className={"fixed inset-0 z-(--z-menu) flex flex-col pt-6 px-gutter pb-12 overflow-y-auto bg-x-black text-text-inv "
          + (menuOpen
            ? "visible [clip-path:circle(150%_at_calc(100%_-_44px)_32px)] rtl:[clip-path:circle(150%_at_44px_32px)] [transition:clip-path_600ms_var(--ease-out),visibility_0s]"
            : "invisible [clip-path:circle(0%_at_calc(100%_-_44px)_32px)] rtl:[clip-path:circle(0%_at_44px_32px)] [transition:clip-path_600ms_var(--ease-out),visibility_0s_linear_600ms]")}>
        <div className="flex justify-between items-center mb-12">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, sized by CSS */}
          <img src={LOGO_HORIZONTAL} alt="REFRATECH" width={161} height={32} className="h-8 w-auto" />
          <button ref={closeRef} type="button" aria-label={labels.closeMenu} onClick={() => setMenuOpen(false)}
            className="size-11 rounded-[50%] grid place-items-center [border:1px_solid_var(--c-border-inv)]"><IconClose className="size-5" /></button>
        </div>
        <nav aria-label={labels.mobile}>
          <ul>
            {nav.map((n, i) => (
              <li key={n.href}><Link href={n.href} aria-current={isCurrent(n.href)}
                className={MENU_LINK + (menuOpen ? "opacity-100 [transform:none] " + (MENU_LINK_DELAYS[i] ?? NO_DELAY) : "opacity-0 [transform:translateY(16px)] " + NO_DELAY)}>
                <small className="text-xs text-x-red font-text">0{i + 1}</small>{n.label}
              </Link></li>
            ))}
          </ul>
        </nav>
        <div className="mt-12 grid gap-6 text-sm text-text-inv-muted">
          <div>
            <h3 className="text-xs uppercase tracking-caps text-x-red mb-2">{labels.language}</h3>
            <div className="flex gap-2 flex-wrap">
              {langButtons("min-h-11 py-2 px-4 [border:1px_solid_var(--c-border-inv)] rounded-pill text-text-inv aria-[current=true]:[border-color:var(--x-red)] aria-[current=true]:text-x-red")}
            </div>
          </div>
          {menuLockups}
        </div>
      </div>
    </>
  );
}

/* Dark bar. Link size and spacing (--nav-fs / --nav-gap / --nav-pad) shrink with the
   width and with the nav-tight / nav-tighter fit steps.
   The blur is -webkit- only on purpose: that is what the production build of the old
   CSS shipped (its minifier dropped the standard property), so Chrome shows no blur.
   Restoring it is a visible change, left out of the migration. */
const HEADER = "sticky top-0 z-(--z-header) bg-[rgba(8,11,14,0.94)] [-webkit-backdrop-filter:saturate(160%)_blur(14px)] [border-block-end:1px_solid_var(--x-line)] text-x-gray [&_:focus-visible]:outline-x-white [transition:box-shadow_var(--dur-med),background_var(--dur-med)] [--nav-fs:1rem] [--nav-gap:1.1rem] [--nav-pad:6px] header-scrolled:bg-[rgba(8,11,14,0.97)] header-scrolled:[box-shadow:0_10px_30px_-12px_rgba(0,0,0,0.7)] lte-1540:[--nav-fs:0.9375rem] lte-1540:[--nav-gap:0.8rem] lte-1540:[--nav-pad:5px] lte-1300:[--nav-gap:0.5rem] lte-1100:[--nav-fs:0.875rem] lte-1100:[--nav-gap:0.35rem] lte-1100:[--nav-pad:4px] nav-tight:[--nav-fs:0.9375rem] nav-tight:[--nav-gap:0.55rem] nav-tight:[--nav-pad:5px] nav-tighter:[--nav-fs:0.875rem] nav-tighter:[--nav-gap:0.35rem] nav-tighter:[--nav-pad:4px]";

/* Desktop link: short red underline, half on hover, full on the current page. */
const NAV_LINK = "relative inline-flex items-center h-full px-(--nav-pad) whitespace-nowrap font-text text-(length:--nav-fs) font-medium text-[rgba(255,255,255,0.78)] [transition:color_var(--dur-fast)] hover:text-x-white aria-[current=page]:text-x-white aria-[current=page]:font-semibold after:absolute after:inset-x-(--nav-pad) after:bottom-[18px] after:h-0.5 after:bg-x-red after:rounded-[2px] after:[transform:scaleX(0)] after:[transition:transform_var(--dur-med)_var(--ease-out)] hover:after:[transform:scaleX(0.5)] aria-[current=page]:after:[transform:scaleX(1)] header-scrolled:after:bottom-[14px]";

/* Mobile menu link; when the menu opens the links rise in one after another. */
const MENU_LINK = "flex items-baseline gap-4 py-3 [border-block-end:1px_solid_var(--c-border-inv)] font-heading text-xl font-medium [transition-property:color,opacity,transform] [transition-duration:var(--dur-fast),var(--dur-med),var(--dur-med)] [transition-timing-function:ease,var(--ease-out),var(--ease-out)] [transition-behavior:normal,normal,normal] hover:text-x-red aria-[current=page]:text-x-red ";
/* one delay per transition, as the old shorthand computed it; the open-menu delay is a single value */
const NO_DELAY = "[transition-delay:0s,0s,0s]";
const MENU_LINK_DELAYS = ["[transition-delay:120ms]", "[transition-delay:160ms]", "[transition-delay:200ms]", "[transition-delay:240ms]",
  "[transition-delay:280ms]", "[transition-delay:320ms]", "[transition-delay:360ms]"];
