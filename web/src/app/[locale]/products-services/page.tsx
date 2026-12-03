import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { SX_ICONS } from "@/components/home/solution-icons";
import { CONTAINER, SECTION, SECTION_ALT, SECTION_HEAD, SECTION_TITLE, DETAIL, DETAIL_MEDIA, DETAIL_TITLE, DETAIL_BODY, DETAIL_CLOSE } from "@/components/ui/shared";
import * as H from "@/components/industries/hero-classes";

/* ==========================================================================
   PRODUCTS & SERVICES
   - Hero: same design as the Industries page (full photo + selector bar, components/industries/hero-classes).
   - Below: the original structure — "Our Products" block, then the "Our Services"
     card grid; "View Details" fills the shared #svc-dialog (SiteEffects).
   Texts are the existing ones (English source, translated by t()).
   ========================================================================== */
type Offer = { id: string; title: string; icon: string; image: string; width: number; height: number; text: string[] };

const PRODUCTS: Offer[] = [
  { id: "refractory-concrete", title: "REFRACTORY CONCRETE", icon: "bricks", image: "/assets/img/media/img-beton.jpeg", width: 1080, height: 720,
    text: ["Our company stands out for its expertise in the production and supply of high quality refractory concretes, developed in accordance with the technical sheets and specific requirements of each client. We guarantee both the reliability of supply and the optimal performance of our products. Committed to meeting the most rigorous standards of the different industrial sectors, we select and distribute exclusively high-end refractory concretes, offering sustainable, efficient solutions that are perfectly adapted to our partners' needs. Our constant commitment to quality, consistency and customer satisfaction is the foundation of strong and lasting relationships, based on trust, reliability and technical excellence"] },
];

