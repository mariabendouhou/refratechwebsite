import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import HeroFire from "@/components/home/HeroFire";
import PartnersStrip from "@/components/home/PartnersStrip";
import FiguresChart from "@/components/home/FiguresChart";
import Cutaway from "@/components/home/Cutaway";
import SolutionsExplorer from "@/components/home/SolutionsExplorer";
import { getPartnerLabels, getPartners, getSolutions } from "@/services/content";
import { buildPartnerViews } from "@/lib/project-views";
import { CONTAINER, SECTION, SECTION_HEAD_CENTER, SECTION_TITLE, DETAIL, DETAIL_MEDIA, DETAIL_TITLE, DETAIL_BODY, DETAIL_CLOSE } from "@/components/ui/shared";
import * as C from "@/components/home/home-classes";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "home", "REFRATECH SPA - Welcome to Refratech", "We are committed to minimizing CO2 emissions, in an active approach to sustainable development and respect for the environment.");
}

export default async function HomePage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale);
  const [partnerList, partnerLabels, solutions] = await Promise.all([getPartners(), getPartnerLabels(locale), getSolutions()]);
  const partners = buildPartnerViews(partnerList, partnerLabels.sectors, locale);
  /* the red catalogue button: the visitor's language (French for Arabic visitors) */
  const catBtn = (cat: string) => (cat === (locale === "en" ? "en" : "fr") ? C.HERO_BTN_PRIMARY : C.HERO_BTN);
  return (
    <main id="main" className="page-home">
      {/* ================= HERO (2026 redesign) =================
         ONE fixed photo (client-supplied furnace, assets/img/hero/) — no slider.
         Copy sits on the dark left side of the photo in every language. */}
      <section className={C.HERO} aria-labelledby="hero-title">
        <div className={C.HERO_MEDIA} aria-hidden="true">
          <picture>
            <source media="(max-width: 760px)" srcSet="/assets/img/hero/furnace-phone.webp" />
            <img src="/assets/img/hero/furnace.webp" srcSet="/assets/img/hero/furnace-1100.webp 1100w, /assets/img/hero/furnace.webp 1671w" sizes="100vw" alt="" width="1671" height="941" fetchPriority="high" />
          </picture>
        </div>
        {" "}
        {/* Furnace ignition layers (assets/js/pages/hero-fire.js): WebGL flames + haze, CSS glow, canvas sparks */}
        {" "}
        <canvas id="hero-fire" className={C.HERO_LAYER} aria-hidden="true" />
        {" "}
        <div className={C.HERO_GLOW} aria-hidden="true" />
        {" "}
        <canvas className={"hero__sparks " + C.HERO_LAYER} aria-hidden="true" />
        <HeroFire />
        {" "}
        <div className={C.HERO_LAYOUT}>
          <div className={C.HERO_CONTENT}>
            <p className={C.HERO_EYEBROW} lang="fr" dir="ltr" translate="no" data-reveal="">{"EXCELLENCE INDUSTRIELLE · REFRATECH SPA"}</p>
            <h1 className={C.HERO_TITLE} id="hero-title" data-reveal="" style={{ "--reveal-delay": "120ms" }}>
              {" "}
              <span className={C.HERO_LINE}>{t("Thermal & Industrial Solutions")}</span>
              {" "}
              <span className={C.HERO_LINE_ACCENT}>{t("to International Standards")}</span>
              {" "}
            </h1>
            <div className={C.HERO_ECO} data-reveal="" style={{ "--reveal-delay": "260ms" }}>
              <svg className={C.HERO_LEAF} viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 29V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M16 21C10 21 5 17 4 10c6 0 11 3 12 11z" fill="currentColor" />
                <path d="M16 18c1-7 6-11 12-11-1 7-5 11-12 11z" fill="currentColor" opacity=".8" />
                <path d="M16 15c-2-4-2-8 0-12 2 4 2 8 0 12z" fill="currentColor" />
              </svg>
              <p className={C.HERO_LEAD}>
                {t("We are committed to minimizing CO2 emissions, in an active approach to sustainable development and respect for the environment.")}
              </p>
            </div>
            {/* Catalogue buttons (EN + FR). The one in the visitor's language is the red, primary one; Arabic visitors get the French one (catBtn). */}
            <div className={C.HERO_CTAS} data-reveal="" style={{ "--reveal-delay": "380ms" }}>
              {" "}
              <a className={catBtn("en")} data-cat="en" href="https://online.fliphtml5.com/refratechalgerie/zkqc/" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
                  <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
                </svg>
                {" "}
                <span>{t("English Catalogue")}</span>
                {" "}
              </a>
              {" "}
              <a className={catBtn("fr")} data-cat="fr" href="https://online.fliphtml5.com/refratechalgerie/aevc/" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
                  <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
                </svg>
                {" "}
                <span>{t("French Catalogue")}</span>
                {" "}
              </a>
              {" "}
            </div>
          </div>
        </div>
      </section>
      {/* ================= FLOATING INDUSTRY PANEL (overlaps the hero's lower edge) =================
         Icons drawn in the style of the approved reference (red + black on a pale-red disc). */}
      <nav className={C.SECTORS} aria-label={t("Industries")}>
        <ul className={C.SECTORS_PANEL}>
          <li className={C.SECTOR_LI + " " + C.SECTOR_DELAYS[0]}>
            {" "}
            <Link className={C.SECTOR} href={`/${locale}/industries#cement`}>
              {" "}
              <span className={C.SECTOR_ICON} aria-hidden="true">
                <svg viewBox="0 0 48 48" stroke="#1B1F24" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                  <path d="M9 7h5v6H9z" fill="#F3162B" />
                  <path d="M7 13h9v28H7z" fill="#F3162B" />
                  <path d="M16 24l8-5v5l8-5v5l8-5v22H16z" fill="#F3162B" />
                  <path d="M33 10h5v12h-5z" fill="#F3162B" />
                  <path d="M10 18h3M10 23h3M10 28h3" />
                  <path d="M20 29h4v4h-4zM28 29h4v4h-4zM36 29h2v4" fill="#1B1F24" />
                  <path d="M4 41h40" />
                </svg>
              </span>
              {" "}
              <span className={C.SECTOR_LABEL}>{t("Cement Plants")}</span>
              {" "}
            </Link>
            {" "}
          </li>
          <li className={C.SECTOR_LI + " " + C.SECTOR_DELAYS[1]}>
            {" "}
            <Link className={C.SECTOR} href={`/${locale}/industries#oil`}>
              {" "}
              <span className={C.SECTOR_ICON} aria-hidden="true">
                <svg viewBox="0 0 48 48" stroke="#1B1F24" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                  <path d="M24 3c2 2.5 2.6 4.2 1.6 6-.5.9-1.4 1.4-1.6 1.4s-1.4-.5-1.8-1.5C21.4 7.2 22 5.5 24 3z" fill="#F3162B" />
                  <path d="M20.5 41V15a3.5 3.5 0 0 1 7 0v26z" fill="#F3162B" />
                  <path d="M10 41V20a3 3 0 0 1 6 0v21z" fill="#F3162B" />
                  <path d="M32 41V24a3 3 0 0 1 6 0v17z" fill="#F3162B" />
                  <path d="M20.5 20h7M20.5 27h7M20.5 34h7M10 26h6M10 33h6M32 30h6M32 36h6" />
                  <path d="M16 30h4.5M27.5 31H32" />
                  <path d="M5 41h38" />
                </svg>
              </span>
              {" "}
              <span className={C.SECTOR_LABEL}>{t("Oil & Gas")}</span>
              {" "}
            </Link>
            {" "}
          </li>
          <li className={C.SECTOR_LI + " " + C.SECTOR_DELAYS[2]}>
            {" "}
            <Link className={C.SECTOR} href={`/${locale}/industries#steel`}>
              {" "}
              <span className={C.SECTOR_ICON} aria-hidden="true">
                <svg viewBox="2 6 44 42" stroke="#1B1F24" strokeWidth="1.6" strokeLinejoin="round">
                  <path d="M18 28l16-12v12L18 40z" fill="#A70D1D" />
                  <path d="M18 40h6l16-12h-6z" fill="#F3162B" />
                  <path d="M24 40l16-12v4L24 44z" fill="#A70D1D" />
                  <path d="M6 24h18l16-12H22z" fill="#F3162B" />
                  <path d="M24 24l16-12v4L24 28z" fill="#A70D1D" />
                  <path d="M6 24h18v4h-6v12h6v4H6v-4h6V28H6z" fill="#F3162B" />
                </svg>
              </span>
              {" "}
              <span className={C.SECTOR_LABEL}>{t("Steel Industry")}</span>
              {" "}
            </Link>
            {" "}
          </li>
          <li className={C.SECTOR_LI + " " + C.SECTOR_DELAYS[3]}>
            {" "}
            <Link className={C.SECTOR} href={`/${locale}/industries#diverse`}>
              {" "}
              <span className={C.SECTOR_ICON} aria-hidden="true">
                <svg viewBox="0 0 48 48" stroke="#1B1F24" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                  <path d="M30 17V8h5v9M37 17v-6h5v30" fill="none" />
                  <path d="M30 8h5v13h-5zM37 11h5v30h-5z" fill="#F3162B" />
                  <path d="M6 41V25l8-6v6l8-6v6l8-6v22z" fill="#F3162B" />
                  <path d="M30 41V21h7v20z" fill="#F3162B" />
                  <path d="M10 30h3v4h-3zM17 30h3v4h-3zM24 30h3v4h-3z" fill="#1B1F24" />
                  <path d="M31.5 5.5a2 2 0 0 1 3-1.5 2.2 2.2 0 0 1 3.6 1.2M38.5 8.5a2 2 0 0 1 3-1.5 2.2 2.2 0 0 1 3.4 1.4" fill="none" />
                  <path d="M3 41h42" />
                </svg>
              </span>
              {" "}
              <span className={C.SECTOR_LABEL}>{t("Divers industries")}</span>
              {" "}
            </Link>
            {" "}
          </li>
        </ul>
      </nav>
      {/* ================= PARTNER / PROJECT LOGOS =================
         Reference display only: sector chips filter the strip, logos are not clickable. */}
      <PartnersStrip partners={partners.views} chips={partners.chips} label={t("Partners")} />
      {/* ================= BUSINESS FIGURES ================= */}
      <section className={SECTION + " " + C.FIGURES} aria-labelledby="figures-title">
        {/* background: multi-layer gradient in C.FIGURES (home-classes.ts) */}
        <div className={"container " + CONTAINER + " " + C.FIGURES_INNER}>
          <header className={SECTION_HEAD_CENTER} data-reveal=""><h2 className={SECTION_TITLE + " after:mx-auto"} id="figures-title">{t("Business figures development")}</h2></header>
          <FiguresChart />
          <div className={C.STATS}>
            <div className={C.STAT} data-reveal="" style={{ "--reveal-delay": "0ms" }}>
              {/* medal: gradient disc + white star + ribbon */}
              <svg className={C.STAT_ICON} viewBox="0 0 48 48" aria-hidden="true">
                <defs>
                  <linearGradient id="stat-g1" x1="14" y1="6" x2="34" y2="28" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FF5A66" />
                    <stop offset="1" stopColor="#C8101F" />
                  </linearGradient>
                </defs>
                <path d="M17 24 12 43l12-7 12 7-5-19" fill="#ED1C2E" opacity=".22" />
                <circle cx="24" cy="16" r="11.5" fill="url(#stat-g1)" />
                <circle cx="24" cy="16" r="8" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" />
                <path d="M24 10.6l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="#fff" />
              </svg>
              {" "}
              <span className={C.STAT_VALUE} data-count="9" data-suffix="+">{t("9+")}</span>
              {" "}
              <span className={C.STAT_LABEL}>{t("Years of Excellence")}</span>
              {" "}
            </div>
            <div className={C.STAT} data-reveal="" style={{ "--reveal-delay": "100ms" }}>
              {/* factory: tinted back skyline + gradient front with white windows */}
              <svg className={C.STAT_ICON} viewBox="0 0 48 48" aria-hidden="true">
                <defs>
                  <linearGradient id="stat-g2" x1="24" y1="10" x2="42" y2="38" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FF5A66" />
                    <stop offset="1" stopColor="#C8101F" />
                  </linearGradient>
                </defs>
                <rect x="33" y="10" width="4" height="9" rx="1" fill="url(#stat-g2)" opacity=".55" />
                <rect x="8" y="22" width="6" height="16" rx="1" fill="#ED1C2E" opacity=".2" />
                <rect x="16" y="16" width="7" height="22" rx="1" fill="#ED1C2E" opacity=".35" />
                <path d="M25 38V20l6.5 4.5V20l6.5 4.5V38z" fill="url(#stat-g2)" />
                <circle cx="29" cy="26" r="1.4" fill="#fff" />
                <circle cx="33.5" cy="26" r="1.4" fill="#fff" />
                <circle cx="29" cy="31" r="1.4" fill="#fff" />
                <circle cx="33.5" cy="31" r="1.4" fill="#fff" />
                <rect x="6" y="38" width="36" height="2.6" rx="1.3" fill="#ED1C2E" opacity=".25" />
              </svg>
              {" "}
              <span className={C.STAT_VALUE} data-count="370" data-suffix="+">{t("370+")}</span>
              {" "}
              <span className={C.STAT_LABEL}>{t("Projects Completed")}</span>
              {" "}
            </div>
            <div className={C.STAT} data-reveal="" style={{ "--reveal-delay": "200ms" }}>
              {/* leaf: gradient leaf + white midrib + CO2 puffs */}
              <svg className={C.STAT_ICON} viewBox="0 0 48 48" aria-hidden="true">
                <defs>
                  <linearGradient id="stat-g3" x1="12" y1="32" x2="36" y2="8" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#C8101F" />
                    <stop offset="1" stopColor="#FF5A66" />
                  </linearGradient>
                </defs>
                <circle cx="9" cy="14" r="3" fill="#ED1C2E" opacity=".25" />
                <circle cx="5" cy="22" r="2" fill="#ED1C2E" opacity=".18" />
                <circle cx="9" cy="29" r="1.4" fill="#ED1C2E" opacity=".14" />
                <path d="M36 7c3.5 10.5-.8 22.6-11 26.7-6.2 2.5-12.4.9-14.6-2.1C13.6 19.5 22.5 11.4 36 7z" fill="url(#stat-g3)" />
                <path d="M13 32C19 24 28 16.5 35 9.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".85" />
              </svg>
              {" "}
              <span className={C.STAT_VALUE_TEXT}>{t("Lowering CO₂ emissions")}</span>
              {" "}
            </div>
            <div className={C.STAT} data-reveal="" style={{ "--reveal-delay": "300ms" }}>
              {/* seal badge: gradient rosette + white check */}
              <svg className={C.STAT_ICON} viewBox="0 0 48 48" aria-hidden="true">
                <defs>
                  <linearGradient id="stat-g4" x1="10" y1="6" x2="38" y2="36" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FF5A66" />
                    <stop offset="1" stopColor="#C8101F" />
                  </linearGradient>
                </defs>
                <path d="M24 3.5l3.4 2.5 4.2-.5 1.6 3.9 3.9 1.6-.5 4.2 2.5 3.4-2.5 3.4.5 4.2-3.9 1.6-1.6 3.9-4.2-.5-3.4 2.5-3.4-2.5-4.2.5-1.6-3.9-3.9-1.6.5-4.2L7.9 19.6l2.5-3.4-.5-4.2 3.9-1.6 1.6-3.9 4.2.5z" fill="url(#stat-g4)" />
                <path d="M17.5 20.5l4.5 4.5 9-9" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              {" "}
              <span className={C.STAT_VALUE} data-count="99" data-suffix="%">{t("99%")}</span>
              {" "}
              <span className={C.STAT_LABEL}>{t("Client Satisfaction")}</span>
              {" "}
            </div>
          </div>
        </div>
      </section>
      {/* ================= INSIDE THE LINING — scroll cutaway (assets/js/cutaway.js) =================
         Layer order is set in cutaway.js (LAYERS) — PENDING ENGINEERING REVIEW BY REFRATECH.
         Captions are the first sentences of existing texts (Industries, Our Solutions). */}
      <section className={C.CUTAWAY} data-cutaway="" aria-label={t("Cement Plants")}>
        <Cutaway labels={Object.fromEntries(["Ceramic Fiber", "Refractory Concrete", "Refractory Brickwork"].map(k => [k, t(k)]))} />
        <div className={C.CUTAWAY_STICKY}>
          <div className={CONTAINER + " " + C.CUTAWAY_GRID}>
            <div className={C.CUTAWAY_STAGE}><div className={C.CUTAWAY_LABELS} /></div>
            <div className={C.CUTAWAY_PANEL}>
              <div className={C.CUTAWAY_DOTS} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <ol className={C.CUTAWAY_STEPS}>
                <li className={C.CUT_STEP} data-step="0">
                  {" "}
                  <span className={C.CUT_STEP_NUM} aria-hidden="true">{t("01")}</span>
                  {" "}
                  <span className={C.CUT_STEP_EYEBROW}>{t("Cement Plants")}</span>
                  {" "}
                  <p className={C.CUT_STEP_INTRO}>
                    {t("Rotary kilns play a central role in cement production and require high-performance refractory linings to protect structures from extreme temperatures and corrosive gases.")}
                  </p>
                </li>
                <li className={C.CUT_STEP} data-step="1">
                  {" "}
                  <span className={C.CUT_STEP_NUM} aria-hidden="true">{t("02")}</span>
                  {" "}
                  <h3 className={C.CUT_STEP_TITLE}>{t("Ceramic Fiber")}</h3>
                  <p className={C.CUT_STEP_TEXT}>
                    {t("Refractory ceramic fibers (RCF), composed mainly of alumina and silicates, are distinguished by their light weight, thermal stability, and exceptional resistance to high temperatures.")}
                  </p>
                  {" "}
                  <button className={C.CUT_STEP_MORE} type="button" data-dialog="sol-3" aria-haspopup="dialog">
                    {t("View Details ")}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </button>
                  {" "}
                </li>
                <li className={C.CUT_STEP} data-step="2">
                  {" "}
                  <span className={C.CUT_STEP_NUM} aria-hidden="true">{t("03")}</span>
                  {" "}
                  <h3 className={C.CUT_STEP_TITLE}>{t("Refractory Concrete")}</h3>
                  <p className={C.CUT_STEP_TEXT}>
                    {t("Our company provides high-quality refractory concrete solutions perfectly tailored to each client’s specific needs.")}
                  </p>
                  {" "}
                  <button className={C.CUT_STEP_MORE} type="button" data-dialog="sol-1" aria-haspopup="dialog">
                    {t("View Details ")}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </button>
                  {" "}
                </li>
                <li className={C.CUT_STEP} data-step="3">
                  {" "}
                  <span className={C.CUT_STEP_NUM} aria-hidden="true">{t("04")}</span>
                  {" "}
                  <h3 className={C.CUT_STEP_TITLE}>{t("Refractory Brickwork")}</h3>
                  <p className={C.CUT_STEP_TEXT}>
                    {t("Installing refractory bricks requires a thorough study of the chemical, mechanical, and thermal constraints, as well as proper surface preparation to ensure stability.")}
                  </p>
                  {" "}
                  <button className={C.CUT_STEP_MORE} type="button" data-dialog="sol-2" aria-haspopup="dialog">
                    {t("View Details ")}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </button>
                  {" "}
                </li>
                <li className={C.CUT_STEP} data-step="4">
                  {" "}
                  <span className={C.CUT_STEP_NUM} aria-hidden="true">{t("05")}</span>
                  {" "}
                  <h3 className={C.CUT_STEP_TITLE}>{t("REDUCTION ON CO² EMISSIONS")}</h3>
                  <p className={C.CUT_STEP_TEXT}>
                    {t("At REFRATECH SPA, environmental responsibility is at the core of our industrial strategy.")}
                  </p>
                  {" "}
                  <button className={C.CUT_STEP_MORE} type="button" data-dialog="sol-5" aria-haspopup="dialog">
                    {t("View Details ")}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </button>
                  {" "}
                </li>
              </ol>
            </div>
          </div>
          <div className={C.CUTAWAY_PROGRESS} aria-hidden="true"><i /></div>
        </div>
      </section>
      {/* ================= OUR SOLUTIONS — service explorer =================
         content/data/solutions.json + components/home/home-classes.ts.
         Desktop: click a service in the list (or a dot) to show it; the page scrolls normally.
         Phones: stacked cards. "View Details" opens the popups below (#sol-1 … #sol-11, sol-11 = Inspection).
         "Installation" groups Refractory Concrete (sol-1), Refractory Brickwork (sol-2) and Ceramic Fiber (sol-3):
         its button opens / closes a panel with the three, each linking to its own popup. */}
      <SolutionsExplorer title={t("Our Solutions")} labels={{ more: t("View Details"), expand: t("See the 3 solutions"), close: t("Close"), group: t("Installation solutions") }}
        data={solutions.map(d => ({
          n: d.n, name: t(d.name), icon: d.icon, image: d.image, dialog: d.dialog, lead: (d[locale] || d.en).lead,
          items: d.items?.map(x => ({ name: t(x.name), icon: x.icon, image: x.image, dialog: x.dialog, lead: (x[locale] || x.en).lead })),
        }))} />
      {/* ================= SOLUTION DETAIL DIALOGS (text verbatim from the live site) ================= */}
      <dialog className={DETAIL} id="sol-1" aria-labelledby="sol-1-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/refractory-concrete-gunning-800.webp" alt="" loading="lazy" width={800} height={500} />
          <h2 className={DETAIL_TITLE} id="sol-1-t">{t("Refractory Concrete")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("Our company provides high-quality refractory concrete solutions perfectly tailored to each client’s specific needs. Specialized in supplying gunning refractory concrete, we ensure exceptional mechanical strength and durability, making it ideal for industrial applications and environments subjected to extreme thermal constraints. In addition, these sprayed refractory concretes allow significant time savings during urgent repairs, enabling our clients to restart their production units quickly after an incident. In parallel, our cast and vibrated refractory concretes offer optimal homogeneity and reliability thanks to controlled, precise, and compact vibration. This guarantees consistent long-term performance in tensile, compressive, and flexural strength. These two concrete ranges cover a wide variety of applications, combining performance, uniformity, and longevity. By working closely with our clients, we ensure the delivery of tailored solutions that meet deadlines and budget requirements, thereby supporting the success and long-term reliability of every project.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-2" aria-labelledby="sol-2-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/refractory-brickwork-800.webp" alt="" loading="lazy" width={800} height={500} />
          <h2 className={DETAIL_TITLE} id="sol-2-t">{t("Refractory Brickwork")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("Installing refractory bricks requires a thorough study of the chemical, mechanical, and thermal constraints, as well as proper surface preparation to ensure stability. It is essential to select high-quality, heat-resistant bricks and to lay them using correctly applied refractory mortar, allowing sufficient drying time while checking alignment and incorporating expansion joints to prevent cracking. Finally, the system must undergo a gradual temperature increase to avoid thermal shock and ensure long-term performance and durability.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-3" aria-labelledby="sol-3-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/media/img-fibre.jpeg" alt="" loading="lazy" width={1080} height={720} />
          <h2 className={DETAIL_TITLE} id="sol-3-t">{t("Ceramic Fiber")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("Refractory ceramic fibers (RCF), composed mainly of alumina and silicates, are distinguished by their light weight, thermal stability, and exceptional resistance to high temperatures. They provide excellent thermal insulation while maintaining their performance in oxidizing, corrosive, or chemically aggressive environments. Thanks to these properties, ceramic fibers represent an ideal solution for industrial applications requiring energy efficiency, durability, and reliability.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-4" aria-labelledby="sol-4-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/media/Furniture.jpg" alt="" loading="lazy" width={720} height={960} />
          <h2 className={DETAIL_TITLE} id="sol-4-t">{t("SUPPLY")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("We specialize in the production and supply of high-quality refractory concretes, tailored to each client’s technical requirements. Our products meet the highest industrial standards, ensuring reliable supply, consistent performance, and long-term durability. Quality, reliability, and customer satisfaction are at the core of our commitment, forming the basis of trusted and lasting partnerships.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-5" aria-labelledby="sol-5-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/co2-emissions-800.webp" alt="" loading="lazy" width={800} height={600} />
          <h2 className={DETAIL_TITLE} id="sol-5-t">{t("REDUCTION ON CO² EMISSIONS")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("At REFRATECH SPA, environmental responsibility is at the core of our industrial strategy. Aware of the sector’s impact on global CO₂ emissions, we implement a rigorous technical approach aimed at reducing greenhouse gas emissions by optimizing the energy efficiency of our processes. Our refractory solutions are designed in accordance with the latest international standards in thermal performance, durability, and energy efficiency, thereby contributing to compliance with emerging global industrial decarbonization requirements.")}
          </p>
          <p>
            {t("🌍 Carbon Footprint reduction: Our advanced refractory materials help industries operate more efficiently, reducing energy consumption and emissions.")}
          </p>
          <p>
            {t("♻ Sustainable Materials: We prioritize recyclable and eco-friendly materials in our manufacturing processes.")}
          </p>
          <p>
            {t("🔬 Innovation for Tomorrow: Continuous research and development of cleaner technologies and processes.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-6" aria-labelledby="sol-6-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/technical-study-800.webp" alt="" loading="lazy" width={800} height={635} />
          <h2 className={DETAIL_TITLE} id="sol-6-t">{t("STUDY")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("At REFRATECH, every project is subject to a rigorous technical study, from initial analysis to final validation, ensuring reliable and compliant solutions. Our multidisciplinary expertise allows us to anticipate risks and optimize performance, safety, and durability. Each study concludes with a detailed diagnostic to assess equipment condition and recommend corrective or preventive actions, delivering customized and sustainable solutions for improved industrial performance.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-7" aria-labelledby="sol-7-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/formation-800.webp" alt="" loading="lazy" width={800} height={370} />
          <h2 className={DETAIL_TITLE} id="sol-7-t">{t("TRAINING")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("We provide free training programs for our clients, combining theory and practice to ensure best practices in handling concrete and refractory products. These sessions help prevent defects, improve performance, and extend the durability of installations, reflecting our commitment to quality, expertise, and long-term client success.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-8" aria-labelledby="sol-8-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/mechanical-works-800.webp" alt="" loading="lazy" width={800} height={501} />
          <h2 className={DETAIL_TITLE} id="sol-8-t">{t("Mechanical Installations & MAINTENANCE")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("Our company has highly qualified teams specializing in the maintenance and installation of refractory and mechanical equipment. We ensure the repair, renovation, and construction of new installations in full compliance with the most demanding standards. Thanks to our recognized technical expertise, we provide tailor-made solutions adapted to the specific needs of each client. Our preventive and corrective maintenance services guarantee the reliability, performance, and longevity of industrial equipment across all sectors, including those involving high-temperature applications. Refratech is committed to delivering safe, efficient, and durable interventions, ensuring complete peace of mind for its partners.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-9" aria-labelledby="sol-9-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/dry-out-800.webp" alt="" loading="lazy" width={800} height={533} />
          <h2 className={DETAIL_TITLE} id="sol-9-t">{t("DRY OUT")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("Our company has the technical capabilities to carry out the drying of refractory products in accordance with applicable industrial standards. This process allows precise control of temperature and drying time, ensuring safe commissioning, improved thermal performance, and extended service life of refractory installations. This service is part of our comprehensive offering, covering everything from technical studies and diagnostics to industrial refractory maintenance of high-temperature equipment.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-10" aria-labelledby="sol-10-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/media/img-ropework.jpeg" alt="" loading="lazy" width={768} height={1020} />
          <h2 className={DETAIL_TITLE} id="sol-10-t">{t("Rope Access Works")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("Our company provides specialized rope access services carried out by certified technicians trained according to the strictest safety standards. This method allows efficient intervention in hard-to-reach areas without the need to erect long and costly scaffolding, enabling precise inspections to detect any structural defects, identify urgent issues, and determine what can be scheduled and organized for a future shutdown. We also perform repairs and maintenance by rope access in the concerned areas, ensuring safety, stability, time savings by avoiding scaffolding installation, and long-term durability of the facilities. Ideal for the construction and industrial sectors, particularly in mechanical maintenance and refractory works, this solution combines efficiency, speed, and cost-effectiveness while minimizing operational downtime.")}
          </p>
        </div>
      </dialog>
      <dialog className={DETAIL} id="sol-11" aria-labelledby="sol-11-t">
        {" "}
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        {" "}
        <div className={DETAIL_MEDIA}>
          <Image src="/assets/img/solutions/inspection-800.webp" alt="" loading="lazy" width={800} height={683} />
          <h2 className={DETAIL_TITLE} id="sol-11-t">{t("Inspection")}</h2>
        </div>
        <div className={DETAIL_BODY}>
          <p>
            {t("REFRATECH inspects and detects the condition of furnaces and high-temperature equipment, combining thermal inspection through infrared technology with careful visual surveys. Our teams detect and map red spots, hot spots, overheating and cracks, then assess the true condition of the lining and equipment — wear, overheating and anomalies — to prevent failures before they occur. Every campaign ends with data analysis and clear, actionable reports, with clients receiving recommendations ready for implementation. All work is carried out to international standards — ISO 9001, ISO 14001, ISO 45001, API 936, API 580 and ASTM International — as part of a turnkey approach from inspection to long-term performance: assessment and audit, equipment and technology, installation and integration, and ongoing monitoring.")}
          </p>
        </div>
      </dialog>
    </main>
  );
}
