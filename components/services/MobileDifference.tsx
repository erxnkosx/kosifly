"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import type { ServiceSlug } from "@/lib/services";
import { VisitorJourney } from "./VisitorJourney";

/*
 * Mobiele versies van de "verschil"-illustraties. De desktop-art (kaart, toolschema, maandkalender)
 * wordt op een gsm onleesbaar klein; hier staat dezelfde inhoud als leesbare, tikbare onderdelen.
 * Alle teksten komen uit de desktop-illustraties. Enkel zichtbaar op mobiel (zie mobile-services.css).
 */

/** Zet `is-in` zodra het blok in beeld komt, zodat CSS de animatie één keer kan afspelen. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, inView] as const;
}

const towns = ["Puurs", "Bornem", "Willebroek", "Boom"];
/* Lokale SEO (Figma 161:2, gsm 161:195): links de som (diensten × gemeenten = 12), rechts de twaalf
   pagina's die eruit volgen, per dienst een kolom. Voorbeeld: een bedrijf in veranda's, carports en zonwering. */
const jobs = ["Veranda's", "Carports", "Zonwering"];

function RegionGrid() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={"rg12" + (inView ? " is-in" : "")}>
      <div className="rg12-som">
        <span className="rg12-label">Voorbeeld: veranda&apos;s</span>
        <p className="rg12-sum">3 diensten × 4 gemeenten</p>
        <ul className="rg12-chips">
          {jobs.map((job) => (
            <li key={job}>
              <i aria-hidden="true" />
              {job}
            </li>
          ))}
        </ul>
        <span className="rg12-op" aria-hidden="true">
          ×
        </span>
        <ul className="rg12-chips">
          {towns.map((town) => (
            <li key={town}>
              <img src="/figma/regio/pin-inkt.svg" alt="" width={14} height={14} />
              {town}
            </li>
          ))}
        </ul>
        <span className="rg12-op" aria-hidden="true">
          =
        </span>
        <p className="rg12-total">
          <strong>12</strong> <span>extra pagina&apos;s waar je gevonden wordt</span>
        </p>
      </div>
      <div className="rg12-pages">
        <ul className="rg12-grid">
          {jobs.map((job, c) =>
            towns.map((town, r) => (
              <li
                key={job + town}
                className={job === "Veranda's" && town === "Bornem" ? "is-on" : undefined}
                style={{ "--i": r * jobs.length + c } as CSSProperties}
              >
                <strong>{job}</strong>
                <span>
                  <img src="/figma/regio/pin-blauw.svg" alt="" width={13} height={13} />
                  {town}
                </span>
                <b aria-hidden="true">
                  <img src="/figma/regio/vink.svg" alt="" width={12} height={12} />
                </b>
                <i aria-hidden="true" />
                <i aria-hidden="true" />
              </li>
            )),
          )}
        </ul>
        <p className="rg12-note">
          <i aria-hidden="true">
            <img src="/figma/regio/uniek.svg" alt="" width={16} height={16} />
          </i>
          Elke pagina is uniek geschreven, met lokale info en echte reviews. Geen kopieën met een
          andere plaatsnaam.
        </p>
      </div>
    </div>
  );
}

/* Elke losse tool van vandaag, met wat het platform ervoor in de plaats zet. */
/* ───────── Web apps: een rommelig Excel-bestand naast één platform op maat (stijl: excel-vs.css) ───────── */
type Cell = { v: string; tone?: "err" | "warn" | "dup" | "mute" };
const SHEET_COLS = ["A", "B", "C", "D", "E"];
const SHEET_ROWS: Cell[][] = [
  [{ v: "Klant" }, { v: "Project" }, { v: "Status" }, { v: "Deadline" }, { v: "Factuur" }],
  [{ v: "Bakkerij Peeters" }, { v: "Website" }, { v: "klaar??" }, { v: "12/03" }, { v: "betaald" }],
  [
    { v: "Garage Wouters" },
    { v: "Portaal" },
    { v: "ZIE MAIL", tone: "warn" },
    { v: "morgen" },
    { v: "#REF!", tone: "err" },
  ],
  [
    { v: "Peeters bakkerij", tone: "dup" },
    { v: "Website v2" },
    { v: "bezig" },
    { v: "2026-03-15" },
    { v: "???", tone: "warn" },
  ],
  [
    { v: "Dakwerken Janssens" },
    { v: "Offerte" },
    { v: "wacht op Tom" },
    { v: "3 maart" },
    { v: "#N/B", tone: "err" },
  ],
  [{ v: "", tone: "warn" }, { v: "", tone: "warn" }, { v: "", tone: "warn" }, { v: "" }, { v: "" }],
  [
    { v: "Bakkerij Peeters", tone: "dup" },
    { v: "Website" },
    { v: "dubbel?", tone: "mute" },
    { v: "12/03" },
    { v: "betaald" },
  ],
];
const SHEET_TABS = ["Blad1", "Blad1 (2)", "klanten_oud", "NIET AANKOMEN"];
const PAINS = [
  ["Dubbele klanten", "Dezelfde klant staat er drie keer in, telkens anders gespeld."],
  ["Formules die breken", "Eén verschoven kolom en je totalen kloppen niet meer."],
  ["Welke versie klopt?", "v7, FINAAL, echt-finaal: iedereen werkt in een ander bestand."],
  ["Uren aan overtypen", "Elke bestelling of factuur tik je opnieuw over in een ander pakket."],
];

