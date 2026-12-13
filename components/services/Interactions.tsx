"use client";
import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { EASE } from "@/components/motion/presets";
import { BtnArrow } from "@/components/ui/BtnArrow";
export { ModulePicker } from "./ModulePicker";
/** Op de gsm toont een ingekorte FAQ eerst zoveel vragen, met een knop voor de rest (zie mobile-services.css). */
const PHONE_FAQ_LIMIT = 4;

export function ServiceFaq({
  items,
  initialOpen = 0,
  limitOnPhone = false,
}: {
  items: { q: string; a: string }[];
  initialOpen?: number | null;
  /** Op de gsm eerst vier vragen tonen, met "Toon alle vragen" eronder. */
  limitOnPhone?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(initialOpen);
  const [showAll, setShowAll] = useState(false);
  const instance = useId();
  const limited = limitOnPhone && !showAll && items.length > PHONE_FAQ_LIMIT;
  return (
    <>
      <div className={"faq-items" + (limited ? " is-limited" : "")}>
        {items.map((x, i) => (
          <div key={x.q} className={"faq-item " + (open === i ? "is-open" : "")}>
            <h3>
              <button
                id={instance + "-question-" + i}
                aria-expanded={open === i}
                aria-controls={instance + "-answer-" + i}
                onClick={() => setOpen(open === i ? null : i)}
              >
                {x.q}
                <img
                  src={open === i ? "/figma/0ad4c.svg?v=2" : "/figma/9ff98.svg?v=2"}
                  alt=""
                  width="24"
                  height="24"
                  loading="lazy"
                />
              </button>
            </h3>
            <motion.div
              id={instance + "-answer-" + i}
              className="faq-answer"
              role="region"
              aria-labelledby={instance + "-question-" + i}
              inert={open !== i}
              initial={false}
              animate={{ height: open === i ? "auto" : 0, opacity: open === i ? 1 : 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <div>
                <p>{x.a}</p>
              </div>
            </motion.div>
          </div>
        ))}
      </div>
      {limited && (
        <button type="button" className="faq-more" onClick={() => setShowAll(true)}>
          Toon alle {items.length} vragen
        </button>
      )}
    </>
  );
}
const fmt = (n: number) => Math.round(n).toLocaleString("nl-BE");

/** Uren als tekst: hele uren zonder komma, anders één cijfer na de komma ("1,5"). */
const fmtHours = (n: number) =>
  n.toLocaleString("nl-BE", { maximumFractionDigits: Number.isInteger(Math.round(n * 10) / 10) ? 0 : 1 });
const DAYS = ["Ma", "Di", "Wo", "Do", "Vr"];

/**
 * AI & automatisaties, rekenblok (Figma 175:3, gsm 175:141): links drie schuifregelaars, rechts wat je nu
 * verliest, als uren per week, als werkweek van 40 uur (het handwerk staat rechts in elke dag) en per jaar.
 */
export function SavingsCalculator() {
  const [requests, setRequests] = useState(12),
    [minutes, setMinutes] = useState(25),
    [rate, setRate] = useState(45);
  const hours = (requests * minutes) / 60,
    year = hours * 46,
    perDay = Math.min(hours / 5, 8);
  const sliders = [
    {
      label: "Aanvragen per week",
      hint: "Offertes, contactformulieren en boekingen",
      value: requests,
      min: 1,
      max: 50,
      set: setRequests,
      show: (v: number) => String(v),
    },
    {
      label: "Minuten handwerk per aanvraag",
      hint: "Overtypen, offerte opmaken en opvolgen",
      value: minutes,
      min: 5,
      max: 60,
      set: setMinutes,
      show: (v: number) => v + " min",
    },
    {
      label: "Kost van een uur",
      hint: "Jouw uurtarief of dat van je medewerker",
      value: rate,
      min: 20,
      max: 100,
      set: setRate,
      show: (v: number) => "€ " + v,
    },
  ];
  return (
    <div className="rekenblok">
      <div className="rb-inputs">
        <div className="rb-head">
          <span className="rb-label">Jouw situatie</span>
          <small>
            <img src="/figma/aanvraag/sleep.svg" alt="" width={14} height={14} /> Sleep om aan te passen
          </small>
        </div>
        {sliders.map((x) => (
          <label key={x.label} className="rb-field">
            <span className="rb-field-head">
              <span>
                <strong>{x.label}</strong>
                <small>{x.hint}</small>
              </span>
              <output>{x.show(x.value)}</output>
            </span>
            <input
              type="range"
              min={x.min}
              max={x.max}
              value={x.value}
              onChange={(e) => x.set(+e.target.value)}
              style={
                {
                  "--progress": ((x.value - x.min) / (x.max - x.min)) * 100 + "%",
                } as CSSProperties
              }
            />
            <span className="rb-scale" aria-hidden="true">
              <span>{x.show(x.min)}</span>
              <span>{x.show(x.max)}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="rb-result" aria-live="polite" aria-atomic="true">
        <span className="rb-label">Je verliest nu</span>
        <p className="rb-hours">
          <strong>
            <AnimatedNumber value={hours} format={fmt} /> uur
          </strong>
          <span>per week aan handwerk</span>
        </p>
        <div className="rb-week" aria-hidden="true">
          <p>
            <span>Jouw werkweek van 40 uur</span>
            <b>= {fmtHours(perDay)} uur per dag</b>
          </p>
          {DAYS.map((day) => (
            <div key={day} className="rb-day">
              <span>{day}</span>
              {Array.from({ length: 8 }, (_, h) => (
                <i
                  key={h}
                  style={
                    {
                      "--fill": Math.min(Math.max(perDay - (7 - h), 0), 1) * 100 + "%",
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ))}
          <ul>
            <li className="is-work">Handwerk</li>
            <li>Tijd voor je klanten</li>
          </ul>
        </div>
        <div className="rb-yearly">
          <div>
            <strong>
              <AnimatedNumber value={year} format={fmt} /> uur
            </strong>
            <small>per jaar</small>
          </div>
          <div>
            <strong>
              € <AnimatedNumber value={year * rate} format={fmt} />
            </strong>
            <small>loonkost per jaar</small>
          </div>
        </div>
        <Link
          className="rb-button"
          href={`/contact?dienst=Automatisatie&aanvragen=${requests}&minuten=${minutes}&uurtarief=${rate}`}
        >
          Plan een kennismaking <BtnArrow />
        </Link>
        <small className="rb-note">Berekend op 46 werkweken per jaar.</small>
      </div>
    </div>
  );
}
