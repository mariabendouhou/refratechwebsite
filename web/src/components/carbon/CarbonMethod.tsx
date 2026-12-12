"use client";
import type { RefObject } from "react";
import { IconClose } from "@/components/ui/icons";
import type { CarbonLabels } from "./labels";
import * as C from "./classes";

/* "How is this calculated?" dialog: the formula, what each scope means, how
   each source is calculated, how to read the results, sources and limits.
   Opened with showModal() by the calculator (side panel and report). */

const SCOPE_COLOR = { 1: "#257de0", 2: "#f47230", 3: "#00b894" } as const;

/** The methodology dialog; `gridNote` is the Algerian grid note with its value filled in. */
export default function CarbonMethod({ dialogRef, L, gridNote }: {
  dialogRef: RefObject<HTMLDialogElement | null>; L: CarbonLabels; gridNote: string;
}) {
  const close = () => dialogRef.current?.close();
  const sections = [
    { id: "m-formula", title: L.m1Title },
    { id: "m-scopes", title: L.m2Title },
    { id: "m-sources", title: L.m3Title },
    { id: "m-results", title: L.m4Title },
    { id: "m-limits", title: L.notesTitle },
  ];
  const go = (id: string) => dialogRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const scopes: [1 | 2 | 3, string, string][] = [[1, L.scope1, L.m2Scope1], [2, L.scope2, L.m2Scope2], [3, L.scope3, L.m2Scope3]];

  return (
    <dialog ref={dialogRef} className={C.DIALOG} aria-labelledby="co2-method-title"
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className={C.DIALOG_INNER}>
        <header className={C.DIALOG_HEAD}>
          <h2 className="text-xl" id="co2-method-title">{L.methodTitle}</h2>
          <button type="button" className={C.DIALOG_CLOSE} aria-label={L.close} onClick={close}><IconClose /></button>
        </header>

        <div className={C.DIALOG_BODY}>
          <p className="text-text-muted">{L.methodIntro}</p>
          <nav aria-label={L.methodContents} className="mt-5">
            <ol className={C.TOC}>
              {sections.map((s, n) => (
                <li key={s.id}><button type="button" onClick={() => go(s.id)}><span aria-hidden="true">{n + 1}</span>{s.title}</button></li>
              ))}
            </ol>
          </nav>

          {/* 1. Formula */}
          <section id={sections[0].id} className={C.M_SECTION}>
            <h3 className={C.M_TITLE}><span aria-hidden="true">1</span>{L.m1Title}</h3>
            <p>{L.m1Text}</p>
            <p className={C.FORMULA}>{L.m1Formula}</p>
            <ul className={C.M_LIST}>
              <li>{L.m1Activity}</li>
              <li>{L.m1Factor}</li>
            </ul>
            <p className={C.EXAMPLE}>{L.m1Example}</p>
            <p>{L.m1Co2e}</p>
          </section>

          {/* 2. Scopes */}
          <section id={sections[1].id} className={C.M_SECTION}>
            <h3 className={C.M_TITLE}><span aria-hidden="true">2</span>{L.m2Title}</h3>
            <div className="grid gap-3">
              {scopes.map(([s, title, text]) => (
                <div key={s} className={C.SCOPE_CARD} style={{ borderInlineStartColor: SCOPE_COLOR[s] }}>
                  <h4 className="font-semibold text-text">{title}</h4>
                  <p className="mt-1">{text}</p>
                </div>
              ))}
            </div>
            <p>{L.m2Why}</p>
            <p>{L.m2Boundary}</p>
          </section>

          {/* 3. Sources */}
          <section id={sections[2].id} className={C.M_SECTION}>
            <h3 className={C.M_TITLE}><span aria-hidden="true">3</span>{L.m3Title}</h3>
            <ul className={C.M_LIST}>
              <li>{L.m3Fuel}</li>
              <li>{L.m3Refrigerant}</li>
              <li>{L.m3Process}</li>
              <li>{L.m3Clinker}</li>
              <li>{L.m3KilnFuels}</li>
              <li>{L.m3Binders}</li>
              <li>{L.m3Elec}
                <ul className={C.M_LIST + " mt-2"}>
                  <li>{L.m3Lb}</li>
                  <li>{L.m3Mb}</li>
                </ul>
              </li>
              <li>{L.m3Heat}</li>
              <li>{L.m3Scope3}</li>
              <li>{L.m3Supplier}</li>
              <li>{L.m3Screening}</li>
              <li>{L.m3Commuting}</li>
              <li>{L.m3Travel}</li>
              <li>{L.m3Wtt}</li>
            </ul>
          </section>

          {/* 4. Results */}
          <section id={sections[3].id} className={C.M_SECTION}>
            <h3 className={C.M_TITLE}><span aria-hidden="true">4</span>{L.m4Title}</h3>
            <ul className={C.M_LIST}>
              <li>{L.m4Total}</li>
              <li>{L.m4Sources}</li>
              <li>{L.m4Intensity}</li>
              <li>{L.m4Change}</li>
              <li>{L.m4Dq}</li>
              <li>{L.m4Uncertainty}</li>
              <li>{L.m4Biogenic}</li>
              <li>{L.m4Iso}</li>
            </ul>
          </section>

          {/* 5. Sources and limits */}
          <section id={sections[4].id} className={C.M_SECTION}>
            <h3 className={C.M_TITLE}><span aria-hidden="true">5</span>{L.notesTitle}</h3>
            <ul className={C.M_LIST}>
              <li>{L.noteFactors}</li>
              <li>{gridNote}</li>
              <li>{L.noteGwp}</li>
              <li>{L.notePrivacy}</li>
            </ul>
            <p className={C.WARN_NOTE}>{L.noteScreening}</p>
          </section>
        </div>
      </div>
    </dialog>
  );
}
