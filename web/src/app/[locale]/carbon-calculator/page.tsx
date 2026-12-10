import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { CONTAINER, PAGE_HERO, PAGE_HERO_MEDIA, PAGE_HERO_IMG, BREADCRUMB, PAGE_HERO_TITLE, PAGE_HERO_LEAD } from "@/components/ui/shared";
import CarbonCalculator from "@/components/carbon/CarbonCalculator";
import { CARBON_LABELS, type CarbonLabels } from "@/components/carbon/labels";
import library from "@/lib/carbon/factors-2026.1.json";

/** English display text of the factor library units that differ from their id. */
const UNIT_TEXT: Readonly<Record<string, string>> = { m3: "m³", "room.night": "room nights" };

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "carbon-calculator", "REFRATECH SPA - Carbon Footprint Calculator",
    "Estimate your organisation's greenhouse gas emissions (Scopes 1, 2 and 3) with the GHG Protocol method, whatever your sector. Free, and your data stays in your browser.");
}

export default async function CarbonCalculatorPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages", "carbon"]);
  const L = Object.fromEntries(Object.entries(CARBON_LABELS).map(([k, v]) => [k, t(v)])) as CarbonLabels;
  const factorNames = Object.fromEntries(library.factors.map(f => [f.id, t(f.name)]));
  const unitNames = Object.fromEntries([...new Set(library.factors.map(f => f.unit))].map(u => [u, t(UNIT_TEXT[u] ?? u)]));
  return (
    <main id="main">
      <section className={PAGE_HERO} aria-labelledby="page-title">
        <div className={PAGE_HERO_MEDIA} data-parallax="0.2" aria-hidden="true">
          <Image className={PAGE_HERO_IMG} src="/assets/img/media/product_1779357240_co2.webp" alt="" fetchPriority="high" width={1080} height={720} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className={BREADCRUMB}>
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Carbon Calculator")}</li>
            </ol>
          </nav>
          <h1 className={PAGE_HERO_TITLE} id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Carbon Footprint Calculator")}</h1>
          <p className={PAGE_HERO_LEAD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>
            {t("Estimate your organisation's greenhouse gas emissions (Scopes 1, 2 and 3) with the GHG Protocol method, whatever your sector. Free, and your data stays in your browser.")}
          </p>
        </div>
      </section>
      <section className="py-section bg-surface-alt" aria-label={t("Carbon Footprint Calculator")}>
        <div className={CONTAINER}>
          <CarbonCalculator L={L} locale={locale} factorNames={factorNames} unitNames={unitNames} />
        </div>
      </section>
    </main>
  );
}
