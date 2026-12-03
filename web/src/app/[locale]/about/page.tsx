import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { CONTAINER, SECTION, SECTION_ALT, SECTION_HEAD_CENTER, SECTION_TITLE, PAGE_HERO, PAGE_HERO_MEDIA, PAGE_HERO_IMG, BREADCRUMB, PAGE_HERO_TITLE, PAGE_HERO_LEAD } from "@/components/ui/shared";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "about", "About Us - REFRATECH SPA", "Leading the future of refractory solutions");
}

export default async function AboutPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale);
  return (
    <main id="main" className="page-about">
      {/* ================= PAGE HERO ================= */}
      <section className={PAGE_HERO} aria-labelledby="page-title">
        <div className={PAGE_HERO_MEDIA} data-parallax="0.2" aria-hidden="true">
          <Image className={PAGE_HERO_IMG} src="/assets/img/hero/about-engineer.webp" alt="" fetchPriority="high" width={1536} height={1024} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className={BREADCRUMB}>
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("About Us")}</li>
            </ol>
          </nav>
          <h1 className={PAGE_HERO_TITLE} id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("About Us")}</h1>
          <p className={PAGE_HERO_LEAD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>{t("Leading the future of refractory solutions")}</p>
        </div>
      </section>
      {/* ================= OUR STORY ================= */}
      <section className={SECTION} aria-labelledby="story-title">
        <div className={CONTAINER + " " + EDITORIAL}>
          <div>
            {" "}
            <span className={INDEX} aria-hidden="true">{t("01")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " mb-8"} id="story-title" data-reveal="">{t("Our Story")}</h2>
            <ol className={TIMELINE} data-timeline="">
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("Founded in 2018, REFRATECH has gradually established itself as a trusted industrial partner in the Algerian market. Drawing on its technical expertise and its commitment to innovation and sustainability, the company supports its clients in their industrial projects by offering reliable, high-performance solutions tailored to the requirements of each sector.")}
              </li>
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("REFRATECH is certified to ISO 9001, ISO 14001, ISO 45001, and ISO 50001 standards, reflecting its commitment to quality, environmental responsibility, occupational health and safety, and energy efficiency.")}
              </li>
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("Supported by a team of highly qualified professionals, the company offers a comprehensive range of services, products, and tailor-made technical solutions designed to meet the highest industrial requirements.")}
              </li>
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("At the core of its mission, REFRATECH supports its clients in optimizing thermal installations through solutions that reduce energy consumption, CO₂ emissions, equipment wear, maintenance costs, and production downtime.")}
              </li>
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("By focusing on sustainable industrial performance, the company positions itself as a strategic partner capable of delivering measurable added value to its clients.")}
              </li>
            </ol>
          </div>
          <div className={MEDIA} data-reveal="right">
            <figure className={FRAME}>
              <div className={FRAME_IMG}>
                <Image className={FRAME_PHOTO} src="/assets/img/media/about1.jpg" alt={t("Our Story")} loading="lazy" width={1080} height={720} />
              </div>
              <div className={BADGES} aria-label={t("International standards")}>
                <Image src="/assets/img/media/iso_logo_1781795242_ISO_9001-2015.webp" alt={t("ISO 9001")} width={1600} height={1318} loading="eager" />
                <Image src="/assets/img/media/iso_logo_1781795274_ISO_14001-2015.webp" alt={t("ISO 14001")} width={1126} height={928} loading="eager" />
                <Image src="/assets/img/media/iso_logo_1781795309_ISO_45001-2018.webp" alt={t("ISO 45001")} width={1600} height={1318} loading="eager" />
                <Image src="/assets/img/media/iso_logo_1781795349_ISO_50001-2018.webp" alt={t("ISO 50001")} width={1600} height={1319} loading="eager" />
                <Image src="/assets/img/brand/api.png" alt={t("API")} loading="lazy" width={2095} height={1162} />
                <Image src="/assets/img/brand/astm.png" alt={t("ASTM")} loading="lazy" width={2108} height={1678} />
              </div>
            </figure>
          </div>
        </div>
      </section>
      {/* ================= OUR STRENGTH (dark) ================= */}
      <section className={SECTION_ALT} aria-labelledby="strength-title">
        <div className={CONTAINER + " " + EDITORIAL_REVERSE}>
          <div className={MEDIA_FIRST} data-reveal="left">
            <figure className={FRAME}>
              <div className={FRAME_IMG}>
                <Image className={FRAME_PHOTO} src="/assets/img/media/about-strength.webp" alt={t("Our Strength")} loading="lazy" width={1116} height={1409} />
              </div>
            </figure>
          </div>
          <div>
            {" "}
            <span className={INDEX} aria-hidden="true">{t("02")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " mb-8"} id="strength-title" data-reveal="">{t("Our Strength")}</h2>
            <ol className={TIMELINE} data-timeline="">
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("REFRATECH's strength lies in its ability to adapt to the complexity of large-scale industrial projects while ensuring customer satisfaction, operational safety, and long-term reliability.")}
              </li>
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("Its solutions enable industrial facilities to operate at full capacity by preventing thermal and mechanical failures, thereby ensuring operational continuity and enhanced productivity.")}
              </li>
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("Through this approach, REFRATECH has strengthened its presence across several strategic sectors, including oil and gas, refining, steel production, the cement industry, ammonia production units, the chemical industry, and other heavy industries.")}
              </li>
              <li className={TIMELINE_ITEM} data-reveal="">
                {t("With a vision built on the combination of innovation, technical expertise, and sustainability, the company continues to contribute to the growth and competitiveness of industrial stakeholders in Algeria and internationally.")}
              </li>
            </ol>
          </div>
        </div>
      </section>
      {/* ================= OUR IMPACT ================= */}
      <section className={SECTION} aria-labelledby="impact-title">
        <div className={CONTAINER}>
          <header className={SECTION_HEAD_CENTER} data-reveal="">
            {" "}
            <span className={INDEX} aria-hidden="true">{t("03")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " after:mx-auto"} id="impact-title">{t("Our Impact")}</h2>
          </header>
          <div className={IMPACT_GRID}>
            {/* Big feature card: industrial photo, white fade, red slashes */}
            <article className={FEATURE} data-reveal="">
              <svg className={FEATURE_SLASHES} viewBox="0 0 190 330" preserveAspectRatio="xMinYMin slice" fill="#ED1C2E" aria-hidden="true">
                <path d="M0 0H64L5 330H-59z" />
                <path d="M92 0H114L55 330H33z" />
              </svg>
              <Image className={FEATURE_IMG} src="/assets/img/media/RAFFINERIE.png" alt={t("Cement plant skyline")} loading="lazy" width={612} height={408} />
              <div className={FEATURE_FADE} aria-hidden="true" />
              <div className={FEATURE_BODY}>
                {" "}
                <span className={FEATURE_VALUE} data-count="9" data-suffix="+">{t("9+")}</span>
                {" "}
                <span className={FEATURE_LABEL}>{t("Years of Excellence")}</span>
                {" "}
                <span className={FEATURE_RULE} aria-hidden="true" />
                {" "}
              </div>
            </article>
            <article className={CARD} data-reveal="" style={{ "--reveal-delay": "90ms" }}>
              <svg className={CARD_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5" />
                <path d="M14 6a6 6 0 0 1 6 6v3" />
                <path d="M4 15v-3a6 6 0 0 1 6-6" />
                <rect x="2" y="15" width="20" height="4" rx="1" />
              </svg>
              {" "}
              <span className={CARD_RULE} aria-hidden="true" />
              {" "}
              <span className={CARD_VALUE} data-count="370" data-suffix="+">{t("370+")}</span>
              {" "}
              <span className={CARD_LABEL}>{t("Projects Completed")}</span>
              {" "}
            </article>
            <article className={CARD} data-reveal="" style={{ "--reveal-delay": "180ms" }}>
              <svg className={CARD_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 20a10 10 0 0010-10 25.9 25.9 0 00-1.04-7.281 1 1 0 00-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0011 20" />
                <path d="M2 21a5 5 0 012.911-4.544C7.613 15.212 8.351 15.24 11 13" />
              </svg>
              {" "}
              <span className={CARD_RULE} aria-hidden="true" />
              {" "}
              <span className={CARD_VALUE_TEXT}>{t("Lowering CO₂ emissions")}</span>
              {" "}
            </article>
            <article className={CARD} data-reveal="" style={{ "--reveal-delay": "270ms" }}>
              <svg className={CARD_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
                <path d="m21 3 1 11h-2" />
                <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
                <path d="M3 4h8" />
              </svg>
              {" "}
              <span className={CARD_RULE} aria-hidden="true" />
              {" "}
              <span className={CARD_VALUE} data-count="99" data-suffix="%">{t("99%")}</span>
              {" "}
              <span className={CARD_LABEL}>{t("Client Satisfaction")}</span>
              {" "}
            </article>
          </div>
        </div>
      </section>
      {/* ================= OUR VALUES ================= */}
      <section className={SECTION_ALT} aria-labelledby="values-title">
        <div className={CONTAINER}>
          <header className={SECTION_HEAD_CENTER} data-reveal="">
            {" "}
            <span className={INDEX} aria-hidden="true">{t("04")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " after:mx-auto"} id="values-title">{t("Our Values")}</h2>
          </header>
          {/* ======== The 4 brand values (outline icon + name) separated by red dividers ======== */}
          <ul className={BRAND_VALUES} data-reveal="">
            <li className={BRAND_VALUE}>
              <svg className={BRAND_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3h12l4 6-10 13L2 9l4-6Z" />
                <path d="M11 3 8 9l4 13 4-13-3-6" />
                <path d="M2 9h20" />
              </svg>
              {" "}
              <span className={BRAND_TEXT}>
                <strong>{t("QUALITY")}</strong>
                <span>{t("Excellence in every detail")}</span>
              </span>
              {" "}
            </li>
            <li className={BRAND_VALUE}>
              <svg className={BRAND_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              {" "}
              <span className={BRAND_TEXT}>
                <strong>{t("SAFETY")}</strong>
                <span>{t("ISO 45001 certified company, where everyone returns home safe.")}</span>
              </span>
              {" "}
            </li>
            <li className={BRAND_VALUE}>
              <svg className={BRAND_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                <path d="M9 18h6" />
                <path d="M10 22h4" />
              </svg>
              {" "}
              <span className={BRAND_TEXT}>
                <strong>{t("INNOVATION")}</strong>
                <span>{t("Engineering better solutions")}</span>
              </span>
              {" "}
            </li>
            <li className={BRAND_VALUE}>
              <svg className={BRAND_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
                <path d="M21 16v2a4 4 0 0 1-4 4h-5" />
              </svg>
              {" "}
              <span className={BRAND_TEXT}>
                <strong>{t("Support")}</strong>
                <span>{t("Fast assistance, reliable solutions")}</span>
              </span>
              {" "}
            </li>
          </ul>
          <div className={VALUES}>
            {/* NOTE: "Our Mission" exists on the live page but is invisible there (stuck animation). */}
            <article className={VALUE_CARD} data-reveal="" style={{ "--reveal-delay": "0ms" }}>
              <div className={VALUE_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="10.4" cy="13.6" r="8" />
                  <circle cx="10.4" cy="13.6" r="4.6" />
                  <circle cx="10.4" cy="13.6" r="1.3" fill="currentColor" stroke="none" />
                  <path d="M10.4 13.6 19.4 4.6" />
                  <path d="M15.9 6.1l1.6 1.6" />
                  <path d="M17.3 4.7l1.6 1.6" />
                </svg>
              </div>
              <h3 className={VALUE_TITLE}>{t("Our Mission")}</h3>
              <p>
                {t("Improve the performance and reliability of thermal systems through customized refractory solutions. Reduce energy consumption and CO₂ emissions in line with environmental standards and sustainability goals.")}
              </p>
            </article>
            <article className={VALUE_CARD} data-reveal="" style={{ "--reveal-delay": "120ms" }}>
              <div className={VALUE_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M11 10.27 7 3.34" />
                  <path d="m11 13.73-4 6.93" />
                  <path d="M12 22v-2" />
                  <path d="M12 2v2" />
                  <path d="M14 12h8" />
                  <path d="m17 20.66-1-1.73" />
                  <path d="m17 3.34-1 1.73" />
                  <path d="M2 12h2" />
                  <path d="m20.66 17-1.73-1" />
                  <path d="m20.66 7-1.73 1" />
                  <path d="m3.34 17 1.73-1" />
                  <path d="m3.34 7 1.73 1" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="12" cy="12" r="8" />
                </svg>
              </div>
              <h3 className={VALUE_TITLE}>{t("Our Offer")}</h3>
              <ul>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Personalized Diagnostics & Technical Studies")}</span>
                </li>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Supply of High-Quality Refractory Materials")}</span>
                </li>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Installation & Maintenance")}</span>
                </li>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Equipment Drying & Start-Up Assistance")}</span>
                </li>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Solutions to Improve Energy Efficiency")}</span>
                </li>
              </ul>
            </article>
            <article className={VALUE_CARD} data-reveal="" style={{ "--reveal-delay": "240ms" }}>
              <div className={VALUE_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" />
                  <path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" />
                  <path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" />
                  <path d="M4 22h16" />
                  <path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" />
                  <path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" />
                </svg>
              </div>
              <h3 className={VALUE_TITLE}>{t("Why Us")}</h3>
              <ul>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Strong commitment to safety and sustainability")}</span>
                </li>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Proven experience in critical industries")}</span>
                </li>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Innovative technical solutions")}</span>
                </li>
                <li>
                  <span className={VALUE_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Turnkey project management capabilities")}</span>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ---------- Class strings (phase 6 of docs/TAILWIND_MIGRATION_PLAN.md; were styles/pages/about.css) ----------
   Cards that carry data-reveal keep the reveal's transition and transform while JS
   runs (the reveal rule outranked them): their own transition and hover lift are
   no-js: only. Same for the photo: with JS, the photo-wipe reveal sets its transition.
   Hook kept: frame__img (photo-wipe reveal in globals.css). */

/* Editorial split: text beside a framed photo (photo first in the reversed one);
   stacked under 900px, the photo back in source order. */
const EDITORIAL_BASE = "grid gap-[clamp(2rem,1rem+4vw,5rem)] [align-items:start] lte-900:grid-cols-[1fr]";
const EDITORIAL = EDITORIAL_BASE + " grid-cols-[1.1fr_0.9fr]";
const EDITORIAL_REVERSE = EDITORIAL_BASE + " grid-cols-[0.9fr_1.1fr]";
/** Section number above a title ("01"). */
const INDEX = "block font-heading font-semibold text-sm text-red tracking-[var(--tracking-label)] mb-3";

/* Timeline: paragraphs on a rail that fills as you scroll (--progress and
   is-reached are set by SiteEffects). */
const TIMELINE =
  "relative ps-12 " +
  "before:content-[''] before:absolute before:start-[7px] before:top-2 before:w-[2px] before:rounded-[2px] before:bottom-2 before:bg-border " +
  "after:content-[''] after:absolute after:start-[7px] after:top-2 after:w-[2px] after:rounded-[2px] after:h-[calc((100%-16px)*var(--progress,0))] " +
  "after:[background:linear-gradient(180deg,var(--c-red),var(--c-red-deep))] after:[box-shadow:0_0_12px_var(--c-red-glow)]";
const TIMELINE_ITEM =
  "relative text-text-muted [&+li]:mt-6 first:text-text first:text-md " +
  "before:content-[''] before:absolute before:z-1 before:start-[calc(-1*var(--sp-7)+1px)] before:top-[6px] before:size-[14px] before:rounded-[50%] " +
  "before:[background:var(--c-surface)] before:[border:2px_solid_var(--c-graphite-200)] " +
  "before:[transition:border-color_var(--dur-med),background_var(--dur-med),box-shadow_var(--dur-med)] " +
  "[&.is-reached]:before:[border-color:var(--c-red)] [&.is-reached]:before:[background:var(--c-red)] [&.is-reached]:before:[box-shadow:0_0_0_5px_var(--c-red-soft)]";

/* Framed photo, sticky beside the text on desktop; red corner mark; ISO badge strip. */
const MEDIA =
  "sticky top-[calc(var(--header-top-h)+var(--header-nav-h)+var(--sp-6))] lte-900:relative lte-900:top-0 lte-900:max-w-[520px]";
const MEDIA_FIRST = MEDIA + " order-[-1] lte-900:order-[0]";
const FRAME = "group/frame relative";
const FRAME_IMG =
  "frame__img relative z-1 overflow-hidden aspect-[4/5] rounded-[22px] [box-shadow:var(--sh-lg)] [background:var(--c-graphite-800)] lte-900:aspect-[4/3] " +
  "after:content-[''] after:absolute after:z-2 after:top-4 after:right-4 after:size-[54px] " +
  "after:[border-top:3px_solid_var(--c-red)] after:[border-right:3px_solid_var(--c-red)] after:rounded-tr-[7px] after:pointer-events-none";
const FRAME_PHOTO =
  "w-full h-full object-cover no-js:[transition:transform_1.2s_var(--ease-out)] group-hover/frame:[transform:scale(1.05)]";
const BADGES =
  "absolute z-2 start-4 bottom-4 flex gap-2 py-2 px-3 [background:rgba(255,255,255,0.9)] [-webkit-backdrop-filter:blur(8px)] [backdrop-filter:blur(8px)] " +
  "rounded-md [box-shadow:var(--sh-md)] [&_img]:h-[30px] [&_img]:w-auto " +
  "lte-600:start-3 lte-600:end-3 lte-600:bottom-3 lte-600:flex-wrap lte-600:justify-center lte-600:[gap:6px_var(--sp-2)] lte-600:[padding:6px_var(--sp-2)] lte-600:[&_img]:h-6";

/* Our Impact: big feature card (photo, white fade, red slashes) and three stat cards. */
const IMPACT_GRID =
  "grid grid-cols-[minmax(0,1.22fr)_repeat(3,minmax(0,1fr))] gap-4 lte-1024:grid-cols-[1fr_1fr] lte-560:grid-cols-[1fr]";
const FEATURE =
  "relative overflow-hidden rounded-[18px] min-h-[252px] [border:1px_solid_var(--c-border)] [background:var(--c-white)] [box-shadow:var(--sh-sm)] flex items-center " +
  "lte-1024:col-[1/-1] lte-1024:min-h-[210px]";
const FEATURE_IMG = "absolute inset-0 w-full h-full object-cover [object-position:62%_center] [filter:grayscale(1)]";
const FEATURE_FADE =
  "absolute inset-0 [background:linear-gradient(102deg,#fff_0%,#fff_60%,rgba(255,255,255,0.62)_78%,rgba(255,255,255,0.05)_100%)]";
/** Text kept in the white zone: clear of the slashes (start) and of the photo (end). */
const FEATURE_BODY =
  "relative z-3 w-full flex flex-col items-center text-center gap-1 ps-[clamp(64px,22%,200px)] pe-[clamp(48px,30%,320px)] " +
  "lte-560:ps-[21%] lte-560:pe-[clamp(40px,28%,120px)]";
const FEATURE_SLASHES = "absolute top-0 start-0 w-[20%] h-[58%] rtl:[transform:scaleX(-1)]";
const FEATURE_VALUE =
  "font-heading font-bold tabular-nums [font-size:clamp(4.5rem,5.6vw,5.6rem)] leading-none tracking-[-0.05em] text-red [text-shadow:0_2px_0_rgba(255,255,255,0.6)] " +
  "lte-560:[font-size:4.5rem]";
const FEATURE_LABEL = "font-heading font-semibold [font-size:1.32rem] text-black whitespace-nowrap lte-560:[font-size:1.05rem]";
const FEATURE_RULE = "w-[92px] h-1 bg-red rounded-[2px] mt-3";
/** Stat card (carries data-reveal, see top). */
const CARD =
  "min-h-[252px] flex flex-col items-center justify-center text-center p-6 [background:var(--c-white)] [border:1px_solid_var(--c-border)] rounded-[18px] " +
  "[box-shadow:var(--sh-sm)] gap-2 no-js:[transition:transform_var(--dur-med)_var(--ease-out),box-shadow_var(--dur-med),border-color_var(--dur-med)] " +
  "no-js:hover:[transform:translateY(-4px)] hover:[border-color:rgba(237,28,46,0.45)] hover:[box-shadow:var(--sh-glow)]";
const CARD_ICON = "size-[52px] text-[#16161A]";
const CARD_RULE = "w-[58px] h-[3px] rounded-[2px] bg-red";
const CARD_VALUE_BASE = "font-heading font-bold tabular-nums text-red";
const CARD_VALUE = CARD_VALUE_BASE + " [font-size:2.85rem] leading-none tracking-[-0.02em]";
/** A value written as words: smaller, wraps. */
const CARD_VALUE_TEXT = CARD_VALUE_BASE + " [font-size:1.95rem] leading-[1.18] tracking-[-0.02em] max-w-[18ch]";
const CARD_LABEL = "font-heading font-semibold [font-size:1.05rem] text-black";

/* Our Values: four brand values split by red rules (2 columns under 1024px, 1 under 600px), then three cards. */
const BRAND_VALUES =
  "list-none m-0 mb-12 p-0 grid grid-cols-[repeat(4,1fr)] lte-1024:grid-cols-[repeat(2,1fr)] lte-1024:gap-y-6 lte-600:grid-cols-[1fr]";
const BRAND_VALUE =
  "flex items-center gap-4 py-4 px-6 [&+&]:[border-inline-start:2px_solid_rgba(237,28,46,0.45)] lte-1024:[&+&]:[border-inline-start:0]";
const BRAND_ICON = "flex-none size-[52px] text-[#16161A]";
const BRAND_TEXT =
  "flex flex-col gap-[5px] min-w-0 " +
  "[&_strong]:block [&_strong]:font-heading [&_strong]:font-bold [&_strong]:[font-size:1.12rem] [&_strong]:tracking-[0.04em] [&_strong]:leading-[1.15] " +
  "[&_strong]:text-black [&_strong]:uppercase [&_span:last-child]:text-text-muted [&_span:last-child]:[font-size:0.85rem] [&_span:last-child]:leading-[1.42]";
const VALUES = "grid gap-6 grid-cols-[repeat(3,1fr)] lte-960:grid-cols-[1fr] lte-960:max-w-[640px] lte-960:mx-auto";
/** Value card with a red tab at the top start corner (carries data-reveal, see top); lists get red check discs. */
const VALUE_CARD =
  "relative overflow-hidden p-8 rounded-[18px] [background:var(--c-white)] [border:1px_solid_var(--c-border)] [box-shadow:var(--sh-sm)] " +
  "no-js:[transition:transform_var(--dur-med)_var(--ease-out),box-shadow_var(--dur-med),border-color_var(--dur-med)] " +
  "no-js:hover:[transform:translateY(-6px)] hover:[box-shadow:var(--sh-glow)] hover:[border-color:rgba(237,28,46,0.45)] " +
  "before:content-[''] before:absolute before:start-0 before:top-0 before:w-24 before:h-[9px] before:[border-radius:0_0_10px_0] before:[background:var(--c-red)] " +
  "[&_p]:text-text-muted [&_ul]:grid [&_ul]:gap-3 [&_li]:flex [&_li]:[align-items:flex-start] [&_li]:gap-3 [&_li]:text-text-muted [&_li]:leading-[1.5]";
const VALUE_ICON = "size-14 grid place-items-center text-red mb-4 [&_svg]:size-[54px]";
const VALUE_TITLE = "font-heading italic font-bold [font-size:1.3rem] text-black mb-3";
const VALUE_CHECK =
  "flex-none grid place-items-center size-[26px] rounded-[50%] bg-red text-[#fff] mt-[1px] [&_svg]:size-[13px] [&_svg]:[stroke-width:2.8]";