const SERVICES: Offer[] = [
  { id: "co2-reduction", title: "REDUCTION ON CO² EMISSIONS", icon: "co2", image: "/assets/img/solutions/co2-emissions-800.webp", width: 800, height: 600,
    text: [
      "At REFRATECH SPA, environmental responsibility is at the core of our industrial strategy. Aware of the sector’s impact on global CO₂ emissions, we implement a rigorous technical approach aimed at reducing greenhouse gas emissions by optimizing the energy efficiency of our processes. Our refractory solutions are designed in accordance with the latest international standards in thermal performance, durability, and energy efficiency, thereby contributing to compliance with emerging global industrial decarbonization requirements.",
      "🌍 Carbon Footprint reduction: Our advanced refractory materials help industries operate more efficiently, reducing energy consumption and emissions.",
      "♻ Sustainable Materials: We prioritize recyclable and eco-friendly materials in our manufacturing processes.",
      "🔬 Innovation for Tomorrow: Continuous research and development of cleaner technologies and processes.",
    ] },
  { id: "bricks-concrete-installation", title: "Installation of Refractory Bricks & Refractory Concrete", icon: "wall", image: "/assets/img/solutions/refractory-brickwork-800.webp", width: 800, height: 500,
    text: ["Our company offers comprehensive refractory solutions, including installation of highquality refractory bricks and concrete. Leveraging proven technical expertise and strict quality standards, we ensure projects that combine performance, reliability, and longevity. By prioritizing durability and efficiency, we make certain that each project is executed according to the highest industry standards. Our goal is to provide customized solutions that deliver real added value and ensure the long-term sustainability of our clients’ installations."] },
  { id: "ceramic-fiber-installation", title: "Ceramic Fiber Installation", icon: "fiber", image: "/assets/img/media/product_1779357719_26624a1b-36a6-49ce-9138-3406112cf059.webp", width: 1080, height: 720,
    text: ["Our company provides comprehensive refractory solutions, including installation of high-quality ceramic fiber materials. Combining technical expertise with rigorous quality control, we ensure efficient, reliable interventions that meet the highest industry standards. Designed to deliver durability and performance, our solutions are tailored to the specific needs of each client. We are committed to providing customized services that guarantee lasting added value and contribute to the optimization of your installations’ performance."] },
  { id: "dry-out", title: "DRY OUT", icon: "flame", image: "/assets/img/solutions/dry-out-800.webp", width: 800, height: 533,
    text: ["Our company has the technical capabilities to carry out the drying of refractory products in accordance with applicable industrial standards. This process allows precise control of temperature and drying time, ensuring safe commissioning, improved thermal performance, and extended service life of refractory installations. This service is part of our comprehensive offering, covering everything from technical studies and diagnostics to industrial refractory maintenance of high-temperature equipment."] },
  { id: "mechanical-installation", title: "Mechanical & Refractory Installation Works", icon: "wrench", image: "/assets/img/solutions/mechanical-works-800.webp", width: 800, height: 501,
    text: ["Our company offers specialized maintenance services for refractory equipment and high-temperature installations, including repair, renovation, construction, and specialized mechanical maintenance. With our highly skilled teams and tailored solutions, we ensure optimal performance, reliability, and longevity of our clients’ equipment. This commitment to quality and operational rigor provides our clients with the confidence that their installations are in expert and professional hands."] },
  { id: "technical-study", title: "Technical Study", icon: "book", image: "/assets/img/solutions/technical-study-800.webp", width: 800, height: 635,
    text: ["At REFRATECH, every project is subject to a rigorous technical study, from initial analysis to final validation, ensuring reliable and compliant solutions. Our multidisciplinary expertise allows us to anticipate risks and optimize performance, safety, and durability. Each study concludes with a detailed diagnostic to assess equipment condition and recommend corrective or preventive actions, delivering customized and sustainable solutions for improved industrial performance."] },
  { id: "rope-access", title: "Rope Access Works", icon: "rope", image: "/assets/img/media/img-ropework.jpeg", width: 768, height: 1020,
    text: ["Our company provides specialized rope access services carried out by certified technicians trained according to the strictest safety standards. This method allows efficient intervention in hard-to-reach areas without the need to erect long and costly scaffolding, enabling precise inspections to detect any structural defects, identify urgent issues, and determine what can be scheduled and organized for a future shutdown. We also perform repairs and maintenance by rope access in the concerned areas, ensuring safety, stability, time savings by avoiding scaffolding installation, and long-term durability of the facilities. Ideal for the construction and industrial sectors, particularly in mechanical maintenance and refractory works, this solution combines efficiency, speed, and cost-effectiveness while minimizing operational downtime."] },
  { id: "training", title: "Technical training programs", icon: "people", image: "/assets/img/solutions/formation-800.webp", width: 800, height: 370,
    text: ["We provide free training programs for our clients, combining theory and practice to ensure best practices in handling concrete and refractory products. These sessions help prevent defects, improve performance, and extend the durability of installations, reflecting our commitment to quality, expertise, and long-term client success."] },
  { id: "supply", title: "SUPPLY", icon: "box", image: "/assets/img/media/Furniture.jpg", width: 720, height: 960,
    text: ["We specialize in the production and supply of high-quality refractory concretes, tailored to each client’s technical requirements. Our products meet the highest industry standards, ensuring reliable supply, consistent performance, and long-term durability. Quality, reliability, and customer satisfaction are at the core of our commitment, forming the basis of trusted and lasting partnerships."] },
];

const Icon = ({ k, cls }: { k: string; cls?: string }) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" dangerouslySetInnerHTML={{ __html: SX_ICONS[k] || "" }} />
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "products-services", "Products & Services - REFRATECH SPA", "We are committed to minimizing CO2 emissions, in an active approach to sustainable development and respect for the environment.");
}

