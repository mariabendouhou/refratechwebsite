import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import EventsBrowser, { type EventView } from "@/components/events/EventsBrowser";
import { getEvents } from "@/services/content";
import { MEDIA } from "@/content/site";
import "@/styles/pages/events.css";
import { CONTAINER, PAGE_HERO, PAGE_HERO_MEDIA, PAGE_HERO_IMG, BREADCRUMB, PAGE_HERO_TITLE, PAGE_HERO_LEAD } from "@/components/ui/shared";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "events", "Events - REFRATECH SPA", "Stay updated with our latest events and seminars");
}

export default async function EventsPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages","data"]);
  /* newest first; some event paths contain spaces */
  const events: EventView[] = (await getEvents()).slice().sort((a, b) => b.date.localeCompare(a.date)).map((e, idx) => {
    // encodeURI keeps "&", which Next's static file server does not resolve: encode it too
    const photos = [e.image, ...e.images].map(p => encodeURI(MEDIA + p).replace(/&/g, "%26"));
    return {
      idx, year: e.date.slice(0, 4), date: e.date, title: t(e.title), location: t(e.location), desc: t(e.desc),
      photos, photosLabel: t(`${photos.length} photos`), photoLabels: photos.map((_, k) => t(`Photo ${k + 1}`)),
    };
  });
  return (
    <main id="main" className="page-events">
      {/* ================= PAGE HERO ================= */}
      <section className={PAGE_HERO} aria-labelledby="page-title">
        <div className={PAGE_HERO_MEDIA} data-parallax="0.2" aria-hidden="true">
          <Image className={PAGE_HERO_IMG} src="/assets/img/media/events/studyevent1.jpg" alt="" fetchPriority="high" width={1080} height={498} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className={BREADCRUMB}>
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Events")}</li>
            </ol>
          </nav>
          <h1 className={PAGE_HERO_TITLE} id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Our Events")}</h1>
          <p className={PAGE_HERO_LEAD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>{t("Stay updated with our latest events and seminars")}</p>
        </div>
      </section>
      {/* ================= YEAR FILTER + EVENT GRID + LIGHTBOX (EventsBrowser) ================= */}
      <EventsBrowser events={events} labels={{
        all: t("All"), more: t("View Details"), filterAria: t("Filter events by year"),
        prev: t("Previous photo"), next: t("Next photo"), close: t("Close"),
      }} />
    </main>
  );
}