const APP_ROWS = [
  {
    name: "Bakkerij Peeters",
    job: "Website",
    status: "Klaar",
    tone: "ok",
    who: "SV",
    when: "vandaag",
  },
  {
    name: "Garage Wouters",
    job: "Klantenportaal",
    status: "Bezig",
    tone: "busy",
    who: "TJ",
    when: "do 14/03",
  },
  {
    name: "Dakwerken Janssens",
    job: "Offerte",
    status: "Wacht op klant",
    tone: "wait",
    who: "SV",
    when: "vr 15/03",
  },
  {
    name: "Brasserie De Kaai",
    job: "Reservaties",
    status: "Gepland",
    tone: "plan",
    who: "LM",
    when: "ma 18/03",
  },
];
const GAINS = [
  ["Elke klant één keer", "Eén dossier per klant, met alles erin: offertes, documenten, facturen."],
  ["Wie deed wat, wanneer", "Elke wijziging staat er met naam en tijd bij."],
  ["Altijd de juiste versie", "Iedereen ziet live hetzelfde, op de computer en op de gsm."],
  [
    "Gekoppeld aan je boekhouding",
    "Facturen en betalingen lopen vanzelf door. Niets meer overtypen.",
  ],
];

function ExcelVsPlatform() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={"xvp" + (inView ? " is-in" : "")}>
      <div className="xvp-side xvp-before">
        <span className="xvp-label">Vandaag</span>{" "}
        <div className="xl" aria-hidden="true">
          <div className="xl-title">
            <i />
            <i />
            <i />
            <span>klanten_FINAAL_v7_echt.xlsx</span>
          </div>
          <div className="xl-formula">
            <b>fx</b> <span>=VERT.ZOEKEN(B4;Blad3!A:F;6;ONWAAR)</span>
          </div>
          <div className="xl-grid">
            <span className="xl-corner" />
            {SHEET_COLS.map((c) => (
              <span key={c} className="xl-col">
                {c}
              </span>
            ))}
            {SHEET_ROWS.map((row, r) => (
              <Fragment key={r}>
                <span className="xl-row">{r + 1}</span>
                {row.map((cell, c) => (
                  <span
                    key={c}
                    className={(r === 0 ? "xl-head " : "") + (cell.tone ? "is-" + cell.tone : "")}
                    style={{ "--i": r * 5 + c } as CSSProperties}
                  >
                    {cell.v}
                  </span>
                ))}
              </Fragment>
            ))}
          </div>
          <div className="xl-tabs">
            {SHEET_TABS.map((t, i) => (
              <span key={t} className={i === 1 ? "is-on" : undefined}>
                {t}
              </span>
            ))}
          </div>
          <span className="xl-stamp">3 versies in omloop</span>
        </div>
        <ul className="xvp-points is-bad">
          {PAINS.map(([title, text], i) => (
            <li key={title} style={{ "--i": i } as CSSProperties}>
              <b aria-hidden="true">×</b>{" "}
              <span>
                <strong>{title}</strong>
                {text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="xvp-arrow" aria-hidden="true">
        <img src="/figma/xvp/pijl.svg" alt="" width={84} height={84} />
      </div>

      <div className="xvp-side xvp-after">
        <span className="xvp-label is-brand">Met W3BVISION</span>{" "}
        <div className="app" aria-hidden="true">
          <aside className="app-nav">
            <img src="/brand/w3bvision-icoon-negatief.svg" alt="" width={12} height={12} />
            <i className="is-on" />
            <i />
            <i />
            <i />
          </aside>
          <div className="app-main">
            <div className="app-top">
              <strong>Projecten</strong> <span className="app-search">Zoek een klant…</span>
            </div>
            <div className="app-stats">
              <span>
                <b>4</b>lopend
              </span>{" "}
              <span>
                <b>1</b>wacht op klant
              </span>{" "}
              <span>
                <b>€ 0</b>open facturen
              </span>
            </div>
            <ul className="app-rows">
              {APP_ROWS.map((row, i) => (
                <li key={row.name} style={{ "--i": i } as CSSProperties}>
                  <span className="app-name">
                    <strong>{row.name}</strong>
                    {row.job}
                  </span>{" "}
                  <span className={"app-pill is-" + row.tone}>{row.status}</span>{" "}
                  <span className="app-who">{row.who}</span>{" "}
                  <span className="app-when">{row.when}</span>
                </li>
              ))}
            </ul>
            <div className="app-toast">
              <b>✓</b>{" "}
              <span>
                <strong>Factuur doorgezet naar je boekhouding</strong>
                Bakkerij Peeters · zonder overtypen
              </span>
            </div>
          </div>
        </div>
        <ul className="xvp-points is-good">
          {GAINS.map(([title, text], i) => (
            <li key={title} style={{ "--i": i } as CSSProperties}>
              <b aria-hidden="true">✓</b>{" "}
              <span>
                <strong>{title}</strong>
                {text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const weekdays = ["MA", "DI", "WO", "DO", "VR", "ZA", "ZO"];
const events: Record<number, "update" | "tweak" | "report"> = {
  3: "update",
  10: "update",
  12: "tweak",
  17: "update",
  24: "update",
  30: "report",
};
const chips = { update: "Updates", tweak: "Aanpassing", report: "Rapport" } as const;
const included = [
  { key: "backup", icon: "backup", title: "Back-up", text: "elke nacht" },
  { key: "update", icon: "refresh", title: "Updates & tests", text: "elke week" },
  { key: "monitor", icon: "activity", title: "Monitoring", text: "24/7" },
  { key: "tweak", icon: "pencil", title: "Kleine aanpassingen", text: "op vraag" },
  { key: "report", icon: "file", title: "Rapport", text: "einde van de maand", lead: "op het " },
];

/**
 * Onderhoud: een maand in één kaart (Figma 180:3, gsm 180:212). Links de kalender met de updates op
 * woensdag, een aanpassing en het rapport; rechts wat elke maand inbegrepen is. Op de gsm onder elkaar.
 */
function MonthCalendar() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={"mo" + (inView ? " is-in" : "")}>
      <div className="mo-month">
        <div className="mo-head">
          <p>
            <strong>Een maand bij W3BVISION</strong>
            <small>Voorbeeld · vanaf Plus</small>
          </p>
          <span className="mo-live">
            <img src="/figma/maand/live.svg" alt="" width={20} height={20} />
            Monitoring · 24/7
          </span>
        </div>
        <div className="mo-cal" aria-hidden="true">
          {weekdays.map((d) => (
            <b key={d}>{d}</b>
          ))}
          {Array.from({ length: 30 }, (_, n) => n + 1).map((day) => {
            const event = events[day];
            return (
              <span
                key={day}
                className={"mo-day" + (event ? " is-" + event : "")}
                style={{ "--i": day } as CSSProperties}
              >
                <strong>{day}</strong>
                <span>
                  <img
                    src={event === "report" ? "/figma/maand/punt-wit.svg" : "/figma/maand/punt.svg"}
                    alt=""
                    width={6}
                    height={6}
                  />
                  {event && <em>{chips[event]}</em>}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      <div className="mo-inc">
        <p className="mo-title">Elke maand inbegrepen vanaf Plus</p>
        <ul>
          {included.map((x) => (
            <li key={x.key} className={"is-" + x.key}>
              <i>
                <img src={`/figma/maand/${x.icon}.svg`} alt="" width={18} height={18} />
              </i>
              <strong>{x.title}</strong>
              <span>
                {x.lead && <small>{x.lead}</small>}
                {x.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function MobileDifference({ slug }: { slug: ServiceSlug }) {
  // Webdesign: de reis van een bezoeker (Figma 133:2), op elk scherm en zonder de smd-kaart.
  if (slug === "webdesign") return <VisitorJourney />;
  const content =
    slug === "lokale-seo" ? (
      <RegionGrid />
    ) : slug === "web-apps" ? (
      <ExcelVsPlatform />
    ) : slug === "onderhoud-hosting" ? (
      <MonthCalendar />
    ) : null;
  return content && <div className="smd">{content}</div>;
}