export default async function ProductsServicesPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale);
  return (
    <main id="main" className="page-products">
      {/* ================= HERO (same classes as the Industries hero) ================= */}
      <section className={H.HERO} aria-labelledby="page-title">
        <div className={H.HERO_MEDIA} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed hero photo */}
          <img className={H.HERO_IMG_PRODUCTS} src="/assets/img/hero/products-services.webp" alt="" sizes="100vw" fetchPriority="high" decoding="async" />
        </div>
        <div className={CONTAINER + " " + H.BODY}>
          <p className={H.EYEBROW}>{t("Products & Services")}</p>
          <h1 className={H.TITLE_PRODUCTS} id="page-title">{t("Refractory products and services")}</h1>
          <p className={H.LEAD_PRODUCTS}>{t("From supply to installation, drying and maintenance: complete refractory solutions for high-temperature industries.")}</p>        </div>
        <div className={H.BAR}>
          <div className={CONTAINER + " lte-640:px-0"}>
            <nav className={H.SELECTOR_PRODUCTS} aria-label={t("Products & Services")}>
              <a className={H.TAB_PRODUCTS} href="#products"><Icon k="box" /><span>{t("Our Products")}</span></a>
              <a className={H.TAB_PRODUCTS} href="#services"><Icon k="wrench" /><span>{t("Our Services")}</span></a>
            </nav>
          </div>
        </div>
      </section>

      {/* ================= OUR PRODUCTS ================= */}
      <section className={SECTION + " " + ANCHOR} id="products" aria-labelledby="products-title">
        <div className={CONTAINER}>
          <header className={SECTION_HEAD} data-reveal=""><h2 className={SECTION_TITLE} id="products-title">{t("Our Products")}</h2></header>
          {PRODUCTS.map((o, i) => (
            <article key={o.id} className={PRODUCT} id={o.id}>
              <div data-reveal="left">
                <span className={PRODUCT_TAG} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className={PRODUCT_TITLE}>{t(o.title)}</h3>
                {o.text.map((p, k) => <p key={k} className={PRODUCT_TEXT}>{t(p)}</p>)}
              </div>
              <figure className={PRODUCT_MEDIA} data-reveal="right">
                <Image className={PRODUCT_IMG} src={o.image} alt={t(o.title)} loading="lazy" width={o.width} height={o.height} />
              </figure>
            </article>
          ))}
        </div>
      </section>
      {/* ================= OUR SERVICES ================= */}
      <section className={SECTION_ALT + " " + ANCHOR} id="services" aria-labelledby="services-title">
        <div className={CONTAINER}>
          <header className={SECTION_HEAD} data-reveal=""><h2 className={SECTION_TITLE} id="services-title">{t("Our Services")}</h2></header>
          <div className={SERVICES_GRID}>
            {SERVICES.map((o, i) => (
              <article key={o.id} className={SVC} id={o.id} data-card="" data-reveal="" style={{ "--reveal-delay": `${(i % 3) * 90}ms` }}>
                <div className={SVC_MEDIA}>
                  <Image className={SVC_IMG} src={o.image} alt="" loading="lazy" data-card-img="" width={o.width} height={o.height} />
                  <span className={SVC_NUM} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className={SVC_BODY}>
                  <h3 className={SVC_TITLE} data-card-title="">{t(o.title)}</h3>
                  <div className={SVC_DESC} data-card-text="">{o.text.map((p, k) => <p key={k}>{t(p)}</p>)}</div>
                  <button className={SVC_MORE} type="button" data-card-detail="svc-dialog" aria-haspopup="dialog">
                    {t("View Details")}
                    <Arrow />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      {/* Shared detail dialog, filled from the clicked card (SiteEffects) */}
      <dialog className={DETAIL} id="svc-dialog" aria-labelledby="svc-dialog-t">
        <button className={DETAIL_CLOSE} type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <div className={DETAIL_MEDIA}>
          {/* eslint-disable-next-line @next/next/no-img-element -- filled from the clicked card */}
          <img alt="" />
          <h2 className={DETAIL_TITLE} id="svc-dialog-t" />
        </div>
        <div className={DETAIL_BODY} />
      </dialog>
    </main>
  );
}

/* ---------- Class strings (phase 9 of docs/TAILWIND_MIGRATION_PLAN.md; were styles/pages/products-services.css) ----------
   The service cards carry data-reveal, whose transition and transform outranked
   theirs: their own transition and hover lift are no-js: only. Same for the product
   photo, whose transition the photo-wipe reveal sets while JS runs.
   Hook kept: product__media (photo-wipe reveal in globals.css). */

/** The hero tabs jump to these sections: stop a little below the top. */
const ANCHOR = "scroll-mt-[40px]";

/* Our Products: text beside a photo with a red corner bracket (stacked under 900px). */
const PRODUCT = "grid grid-cols-[1fr_1fr] gap-[clamp(2rem,1rem+4vw,5rem)] items-center lte-900:grid-cols-[1fr]";
const PRODUCT_TAG = "inline-flex items-center gap-2 text-xs font-semibold tracking-[var(--tracking-label)] text-red mb-3";
const PRODUCT_TITLE = "text-xl mb-6";
const PRODUCT_TEXT = "text-text-muted text-md";
const PRODUCT_MEDIA =
  "product__media group/media relative overflow-hidden aspect-[4/3] rounded-lg [box-shadow:var(--sh-lg)] [background:var(--c-graphite-800)] " +
  "after:content-[''] after:absolute after:top-4 after:end-4 after:size-14 " +
  "after:[border-block-start:3px_solid_var(--c-red)] after:[border-inline-end:3px_solid_var(--c-red)] after:[border-start-end-radius:6px]";
const PRODUCT_IMG =
  "w-full h-full object-cover no-js:[transition:transform_1.4s_var(--ease-out)] group-hover/media:[transform:scale(1.06)]";

/* Our Services: cards (3, 2, 1 columns) with a faded text preview; the whole card
   opens the detail dialog through its button (after: covers the card). */
const SERVICES_GRID = "grid gap-6 grid-cols-[repeat(3,1fr)] lte-1024:grid-cols-[repeat(2,1fr)] lte-600:grid-cols-[1fr]";
const SVC =
  "group relative flex flex-col overflow-hidden [background:var(--c-white)] [border:1px_solid_var(--c-border)] rounded-lg " +
  "no-js:[transition:transform_var(--dur-med)_var(--ease-out),border-color_var(--dur-med),box-shadow_var(--dur-med)] " +
  "no-js:hover:[transform:translateY(-6px)] hover:[border-color:rgba(237,28,46,0.5)] hover:[box-shadow:0_24px_60px_-24px_var(--c-red-glow)] " +
  "no-js:focus-within:[transform:translateY(-6px)] focus-within:[border-color:rgba(237,28,46,0.5)] focus-within:[box-shadow:0_24px_60px_-24px_var(--c-red-glow)] " +
  "[&:has(button:focus-visible)]:[outline:2px_solid_var(--c-red)] [&:has(button:focus-visible)]:[outline-offset:3px]";
const SVC_MEDIA =
  "relative aspect-[4/3] overflow-hidden [background:var(--c-graphite-100)] " +
  "after:content-[''] after:absolute after:inset-0 after:[background:linear-gradient(180deg,transparent_60%,rgba(10,10,11,0.55))]";
const SVC_IMG = "w-full h-full object-cover [transition:transform_1.2s_var(--ease-out)] group-hover:[transform:scale(1.08)]";
const SVC_NUM =
  "absolute z-1 top-4 start-4 py-[2px] px-[10px] rounded-pill [background:rgba(10,10,11,0.55)] [-webkit-backdrop-filter:blur(6px)] [backdrop-filter:blur(6px)] " +
  "[border:1px_solid_rgba(255,255,255,0.3)] font-heading text-xs font-semibold text-[#fff] tracking-[0.1em]";
const SVC_BODY = "flex flex-col flex-1 p-6";
const SVC_TITLE = "text-md leading-[1.3] text-text mb-3";
/** Preview: the first lines, faded out; the full text opens in the dialog. */
const SVC_DESC =
  "relative max-h-[calc(1.6em*4)] overflow-hidden text-sm leading-[1.6] text-text-muted mb-6 [&_p+p]:mt-2 " +
  "[-webkit-mask-image:linear-gradient(180deg,#000_55%,transparent)] [mask-image:linear-gradient(180deg,#000_55%,transparent)]";
const SVC_MORE =
  "mt-auto [align-self:flex-start] inline-flex items-center gap-2 font-heading font-semibold text-sm text-red py-2 focus-visible:[outline:none] " +
  "after:content-[''] after:absolute after:inset-0 " +
  "[&_svg]:size-[18px] [&_svg]:text-red [&_svg]:[transition:transform_var(--dur-med)_var(--ease-out)] group-hover:[&_svg]:[transform:translateX(4px)] " +
  "rtl:[&_svg]:[transform:scaleX(-1)] rtl:group-hover:[&_svg]:[transform:scaleX(-1)_translateX(4px)]";
