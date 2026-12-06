import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import HeroFire from "@/components/home/HeroFire";
import PartnersStrip from "@/components/home/PartnersStrip";
import SolutionsExplorer from "@/components/home/SolutionsExplorer";
import CertificatesStrip from "@/components/home/CertificatesStrip";
import SectorPanels from "@/components/home/SectorPanels";
import { getPartnerLabels, getPartners, getSolutions } from "@/services/content";
import { buildPartnerViews } from "@/lib/project-views";
import { CONTAINER } from "@/components/ui/shared";
import SolutionDialog from "@/components/home/SolutionDialog";
import * as C from "@/components/home/home-classes";

/** Home industry panels: portrait photos (calm lower third for the text); summaries shared with the Industries page. */
const SECTOR_TILES = [
  { id: "oil", name: "Oil & Gas", summary: "Linings that protect refineries and process units against extreme temperatures, hydrocarbon corrosion and energy losses.", img: "/assets/img/fields/home-oil.webp" },
  { id: "cement", name: "Cement Plants", summary: "Refractory linings for rotary kilns, cyclones, calciners and coolers, engineered for extreme heat and aggressive clinker.", img: "/assets/img/fields/home-cement.webp" },
  { id: "steel", name: "Steel Industry", summary: "Refractory solutions that keep heat in furnaces, resist fluxes and thermal shock, and keep steel production running.", img: "/assets/img/fields/home-steel.webp" },
  { id: "diverse", name: "Diverse industries", summary: "Custom refractory engineering for aluminum, gypsum, fertilizers, brickworks, foundries, ceramics, incinerators and more.", img: "/assets/img/fields/home-diverse.webp" },
];

/** One logo per client group: plants of the same group (GICA …, LafargeHolcim …) collapse to the
 *  group's first entry. Sonatrach units keep their own logos. HIDDEN_CLIENTS stay off the home strip. */
const CLIENT_GROUPS = ["GICA", "LafargeHolcim"];
const HIDDEN_CLIENTS = ["Amouda Engineering"];
const uniqueClients = <V extends { company: string }>(views: V[]) => {
  const seen = new Set<string>();
  return views.flatMap(v => {
    const key = CLIENT_GROUPS.find(g => v.company.startsWith(g)) ?? v.company;
    if (seen.has(key) || HIDDEN_CLIENTS.includes(v.company)) return [];
    seen.add(key);
    return [{ ...v, company: key }];
  });
};

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "home", "REFRATECH SPA - Welcome to Refratech", "We are committed to minimizing CO2 emissions, in an active approach to sustainable development and respect for the environment.");
}

