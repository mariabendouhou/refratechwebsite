import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { CONTAINER } from "@/components/ui/shared";
import * as C from "@/components/home/home-classes";
import { getPositions } from "@/services/content";

/* Careers: built from the home page's parts (photo hero, monogram photo beside
   hairline rows, the grey band). Open positions come from getPositions() (Strapi
   later); "Apply" opens /cv?position=<slug>, which prefills the form. The job
   areas below stay as the open application. */

/** Same English keys as the CV form (forms.json), so they come translated. */
const PERKS = [
  ["Industrial projects", "Work on cement plants, steelworks and oil & gas sites across Algeria."],
  ["Continuous training", "Learn from experienced engineers and technicians on real projects."],
  ["Safety first", "An ISO 45001 certified company where everyone goes home safe."],
];
/** Values and labels of the CV form's "Job / Function" select (a position's jobField is one of the values). */
const JOB_AREAS: [string, string][] = [
  ["engineering", "Engineering, Studies & Methods"], ["production", "Production, Installation & Maintenance"],
  ["qhse", "Quality, Health, Safety & Environment (QHSE)"], ["sales", "Sales, Marketing & Communication"],
  ["purchasing", "Purchasing, Logistics & Stock"], ["finance", "Accounting, Finance & Audit"],
  ["admin", "Administration & Human Resources"], ["it", "IT & Information Systems"], ["worker", "Skilled worker, Driver, Security"],
];
const AREA_LABEL = Object.fromEntries(JOB_AREAS);
const CONTRACTS = { permanent: "Permanent contract (CDI)", "fixed-term": "Fixed-term contract (CDD)", internship: "Internship" };
const STEPS = ["Fill in the form and attach your CV in PDF.", "Our HR team reviews your profile.", "We contact you when a position matches your profile."];

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "careers", "REFRATECH SPA - Careers", "Build your career at REFRATECH: industrial projects, continuous training and a safety-first culture. Applications are open all year.");
}

