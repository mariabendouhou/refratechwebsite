import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { SX_ICONS } from "@/components/home/solution-icons";
import "@/styles/pages/industries.css";
import "@/styles/pages/products-services.css";

/* ==========================================================================
   PRODUCTS & SERVICES
   - Hero: same design as the Industries page (.ind-hero full photo + selector bar).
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
  { id: "co2-reduction", title: "REDUCTION ON CO² EMISSIONS", icon: "co2", image: "/assets/img/media/product_1779357240_co2.webp", width: 896, height: 598,
    text: [
      "At REFRATECH SPA, environmental responsibility is at the core of our industrial strategy. Aware of the sector’s impact on global CO₂ emissions, we implement a rigorous technical approach aimed at reducing greenhouse gas emissions by optimizing the energy efficiency of our processes. Our refractory solutions are designed in accordance with the latest international standards in thermal performance, durability, and energy efficiency, thereby contributing to compliance with emerging global industrial decarbonization requirements.",
      "🌍 Carbon Footprint reduction: Our advanced refractory materials help industries operate more efficiently, reducing energy consumption and emissions.",
      "♻ Sustainable Materials: We prioritize recyclable and eco-friendly materials in our manufacturing processes.",
      "🔬 Innovation for Tomorrow: Continuous research and development of cleaner technologies and processes.",
    ] },
  { id: "bricks-concrete-installation", title: "Installation of Refractory Bricks & Refractory Concrete", icon: "wall", image: "/assets/img/media/product_1779357485_606a0fb3-6eac-4dd7-a8e1-679ef2afda8c.webp", width: 1080, height: 720,
    text: ["Our company offers comprehensive refractory solutions, including installation of highquality refractory bricks and concrete. Leveraging proven technical expertise and strict quality standards, we ensure projects that combine performance, reliability, and longevity. By prioritizing durability and efficiency, we make certain that each project is executed according to the highest industry standards. Our goal is to provide customized solutions that deliver real added value and ensure the long-term sustainability of our clients’ installations."] },
  { id: "ceramic-fiber-installation", title: "Ceramic Fiber Installation", icon: "fiber", image: "/assets/img/media/product_1779357719_26624a1b-36a6-49ce-9138-3406112cf059.webp", width: 1080, height: 720,
    text: ["Our company provides comprehensive refractory solutions, including installation of high-quality ceramic fiber materials. Combining technical expertise with rigorous quality control, we ensure efficient, reliable interventions that meet the highest industry standards. Designed to deliver durability and performance, our solutions are tailored to the specific needs of each client. We are committed to providing customized services that guarantee lasting added value and contribute to the optimization of your installations’ performance."] },
  { id: "dry-out", title: "DRY OUT", icon: "flame", image: "/assets/img/media/product_1779358495_Drying.webp", width: 1000, height: 666,
    text: ["Our company has the technical capabilities to carry out the drying of refractory products in accordance with applicable industrial standards. This process allows precise control of temperature and drying time, ensuring safe commissioning, improved thermal performance, and extended service life of refractory installations. This service is part of our comprehensive offering, covering everything from technical studies and diagnostics to industrial refractory maintenance of high-temperature equipment."] },
  { id: "mechanical-installation", title: "Mechanical & Refractory Installation Works", icon: "wrench", image: "/assets/img/media/product_1779358648_0c6a2891-544e-4700-a8ef-9fb988823c49.webp", width: 1080, height: 498,
    text: ["Our company offers specialized maintenance services for refractory equipment and high-temperature installations, including repair, renovation, construction, and specialized mechanical maintenance. With our highly skilled teams and tailored solutions, we ensure optimal performance, reliability, and longevity of our clients’ equipment. This commitment to quality and operational rigor provides our clients with the confidence that their installations are in expert and professional hands."] },
  { id: "technical-study", title: "Technical Study", icon: "book", image: "/assets/img/solutions/study-800.webp", width: 800, height: 500,
    text: ["At REFRATECH, every project is subject to a rigorous technical study, from initial analysis to final validation, ensuring reliable and compliant solutions. Our multidisciplinary expertise allows us to anticipate risks and optimize performance, safety, and durability. Each study concludes with a detailed diagnostic to assess equipment condition and recommend corrective or preventive actions, delivering customized and sustainable solutions for improved industrial performance."] },
  { id: "rope-access", title: "Rope Access Works", icon: "rope", image: "/assets/img/media/img-ropework.jpeg", width: 768, height: 1020,
    text: ["Our company provides specialized rope access services carried out by certified technicians trained according to the strictest safety standards. This method allows efficient intervention in hard-to-reach areas without the need to erect long and costly scaffolding, enabling precise inspections to detect any structural defects, identify urgent issues, and determine what can be scheduled and organized for a future shutdown. We also perform repairs and maintenance by rope access in the concerned areas, ensuring safety, stability, time savings by avoiding scaffolding installation, and long-term durability of the facilities. Ideal for the construction and industrial sectors, particularly in mechanical maintenance and refractory works, this solution combines efficiency, speed, and cost-effectiveness while minimizing operational downtime."] },
  { id: "training", title: "Technical training programs", icon: "people", image: "/assets/img/media/product_1779358770_49b9c7bd-c9cf-4f24-ae1c-b859967894b2.webp", width: 1080, height: 498,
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
      {/* ================= HERO (same component styles as Industries: .ind-hero) ================= */}
      <section className="ind-hero" aria-labelledby="page-title">
        <div className="ind-hero__media" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed hero photo */}
          <img className="ind-hero__img is-active" src="/assets/img/solutions/refractory-concrete.webp" alt="" sizes="100vw" fetchPriority="high" decoding="async" />
        </div>
        <div className="container ind-hero__body">
          <p className="ind-hero__eyebrow">{t("Products & Services")}</p>
          <h1 className="ind-hero__title" id="page-title">{t("Refractory products and services")}</h1>
          <p className="ind-hero__lead">{t("From supply to installation, drying and maintenance: complete refractory solutions for high-temperature industries.")}</p>
          <div className="ind-hero__actions">
            <a className="btn ind-hero__cta" href="#products">{t("Our Products")}<Arrow /></a>
            <a className="ind-hero__link" href="#services">{t("Our Services")}<Arrow /></a>
          </div>
        </div>
        <div className="ind-hero__bar">
          <div className="container">
            <nav className="ind-hero__selector" aria-label={t("Products & Services")}>
              <a className="ind-hero__tab" href="#products"><Icon k="box" /><span>{t("Our Products")}</span></a>
              <a className="ind-hero__tab" href="#services"><Icon k="wrench" /><span>{t("Our Services")}</span></a>
            </nav>
          </div>
        </div>
      </section>

      {/* ================= OUR PRODUCTS ================= */}
      <section className="section" id="products" aria-labelledby="products-title">
        <div className="container">
          <header className="section-head" data-reveal=""><h2 className="section-title" id="products-title">{t("Our Products")}</h2></header>
          {PRODUCTS.map((o, i) => (
            <article key={o.id} className="product" id={o.id}>
              <div data-reveal="left">
                <span className="product__tag" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="product__title">{t(o.title)}</h3>
                {o.text.map((p, k) => <p key={k} className="product__text">{t(p)}</p>)}
              </div>
              <figure className="product__media" data-reveal="right">
                <Image src={o.image} alt={t(o.title)} loading="lazy" width={o.width} height={o.height} />
              </figure>
            </article>
          ))}
        </div>
      </section>
      {/* ================= OUR SERVICES ================= */}
      <section className="section section--alt" id="services" aria-labelledby="services-title">
        <div className="container">
          <header className="section-head" data-reveal=""><h2 className="section-title" id="services-title">{t("Our Services")}</h2></header>
          <div className="services-grid">
            {SERVICES.map((o, i) => (
              <article key={o.id} className="svc" id={o.id} data-card="" data-reveal="" style={{ "--reveal-delay": `${(i % 3) * 90}ms` }}>
                <div className="svc__media">
                  <Image src={o.image} alt="" loading="lazy" data-card-img="" width={o.width} height={o.height} />
                  <span className="svc__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="svc__body">
                  <h3 className="svc__title" data-card-title="">{t(o.title)}</h3>
                  <div className="svc__desc" data-card-text="">{o.text.map((p, k) => <p key={k}>{t(p)}</p>)}</div>
                  <button className="svc__more" type="button" data-card-detail="svc-dialog" aria-haspopup="dialog">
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
      <dialog className="detail" id="svc-dialog" aria-labelledby="svc-dialog-t">
        <button className="detail__close" type="button" aria-label={t("Close")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <div className="detail__media">
          {/* eslint-disable-next-line @next/next/no-img-element -- filled from the clicked card */}
          <img alt="" />
          <h2 id="svc-dialog-t" />
        </div>
        <div className="detail__body" />
      </dialog>
    </main>
  );
}