/* Solution detail dialogs (text verbatim from the live site; the English text is the translation key). */
const SOLUTION_DIALOGS: { id: string; title: string; img: { src: string; width: number; height: number }; paras: string[] }[] = [
  { id: "sol-1", title: "Refractory Concrete", img: { src: "/assets/img/solutions/refractory-concrete-gunning-800.webp", width: 800, height: 500 }, paras: [
    "Our company provides high-quality refractory concrete solutions perfectly tailored to each client’s specific needs. Specialized in supplying gunning refractory concrete, we ensure exceptional mechanical strength and durability, making it ideal for industrial applications and environments subjected to extreme thermal constraints. In addition, these sprayed refractory concretes allow significant time savings during urgent repairs, enabling our clients to restart their production units quickly after an incident. In parallel, our cast and vibrated refractory concretes offer optimal homogeneity and reliability thanks to controlled, precise, and compact vibration. This guarantees consistent long-term performance in tensile, compressive, and flexural strength. These two concrete ranges cover a wide variety of applications, combining performance, uniformity, and longevity. By working closely with our clients, we ensure the delivery of tailored solutions that meet deadlines and budget requirements, thereby supporting the success and long-term reliability of every project.",
  ] },
  { id: "sol-2", title: "Refractory Brickwork", img: { src: "/assets/img/solutions/refractory-brickwork-800.webp", width: 800, height: 500 }, paras: [
    "Installing refractory bricks requires a thorough study of the chemical, mechanical, and thermal constraints, as well as proper surface preparation to ensure stability. It is essential to select high-quality, heat-resistant bricks and to lay them using correctly applied refractory mortar, allowing sufficient drying time while checking alignment and incorporating expansion joints to prevent cracking. Finally, the system must undergo a gradual temperature increase to avoid thermal shock and ensure long-term performance and durability.",
  ] },
  { id: "sol-3", title: "Ceramic Fiber", img: { src: "/assets/img/media/img-fibre.jpeg", width: 1080, height: 720 }, paras: [
    "Refractory ceramic fibers (RCF), composed mainly of alumina and silicates, are distinguished by their light weight, thermal stability, and exceptional resistance to high temperatures. They provide excellent thermal insulation while maintaining their performance in oxidizing, corrosive, or chemically aggressive environments. Thanks to these properties, ceramic fibers represent an ideal solution for industrial applications requiring energy efficiency, durability, and reliability.",
  ] },
  { id: "sol-4", title: "Supply", img: { src: "/assets/img/media/Furniture.jpg", width: 720, height: 960 }, paras: [
    "We specialize in the production and supply of high-quality refractory concretes, tailored to each client’s technical requirements. Our products meet the highest industrial standards, ensuring reliable supply, consistent performance, and long-term durability. Quality, reliability, and customer satisfaction are at the core of our commitment, forming the basis of trusted and lasting partnerships.",
  ] },
  { id: "sol-5", title: "Lowering CO₂ emissions", img: { src: "/assets/img/solutions/co2-emissions-800.webp", width: 800, height: 600 }, paras: [
    "At REFRATECH SPA, environmental responsibility is at the core of our industrial strategy. Aware of the sector’s impact on global CO₂ emissions, we implement a rigorous technical approach aimed at reducing greenhouse gas emissions by optimizing the energy efficiency of our processes. Our refractory solutions are designed in accordance with the latest international standards in thermal performance, durability, and energy efficiency, thereby contributing to compliance with emerging global industrial decarbonization requirements.",
    "Carbon Footprint reduction: Our advanced refractory materials help industries operate more efficiently, reducing energy consumption and emissions.",
    "Sustainable Materials: We prioritize recyclable and eco-friendly materials in our manufacturing processes.",
    "Innovation for Tomorrow: Continuous research and development of cleaner technologies and processes.",
  ] },
  { id: "sol-6", title: "Study", img: { src: "/assets/img/solutions/technical-study-800.webp", width: 800, height: 635 }, paras: [
    "At REFRATECH, every project is subject to a rigorous technical study, from initial analysis to final validation, ensuring reliable and compliant solutions. Our multidisciplinary expertise allows us to anticipate risks and optimize performance, safety, and durability. Each study concludes with a detailed diagnostic to assess equipment condition and recommend corrective or preventive actions, delivering customized and sustainable solutions for improved industrial performance.",
  ] },
  { id: "sol-7", title: "Training", img: { src: "/assets/img/solutions/formation-800.webp", width: 800, height: 370 }, paras: [
    "We provide free training programs for our clients, combining theory and practice to ensure best practices in handling concrete and refractory products. These sessions help prevent defects, improve performance, and extend the durability of installations, reflecting our commitment to quality, expertise, and long-term client success.",
  ] },
  { id: "sol-8", title: "Mechanical Installations & Maintenance", img: { src: "/assets/img/solutions/mechanical-works-800.webp", width: 800, height: 501 }, paras: [
    "Our company has highly qualified teams specializing in the maintenance and installation of refractory and mechanical equipment. We ensure the repair, renovation, and construction of new installations in full compliance with the most demanding standards. Thanks to our recognized technical expertise, we provide tailor-made solutions adapted to the specific needs of each client. Our preventive and corrective maintenance services guarantee the reliability, performance, and longevity of industrial equipment across all sectors, including those involving high-temperature applications. Refratech is committed to delivering safe, efficient, and durable interventions, ensuring complete peace of mind for its partners.",
  ] },
  { id: "sol-9", title: "Dry Out", img: { src: "/assets/img/solutions/dry-out-800.webp", width: 800, height: 533 }, paras: [
    "Our company has the technical capabilities to carry out the drying of refractory products in accordance with applicable industrial standards. This process allows precise control of temperature and drying time, ensuring safe commissioning, improved thermal performance, and extended service life of refractory installations. This service is part of our comprehensive offering, covering everything from technical studies and diagnostics to industrial refractory maintenance of high-temperature equipment.",
  ] },
  { id: "sol-10", title: "Rope Access Works", img: { src: "/assets/img/media/img-ropework.jpeg", width: 768, height: 1020 }, paras: [
    "Our company provides specialized rope access services carried out by certified technicians trained according to the strictest safety standards. This method allows efficient intervention in hard-to-reach areas without the need to erect long and costly scaffolding, enabling precise inspections to detect any structural defects, identify urgent issues, and determine what can be scheduled and organized for a future shutdown. We also perform repairs and maintenance by rope access in the concerned areas, ensuring safety, stability, time savings by avoiding scaffolding installation, and long-term durability of the facilities. Ideal for the construction and industrial sectors, particularly in mechanical maintenance and refractory works, this solution combines efficiency, speed, and cost-effectiveness while minimizing operational downtime.",
  ] },
  { id: "sol-11", title: "Inspection", img: { src: "/assets/img/solutions/inspection-800.webp", width: 800, height: 683 }, paras: [
    "REFRATECH inspects and detects the condition of furnaces and high-temperature equipment, combining thermal inspection through infrared technology with careful visual surveys. Our teams detect and map red spots, hot spots, overheating and cracks, then assess the true condition of the lining and equipment — wear, overheating and anomalies — to prevent failures before they occur. Every campaign ends with data analysis and clear, actionable reports, with clients receiving recommendations ready for implementation. All work is carried out to international standards — ISO 9001, ISO 14001, ISO 45001, API 936, API 580 and ASTM International — as part of a turnkey approach from inspection to long-term performance: assessment and audit, equipment and technology, installation and integration, and ongoing monitoring.",
  ] },
];
/** Standards named in the Inspection text, shown as chips in its dialog. */
/** Hero second line: "inspection" and "installation" (in each language) in red. */
const HERO_MARKED = /(inspection|installation|الفحص|التركيب)/;
const markWords = (text: string) =>
  text.split(HERO_MARKED).map((part, i) => i % 2 ? <span key={i} className={C.HERO_MARK}>{part}</span> : part);