const Arrow = () => (
  <svg className="rtl:[transform:scaleX(-1)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const num = (i: number) => String(i + 1).padStart(2, "0");

export default async function CareersPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages", "forms"]);
  const cv = `/${locale}/cv`;
  const positions = await getPositions();
  return (
    <main id="main">
      {/* ================= HERO: the home hero, without the fire ================= */}
      <section className={C.HERO} aria-labelledby="hero-title">
        <div className={C.HERO_MEDIA} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed hero photo, sized by CSS like the home hero */}
          <img src="/assets/img/solutions/mechanical-works.webp" alt="" width="1585" height="992" fetchPriority="high" />
        </div>
        <div className={C.HERO_LAYOUT}>
          <div className={C.HERO_CONTENT}>
            <h1 className={C.HERO_TITLE} id="hero-title">
              <span className={C.HERO_LINE}>{t("Build your career")}</span>
              {" "}
              <span className={C.HERO_LINE_ACCENT}>{t("with the refractory experts")}</span>
            </h1>
            <p className={HERO_LEAD}>{t("Join a team of experts shaping the future of refractory solutions in Algeria and beyond.")}</p>
            <div className={C.HERO_CTAS}>
              <Link className={C.HERO_BTN_PRIMARY} href={cv}><span>{t("Submit Your CV")}</span><Arrow /></Link>
              <a className={C.HERO_BTN} href="#open-positions"><span>{t("See open positions")}</span></a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= OPEN POSITIONS: one row each (title, area · place · contract, summary, Apply) ================= */}
      <section className={C.STATS_BAND + " scroll-mt-(--header-top-h)"} id="open-positions" aria-labelledby="positions-title">
        <div className={CONTAINER}>
          <h2 className={C.STATS_TITLE} id="positions-title" data-reveal="">{t("Open positions")}</h2>
          {positions.length ? (
            <ul className={ROWS + " [border-block:var(--border-w)_solid_var(--graphite-200)]"}>
              {positions.map((p, i) => {
                const x = p[locale] ?? p.en;
                return (
                  <li key={p.slug} className={POSITION} data-reveal="" style={{ "--reveal-delay": `${40 * Math.min(i, 4)}ms` }}>
                    <div>
                      <h3 className={PERK_TITLE}>{x.title}</h3>
                      <p className={POSITION_META}>
                        {[AREA_LABEL[p.jobField] && t(AREA_LABEL[p.jobField]), x.location, t(CONTRACTS[p.contract])].filter(Boolean).join(" · ")}
                      </p>
                      <p className={PERK_TEXT}>{x.summary}</p>
                    </div>
                    <Link className={C.SX_BTN + " mt-0 lte-640:mt-4"} href={`${cv}?position=${encodeURIComponent(p.slug)}`}
                      aria-label={`${t("Apply")}: ${x.title}`}>{t("Apply")}<Arrow /></Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={EMPTY} data-reveal="">
              <p className="font-heading font-medium text-text text-lg">{t("There are no open positions right now.")}</p>
              <p className={PERK_TEXT + " mt-1.5"}>{t("You can still send an open application in the field that matches your profile.")}</p>
              <a className={C.SX_BTN + " mt-5"} href="#job-areas">{t("Explore our job areas")}<Arrow /></a>
            </div>
          )}
        </div>
      </section>
      <div className={CONTAINER} aria-hidden="true"><hr className={C.SECTION_RULE} /></div>

      {/* ================= WHY JOIN: the team photo in the monogram beside three rows ================= */}
      <section className={C.STATS_BAND} aria-labelledby="why-title">
        <div className={CONTAINER + " " + C.STATS_GRID}>
          <div className={C.STATS_MARK} data-reveal="" style={{ "--reveal-delay": "80ms" }}>
            <Image src="/assets/img/solutions/training.webp" alt="" fill sizes="(max-width: 760px) 100vw, 40vw" loading="lazy" />
          </div>
          <div>
            <h2 className={C.STATS_TITLE} id="why-title" data-reveal="">{t("Why join REFRATECH?")}</h2>
            <ul className={ROWS}>
              {PERKS.map(([title, text], i) => (
                <li key={title} className={PERK} data-reveal="" style={{ "--reveal-delay": `${50 * (i + 1)}ms` }}>
                  <span className={NUM}>{num(i)}</span>
                  <div>
                    <h3 className={PERK_TITLE}>{t(title)}</h3>
                    <p className={PERK_TEXT}>{t(text)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <div className={CONTAINER} aria-hidden="true"><hr className={C.SECTION_RULE} /></div>

      {/* ================= JOB AREAS: the open application, in the CV form's fields ================= */}
      <section className={C.STATS_BAND + " scroll-mt-(--header-top-h)"} id="job-areas" aria-labelledby="areas-title">
        <div className={CONTAINER}>
          <div className={AREAS_HEAD}>
            <h2 className={C.STATS_TITLE_TEXT} id="areas-title" data-reveal="">{t("Where you can work")}</h2>
            <p className={AREAS_LEAD} data-reveal="" style={{ "--reveal-delay": "80ms" }}>
              {t("Don't see your role? Send an open application and choose the field that matches your profile.")}
            </p>
          </div>
          <ul className={AREAS}>
            {JOB_AREAS.map(([, a], i) => (
              <li key={a} className={AREA} data-reveal="" style={{ "--reveal-delay": `${40 * (i % 3)}ms` }}>
                <span className={NUM}>{num(i)}</span>
                <span className={AREA_NAME}>{t(a)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ================= HOW IT WORKS: light grey band (the footer below is dark), three steps, the apply button ================= */}
      <section className={C.STATS_BAND + " bg-graphite-100"} aria-labelledby="steps-title">
        <div className={CONTAINER}>
          <h2 className={C.STATS_TITLE_TEXT + " mb-[clamp(1.5rem,1rem+1.5vw,2.5rem)]"} id="steps-title" data-reveal="">{t("How it works")}</h2>
          <ol className={STEPS_LIST}>
            {STEPS.map((s, i) => (
              <li key={s} className={STEP} data-reveal="" style={{ "--reveal-delay": `${80 * i}ms` }}>
                <span className={NUM}>{num(i)}</span>
                <p className={STEP_TEXT}>{t(s)}</p>
              </li>
            ))}
          </ol>
          <Link className={C.HERO_BTN_PRIMARY + " mt-[clamp(2rem,1.5rem+1.5vw,3rem)]"} href={cv}><span>{t("Submit Your CV")}</span><Arrow /></Link>
        </div>
      </section>
    </main>
  );
}

/* Page-only pieces, in the home page vocabulary: mono red numbers, hairline rows, heading font. */
const HERO_LEAD = C.HERO_LEAD + " max-w-[560px] mb-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] motion-safe:[animation:rise_var(--dur-slow)_var(--ease-out)_160ms_both]";
const NUM = "font-mono text-sm text-red-500 [font-variant-numeric:tabular-nums] [direction:ltr]";
const ROWS = "m-0 p-0 [list-style:none] [&>li+li]:[border-top:var(--border-w)_solid_var(--graphite-200)]";
const PERK = "grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-4 py-[clamp(1.25rem,1rem+0.8vw,1.75rem)]";
const PERK_TITLE = "font-heading font-medium text-text [font-size:clamp(1.1rem,0.95rem+0.45vw,1.35rem)] leading-[1.25] mb-1.5";
/** A position: text, then the Apply button at the end (under the text on phones). */
const POSITION = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-8 py-[clamp(1.25rem,1rem+0.8vw,1.75rem)] lte-640:grid-cols-[1fr] lte-640:[justify-items:start]";
const POSITION_META = "text-sm text-text-muted mb-2";
const EMPTY = "py-8 px-[clamp(1.25rem,1rem+1vw,2rem)] rounded-lg bg-graphite-100";
const PERK_TEXT = "text-text-muted text-base leading-[1.6] max-w-[52ch]";
const AREAS_HEAD = "grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-[clamp(2rem,1rem+3vw,5rem)] gap-y-3 items-end mb-8 lte-760:grid-cols-[1fr]";
const AREAS_LEAD = "text-text-muted text-base leading-[1.6] max-w-[60ch]";
/** Three columns of rows, a hairline above each (two columns on tablets, one on phones). */
const AREAS = "m-0 p-0 [list-style:none] grid grid-cols-3 gap-x-[clamp(1.5rem,1rem+2vw,3rem)] lte-1024:grid-cols-2 lte-640:grid-cols-1";
const AREA = "flex items-baseline gap-4 py-5 [border-top:var(--border-w)_solid_var(--graphite-200)]";
const AREA_NAME = "font-heading font-medium text-graphite-900 text-[1.05rem] leading-[1.35]";
const STEPS_LIST = "m-0 p-0 [list-style:none] grid grid-cols-3 gap-[clamp(1.5rem,1rem+2vw,3rem)] lte-760:grid-cols-1";
/** Short red bar on top, like the selected service on the home page. */
const STEP =
  "pt-5 [border-top:var(--border-w)_solid_var(--graphite-300)] relative " +
  "before:content-[''] before:absolute before:start-0 before:-top-px before:w-14 before:h-[3px] before:rounded-[2px] before:bg-red-500";
const STEP_TEXT = "mt-3 text-graphite-900 [font-size:clamp(1.05rem,0.95rem+0.3vw,1.2rem)] leading-[1.5] font-heading";
