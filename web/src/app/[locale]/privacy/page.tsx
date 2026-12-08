import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { EMAILS } from "@/content/site";
import { LEGAL, BODY, UPDATED } from "@/components/ui/legal-classes";
import { CONTAINER, PAGE_HERO, PAGE_HERO_MEDIA, PAGE_HERO_IMG, BREADCRUMB, PAGE_HERO_TITLE, PAGE_HERO_LEAD } from "@/components/ui/shared";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "privacy", "Privacy notice - REFRATECH SPA", "How REFRATECH SPA handles the information you send us");
}

/* Privacy notice: provisional text until REFRATECH SPA provides the final wording. */
export default async function PrivacyPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale);
  return (
    <main id="main">
      <section className={PAGE_HERO} aria-labelledby="page-title">
        <div className={PAGE_HERO_MEDIA} data-parallax="0.2" aria-hidden="true">
          <Image className={PAGE_HERO_IMG} src="/assets/img/media/product_1779357485_606a0fb3-6eac-4dd7-a8e1-679ef2afda8c.webp" alt="" fetchPriority="high" width={1080} height={720} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className={BREADCRUMB}>
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Privacy notice")}</li>
            </ol>
          </nav>
          <h1 className={PAGE_HERO_TITLE} id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Privacy notice")}</h1>
          <p className={PAGE_HERO_LEAD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>{t("How REFRATECH SPA handles the information you send us")}</p>
        </div>
      </section>

      <section className={LEGAL}>
        <div className={BODY}>
          <p className={UPDATED}>{t("This is a provisional text. The final privacy notice will be published soon.")}</p>

          <h2>{t("What we collect")}</h2>
          <p>{t("When you send a quote request or an application, we collect the information you enter in the form and the files you attach.")}</p>

          <h2>{t("Why we use it")}</h2>
          <p>{t("We use it only to handle your request, contact you about it and prepare our offer.")}</p>

          <h2>{t("Who can see it")}</h2>
          <p>{t("Only the REFRATECH SPA staff who handle your request.")}</p>

          <h2>{t("Your rights")}</h2>
          <p>
            {t("To see, correct or delete your information, write to us at")}{" "}
            <a href={`mailto:${EMAILS[0]}`} dir="ltr">{EMAILS[0]}</a>.
          </p>
        </div>
      </section>
    </main>
  );
}
