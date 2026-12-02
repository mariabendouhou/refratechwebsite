import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import "@/styles/pages/about.css";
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
        <div className={CONTAINER + " editorial"}>
          <div>
            {" "}
            <span className="editorial__index" aria-hidden="true">{t("01")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " mb-8"} id="story-title" data-reveal="">{t("Our Story")}</h2>
            <ol className="timeline" data-timeline="">
              <li data-reveal="">
                {t("Founded in 2018, REFRATECH has gradually established itself as a trusted industrial partner in the Algerian market. Drawing on its technical expertise and its commitment to innovation and sustainability, the company supports its clients in their industrial projects by offering reliable, high-performance solutions tailored to the requirements of each sector.")}
              </li>
              <li data-reveal="">
                {t("REFRATECH is certified to ISO 9001, ISO 14001, ISO 45001, and ISO 50001 standards, reflecting its commitment to quality, environmental responsibility, occupational health and safety, and energy efficiency.")}
              </li>
              <li data-reveal="">
                {t("Supported by a team of highly qualified professionals, the company offers a comprehensive range of services, products, and tailor-made technical solutions designed to meet the highest industrial requirements.")}
              </li>
              <li data-reveal="">
                {t("At the core of its mission, REFRATECH supports its clients in optimizing thermal installations through solutions that reduce energy consumption, CO₂ emissions, equipment wear, maintenance costs, and production downtime.")}
              </li>
              <li data-reveal="">
                {t("By focusing on sustainable industrial performance, the company positions itself as a strategic partner capable of delivering measurable added value to its clients.")}
              </li>
            </ol>
          </div>
          <div className="editorial__media" data-reveal="right">
            <figure className="frame frame--bracket">
              <div className="frame__img">
                <Image src="/assets/img/media/about1.jpg" alt={t("Our Story")} loading="lazy" width={1080} height={720} />
              </div>
              <div className="frame__badges" aria-label={t("International standards")}>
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
        <div className={CONTAINER + " editorial editorial--reverse"}>
          <div className="editorial__media" data-reveal="left">
            <figure className="frame frame--bracket">
              <div className="frame__img">
                <Image src="/assets/img/media/about-strength.webp" alt={t("Our Strength")} loading="lazy" width={1116} height={1409} />
              </div>
            </figure>
          </div>
          <div>
            {" "}
            <span className="editorial__index" aria-hidden="true">{t("02")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " mb-8"} id="strength-title" data-reveal="">{t("Our Strength")}</h2>
            <ol className="timeline" data-timeline="">
              <li data-reveal="">
                {t("REFRATECH's strength lies in its ability to adapt to the complexity of large-scale industrial projects while ensuring customer satisfaction, operational safety, and long-term reliability.")}
              </li>
              <li data-reveal="">
                {t("Its solutions enable industrial facilities to operate at full capacity by preventing thermal and mechanical failures, thereby ensuring operational continuity and enhanced productivity.")}
              </li>
              <li data-reveal="">
                {t("Through this approach, REFRATECH has strengthened its presence across several strategic sectors, including oil and gas, refining, steel production, the cement industry, ammonia production units, the chemical industry, and other heavy industries.")}
              </li>
              <li data-reveal="">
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
            <span className="editorial__index" aria-hidden="true">{t("03")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " after:mx-auto"} id="impact-title">{t("Our Impact")}</h2>
          </header>
          <div className="impact-grid">
            {/* Big feature card: industrial photo, white fade, red slashes */}
            <article className="impact-feature" data-reveal="">
              <svg className="impact-feature__slashes" viewBox="0 0 190 330" preserveAspectRatio="xMinYMin slice" fill="#ED1C2E" aria-hidden="true">
                <path d="M0 0H64L5 330H-59z" />
                <path d="M92 0H114L55 330H33z" />
              </svg>
              <Image className="impact-feature__img" src="/assets/img/media/RAFFINERIE.png" alt={t("Cement plant skyline")} loading="lazy" width={612} height={408} />
              <div className="impact-feature__fade" aria-hidden="true" />
              <div className="impact-feature__body">
                {" "}
                <span className="impact-feature__value" data-count="9" data-suffix="+">{t("9+")}</span>
                {" "}
                <span className="impact-feature__label">{t("Years of Excellence")}</span>
                {" "}
                <span className="impact-feature__rule" aria-hidden="true" />
                {" "}
              </div>
            </article>
            <article className="impact-card" data-reveal="" style={{ "--reveal-delay": "90ms" }}>
              <svg className="impact-card__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5" />
                <path d="M14 6a6 6 0 0 1 6 6v3" />
                <path d="M4 15v-3a6 6 0 0 1 6-6" />
                <rect x="2" y="15" width="20" height="4" rx="1" />
              </svg>
              {" "}
              <span className="impact-card__rule" aria-hidden="true" />
              {" "}
              <span className="impact-card__value" data-count="370" data-suffix="+">{t("370+")}</span>
              {" "}
              <span className="impact-card__label">{t("Projects Completed")}</span>
              {" "}
            </article>
            <article className="impact-card" data-reveal="" style={{ "--reveal-delay": "180ms" }}>
              <svg className="impact-card__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 20a10 10 0 0010-10 25.9 25.9 0 00-1.04-7.281 1 1 0 00-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0011 20" />
                <path d="M2 21a5 5 0 012.911-4.544C7.613 15.212 8.351 15.24 11 13" />
              </svg>
              {" "}
              <span className="impact-card__rule" aria-hidden="true" />
              {" "}
              <span className="impact-card__value impact-card__value--text">{t("Lowering CO₂ emissions")}</span>
              {" "}
            </article>
            <article className="impact-card" data-reveal="" style={{ "--reveal-delay": "270ms" }}>
              <svg className="impact-card__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
                <path d="m21 3 1 11h-2" />
                <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
                <path d="M3 4h8" />
              </svg>
              {" "}
              <span className="impact-card__rule" aria-hidden="true" />
              {" "}
              <span className="impact-card__value" data-count="99" data-suffix="%">{t("99%")}</span>
              {" "}
              <span className="impact-card__label">{t("Client Satisfaction")}</span>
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
            <span className="editorial__index" aria-hidden="true">{t("04")}</span>
            {" "}
            <h2 className={SECTION_TITLE + " after:mx-auto"} id="values-title">{t("Our Values")}</h2>
          </header>
          {/* ======== The 4 brand values (outline icon + name) separated by red dividers ======== */}
          <ul className="brand-values" data-reveal="">
            <li className="brand-value">
              <svg className="brand-value__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3h12l4 6-10 13L2 9l4-6Z" />
                <path d="M11 3 8 9l4 13 4-13-3-6" />
                <path d="M2 9h20" />
              </svg>
              {" "}
              <span className="brand-value__text">
                <strong>{t("QUALITY")}</strong>
                <span>{t("Excellence in every detail")}</span>
              </span>
              {" "}
            </li>
            <li className="brand-value">
              <svg className="brand-value__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              {" "}
              <span className="brand-value__text">
                <strong>{t("SAFETY")}</strong>
                <span>{t("ISO 45001 certified company, where everyone returns home safe.")}</span>
              </span>
              {" "}
            </li>
            <li className="brand-value">
              <svg className="brand-value__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                <path d="M9 18h6" />
                <path d="M10 22h4" />
              </svg>
              {" "}
              <span className="brand-value__text">
                <strong>{t("INNOVATION")}</strong>
                <span>{t("Engineering better solutions")}</span>
              </span>
              {" "}
            </li>
            <li className="brand-value">
              <svg className="brand-value__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
                <path d="M21 16v2a4 4 0 0 1-4 4h-5" />
              </svg>
              {" "}
              <span className="brand-value__text">
                <strong>{t("Support")}</strong>
                <span>{t("Fast assistance, reliable solutions")}</span>
              </span>
              {" "}
            </li>
          </ul>
          <div className="values">
            {/* NOTE: "Our Mission" exists on the live page but is invisible there (stuck animation). */}
            <article className="value-card" data-reveal="" style={{ "--reveal-delay": "0ms" }}>
              <div className="value-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="10.4" cy="13.6" r="8" />
                  <circle cx="10.4" cy="13.6" r="4.6" />
                  <circle cx="10.4" cy="13.6" r="1.3" fill="currentColor" stroke="none" />
                  <path d="M10.4 13.6 19.4 4.6" />
                  <path d="M15.9 6.1l1.6 1.6" />
                  <path d="M17.3 4.7l1.6 1.6" />
                </svg>
              </div>
              <h3 className="value-card__title">{t("Our Mission")}</h3>
              <p>
                {t("Improve the performance and reliability of thermal systems through customized refractory solutions. Reduce energy consumption and CO₂ emissions in line with environmental standards and sustainability goals.")}
              </p>
            </article>
            <article className="value-card" data-reveal="" style={{ "--reveal-delay": "120ms" }}>
              <div className="value-card__icon" aria-hidden="true">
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
              <h3 className="value-card__title">{t("Our Offer")}</h3>
              <ul>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Personalized Diagnostics & Technical Studies")}</span>
                </li>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Supply of High-Quality Refractory Materials")}</span>
                </li>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Installation & Maintenance")}</span>
                </li>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Equipment Drying & Start-Up Assistance")}</span>
                </li>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Solutions to Improve Energy Efficiency")}</span>
                </li>
              </ul>
            </article>
            <article className="value-card" data-reveal="" style={{ "--reveal-delay": "240ms" }}>
              <div className="value-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" />
                  <path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" />
                  <path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" />
                  <path d="M4 22h16" />
                  <path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" />
                  <path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" />
                </svg>
              </div>
              <h3 className="value-card__title">{t("Why Us")}</h3>
              <ul>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Strong commitment to safety and sustainability")}</span>
                </li>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Proven experience in critical industries")}</span>
                </li>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" /></svg>
                  </span>
                  <span>{t("Innovative technical solutions")}</span>
                </li>
                <li>
                  <span className="value-card__ico" aria-hidden="true">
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
