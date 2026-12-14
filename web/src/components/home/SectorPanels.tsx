import Image from "next/image";
import Link from "next/link";
import { CONTAINER } from "@/components/ui/shared";
import { STATS_TITLE_TEXT } from "./home-classes";

export type SectorPanel = { id: string; name: string; summary: string; img: string; href: string };

/* ==========================================================================
   HOME — fields of activity as photo panels (CSS: .sx-* in globals.css).
   A plain grid with every summary shown, on every screen: no scroll-driven
   animation (removed at the client's request). Hover still lifts the photo.
   ========================================================================== */
export default function SectorPanels({ title, panels }: { title: string; panels: SectorPanel[] }) {
  return (
    <section className="sx-scroll" aria-labelledby="sectors-title">
      <div className="sx-sticky">
        <div className={CONTAINER + " sx-head"}>
          <h2 className={STATS_TITLE_TEXT} id="sectors-title">{title}</h2>
        </div>
        <ul className="sx-panels">
          {panels.map(s => (
            <li key={s.id} className="sx-panel">
              <Link className="sx-panel__link" href={s.href}>
                <Image className="sx-panel__img" src={s.img} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                <span className="sx-panel__body">
                  <span className="sx-panel__name">{s.name}</span>
                  <span className="sx-panel__more">{s.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
