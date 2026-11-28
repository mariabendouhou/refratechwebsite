import type { Metadata } from "next";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import IndustriesHero from "@/components/industries/IndustriesHero";
import "@/styles/pages/industries.css";

/* The four industries — same photos and icons as the detailed sections below. */
const INDUSTRIES = [
  { id: "cement", num: "01", name: "Cement Plants",
    summary: "Refractory linings for rotary kilns, cyclones, calciners and coolers, engineered for extreme heat and aggressive clinker.",
    text: "Rotary kilns play a central role in cement production and require high-performance refractory linings to protect structures from extreme temperatures and corrosive gases. Each zone of the kiln undergoes a highly complex analysis and requires a specific solution adapted to its particular thermal and chemical constraints, especially in the sintering zone, which is exposed to very high temperatures and aggressive clinker. Our linings ensure optimal thermal insulation, promoting better energy efficiency and reduced operating costs. Their resistance to thermal shock and extended durability helps minimize unexpected shutdowns and ensures continuous and reliable production. Beyond the kilns, our refractory solutions are also applied to cyclones, calciners, smoke chambers, ducts, and coolers, contributing to safe, efficient, and sustainable cement production.",
    image: { src: "/assets/img/fields/field-cement-hd.webp", srcSet: "/assets/img/fields/field-cement-hd-800.webp 800w, /assets/img/fields/field-cement-hd-1280.webp 1280w, /assets/img/fields/field-cement-hd.webp 1920w", width: 1920, height: 1080 },
    icon: "/assets/img/media/icone-cementplant.png" },
  { id: "oil", num: "02", name: "Oil & Gas",
    summary: "Linings that protect refineries and process units against extreme temperatures, hydrocarbon corrosion and energy losses.",
    text: "In the oil and gas industry, refractory linings are essential for ensuring the safety, reliability, and performance of industrial facilities. Designed to withstand extreme and fluctuating temperatures, they maintain their mechanical and chemical properties while protecting equipment from corrosion caused by hydrocarbons and chemical agents. Their highly efficient thermal insulation helps reduce energy losses, lower CO2 emissions, and improve overall process efficiency. By enhancing operational safety and the durability of infrastructure, these refractory solutions play a strategic role in the reliability, longevity, and performance of oil and gas facilities.",
    image: { src: "/assets/img/fields/field-oil-hd.webp", srcSet: "/assets/img/fields/field-oil-hd-800.webp 800w, /assets/img/fields/field-oil-hd-1280.webp 1280w, /assets/img/fields/field-oil-hd.webp 1920w", width: 1920, height: 1080 },
    icon: "/assets/img/media/icon_1779363381_icone-rafinerie.webp" },
  { id: "steel", num: "03", name: "Steel Industry",
    summary: "Refractory solutions that keep heat in furnaces, resist fluxes and thermal shock, and keep steel production running.",
    text: "Steel production requires extreme thermal conditions, making refractory linings essential for protecting structures and equipment exposed to very high temperatures. These materials must maintain their mechanical and chemical properties despite significant temperature fluctuations, ensuring the safety, reliability, and performance of the facilities. Refractories also provide effective protection against corrosion caused by fluxes and other compounds used in the steel manufacturing process. Their high insulating capacity helps retain heat in furnaces, thereby reducing energy losses and improving overall production efficiency. Optimizing operational uptime and reducing costs are essential, and the role of refractories is a key factor in achieving this. Thanks to this combination of durability, strength, and energy efficiency, refractory solutions are a crucial component of the performance and longevity of steelmaking facilities.",
    image: { src: "/assets/img/fields/field-steel.webp?v=2", srcSet: "/assets/img/fields/field-steel-800.webp?v=2 800w, /assets/img/fields/field-steel.webp?v=2 1920w", width: 1920, height: 1080 },
    icon: "/assets/img/media/icone-steel.png" },
  { id: "diverse", num: "04", name: "Divers industries",
    summary: "Custom refractory engineering for aluminum, gypsum, fertilizers, brickworks, foundries, ceramics, incinerators and more.",
    text: "Refratech applies its expertise across a wide range of industrial sectors, including aluminum, gypsum, ammonia, phosphates, brick manufacturing, rolling mills, galvanizing, battery manufacturing, incinerators, cable production, as well as foundries and ceramics. Thanks to our comprehensive mastery of industrial assembly and maintenance processes, we guarantee the reliability, safety, and long-term performance of our installations. Through its engineering department, Refratech designs and implements custom refractory solutions specifically tailored to the technical and thermal constraints of each industry and the client’s needs. This versatility makes our company a trusted partner, capable of supporting clients in the most demanding industrial environments.",
    image: { src: "/assets/img/fields/field-diverse.webp?v=3", srcSet: "/assets/img/fields/field-diverse-800.webp?v=3 800w, /assets/img/fields/field-diverse.webp?v=3 1920w", width: 1920, height: 1080 },
    icon: "/assets/img/media/icone-other.png" },
];

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "industries", "Our Fields - REFRATECH SPA", "Excellence in every industry");
}

export default async function IndustriesPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale);
  return (
    <main id="main" className="page-industries">
      {/* ================= HERO + INTERACTIVE INDUSTRY SELECTOR ================= */}
      <IndustriesHero
        eyebrow={t("All fields of application")}
        title={t("Industrial Applications")}
        lead={t("High-performance refractory solutions for the most demanding industries.")}
        projectsLabel={t("See Projects ").trim()}
        detailsLabel={t("View Details")}
        closeLabel={t("Close")}
        selectorLabel={t("Industries")}
        industries={INDUSTRIES.map(ind => ({
          id: ind.id,
          num: t(ind.num),
          name: t(ind.name),
          summary: t(ind.summary),
          text: t(ind.text),
          image: ind.image,
          icon: ind.icon,
          projectsHref: `/${locale}/projects#${ind.id}`,
        }))}
      />
    </main>
  );
}