const INSPECTION_STANDARDS = [
  { alt: "ISO", logo: "/assets/img/brand/iso.png", nums: ["9001", "14001", "45001"] },
  { alt: "API", logo: "/assets/img/brand/api.png", nums: ["936", "580"] },
  { alt: "ASTM International", logo: "/assets/img/brand/astm.png", nums: [] },
];

export default async function HomePage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale);
  const [partnerList, partnerLabels, solutions] = await Promise.all([getPartners(), getPartnerLabels(locale), getSolutions()]);
  const partners = buildPartnerViews(partnerList, partnerLabels.sectors, locale);
  /* the red catalogue button: the visitor's language (French for Arabic visitors) */
  return (
    <main id="main" className="page-home">
      {/* ================= HERO (2026 redesign) =================
         ONE fixed photo (client-supplied refinery engineer, assets/img/hero/) — no slider.
         Copy sits on the dark left side of the photo in every language. */}
      <section className={C.HERO} aria-labelledby="hero-title">
        <div className={C.HERO_MEDIA} aria-hidden="true">
          <picture>
            <source media="(max-width: 760px)" srcSet="/assets/img/hero/refinery-engineer-phone.webp" />
            <img src="/assets/img/hero/refinery-engineer.webp" srcSet="/assets/img/hero/refinery-engineer-1100.webp 1100w, /assets/img/hero/refinery-engineer.webp 1536w" sizes="100vw" alt="" width="1536" height="1024" fetchPriority="high" />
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
            <h1 className={C.HERO_TITLE} id="hero-title">
              {" "}
              <span className={C.HERO_LINE}>{t("Complete refractory solutions")}</span>
              {" "}
              <span className={C.HERO_LINE_ACCENT}>{markWords(t("from inspection to installation"))}</span>
              {" "}
            </h1>
            {/* Sustainability callout: a tinted strip with the leaf badge and a link to the carbon calculator. */}
            <div className={C.HERO_ECO}>
              <span className={C.HERO_LEAF} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
              </span>
              <p className={C.HERO_LEAD}>
                {t("We are committed to minimizing CO2 emissions, in an active approach to sustainable development and respect for the environment.")}
                {" "}
                <Link className={C.HERO_ECO_LINK} href={`/${locale}/carbon-calculator`}>
                  {t("Carbon Calculator")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
              </p>
            </div>
            <div className={C.HERO_CTAS}>
              <Link className={C.HERO_BTN_PRIMARY} href={`/${locale}/contact`} data-hero-cta="">
                <span>{t("Contact Us")}</span>
                <svg className="rtl:[transform:scaleX(-1)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <a className={C.HERO_BTN} href="https://catalogue.refratech-spa.com/" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
                  <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
                </svg>
                <span>{t("View catalogues")}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      {/* ================= OUR SOLUTIONS — service explorer =================
         content/data/solutions.json + components/home/home-classes.ts.
         Desktop: click a service in the list (or a dot) to show it; the page scrolls normally.
         Phones: stacked cards. "View Details" opens the popups below (#sol-1 … #sol-11, sol-11 = Inspection).
         "Installation" groups Refractory Concrete (sol-1), Refractory Brickwork (sol-2) and Ceramic Fiber (sol-3):
         opening its row shows the three, each linking to its own popup. */}
      <SolutionsExplorer title={t("Our Solutions")} labels={{ more: t("View Details") }}
        data={solutions.map(d => ({
          n: d.n, name: t(d.name), icon: d.icon, image: d.image, dialog: d.dialog, lead: (d[locale] || d.en).lead,
          items: d.items?.map(x => ({ name: t(x.name), icon: x.icon, image: x.image, dialog: x.dialog, lead: (x[locale] || x.en).lead })),
        }))} />
      {/* ================= FIELDS OF ACTIVITY: scroll-driven photo panels (SectorPanels.tsx) ================= */}
      <SectorPanels title={t("Our fields of activity")}
        panels={SECTOR_TILES.map(s => ({ id: s.id, name: t(s.name), summary: t(s.summary), img: s.img, href: `/${locale}/industries#${s.id}` }))} />
      {/* ================= PARTNER LOGOS =================
         One logo per company (deduplicated by logo); reference display only, not clickable. */}
      <PartnersStrip partners={uniqueClients(partners.views)} label={t("Our clients")} />
      <div className={CONTAINER} aria-hidden="true"><hr className={C.SECTION_RULE} /></div>
      {/* ================= ISO / API certificates ================= */}
      <CertificatesStrip t={t} />
      <div className={CONTAINER} aria-hidden="true"><hr className={C.SECTION_RULE} /></div>
      {/* ================= KEY FIGURES: the team photo beside three readings ================= */}
      <section className={C.STATS_BAND} aria-labelledby="stats-title">
        <div className={CONTAINER + " " + C.STATS_GRID}>
          <div className={C.STATS_MARK} data-reveal="" style={{ "--reveal-delay": "80ms" }}>
            <Image src="/assets/img/media/about-strength.webp" alt="" fill sizes="(max-width: 760px) 100vw, 40vw" loading="lazy" />
          </div>
          <div>
            <h2 className={C.STATS_TITLE} id="stats-title" data-reveal="">{t("Proven on industrial sites")}</h2>
            <dl className={C.STATS}>
              <div className={C.STAT} data-reveal="" style={{ "--reveal-delay": "50ms" }}>
                <dt className={C.STAT_LABEL} data-reveal-item="" style={{ "--k": 1 }}>{t("Years of Excellence")}</dt>
                <dd className={C.STAT_VALUE} data-reveal-item="" data-count="9" data-suffix="+">{t("9+")}</dd>
              </div>
              <div className={C.STAT} data-reveal="" style={{ "--reveal-delay": "100ms" }}>
                <dt className={C.STAT_LABEL} data-reveal-item="" style={{ "--k": 1 }}>{t("Projects Completed")}</dt>
                <dd className={C.STAT_VALUE} data-reveal-item="" data-count="370" data-suffix="+">{t("370+")}</dd>
              </div>
              <div className={C.STAT} data-reveal="" style={{ "--reveal-delay": "150ms" }}>
                <dt className={C.STAT_LABEL} data-reveal-item="" style={{ "--k": 1 }}>{t("Client Satisfaction")}</dt>
                <dd className={C.STAT_VALUE} data-reveal-item="" data-count="99" data-suffix="%">{t("99%")}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      {/* ================= SOLUTION DETAIL DIALOGS (SolutionDialog.tsx) =================
         Prev / next walk every dialog in the services' order, a group's solutions included. */}
      {(() => {
        const order = solutions.flatMap(d => d.items ? d.items.map(x => x.dialog) : [d.dialog]);
        const byId = new Map(SOLUTION_DIALOGS.map(d => [d.id, d]));
        const link = (id?: string) => id ? { name: t(byId.get(id)!.title), dialog: id } : undefined;
        return order.map((id, i) => {
          const d = byId.get(id)!;
          return (
            <SolutionDialog key={id} id={id} title={t(d.title)} img={d.img} paras={d.paras.map(x => t(x))} closeLabel={t("Close")}
              prev={link(order[i - 1])} next={link(order[i + 1])}
              standards={id === "sol-11" ? INSPECTION_STANDARDS : undefined} />
          );
        });
      })()}
    </main>
  );
}
