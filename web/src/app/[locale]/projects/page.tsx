import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { MEDIA } from "@/content/site";
import { getPartners, getProjectCatalogueMap, getProjectSectors } from "@/services/content";
import { buildSectorViews } from "@/lib/project-views";
import ProjectsBrowser from "@/components/projects/ProjectsBrowser";
import "@/styles/pages/projects.css";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "projects", "Projects - REFRATECH SPA", "Leading the future of refractory solutions");
}

export default async function ProjectsPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages", "data"]);
  const sectors = buildSectorViews(await getProjectSectors(), await getPartners(), await getProjectCatalogueMap(), locale, t);
  return (
    <main id="main" className="page-projects">
      {/* ================= PAGE HERO ================= */}
      <section className="page-hero" aria-labelledby="page-title">
        <div className="page-hero__media" data-parallax="0.2" aria-hidden="true">
          <Image src="/assets/img/media/img-fibre.jpeg" alt="" fetchPriority="high" width={1080} height={720} loading="eager" />
        </div>
        <div className="container">
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className="breadcrumb">
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Projects")}</li>
            </ol>
          </nav>
          <h1 className="page-hero__title" id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Our Projects")}</h1>
          <p className="page-hero__lead" data-reveal="" style={{ "--reveal-delay": "160ms" }}>{t("Leading the future of refractory solutions")}</p>
        </div>
      </section>
      {/* ================= SECTOR FILTER + CLIENT GROUPS + PROJECT DIALOG ================= */}
      <ProjectsBrowser sectors={sectors} labels={{
        all: t("All"), filterAria: t("Filter projects by sector"), prev: t("Previous image"), next: t("Next image"),
        close: t("Close"), fallbackLogo: MEDIA + "media/refratech.svg",
      }} />
    </main>
  );
}
