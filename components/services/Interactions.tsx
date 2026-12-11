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
                  src={open === i ? "/figma/0ad4c.svg" : "/figma/9ff98.svg"}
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

export function SavingsCalculator() {
  const [requests, setRequests] = useState(12),
    [minutes, setMinutes] = useState(25),
    [rate, setRate] = useState(45);
  const hours = (requests * minutes) / 60,
    year = hours * 46;
  const sliders = [
    {
      label: "Aanvragen per week",
      hint: "Offertes, contactformulieren en boekingen",
      value: requests,
      min: 1,
      max: 50,
      set: setRequests,
      suffix: "",
    },
    {
      label: "Minuten handwerk per aanvraag",
      hint: "Overtypen, offerte opmaken en opvolgen",
      value: minutes,
      min: 5,
      max: 60,
      set: setMinutes,
      suffix: " min",
    },
    {
      label: "Kost van een uur",
      hint: "Jouw uurtarief of dat van je medewerker",
      value: rate,
      min: 20,
      max: 100,
      set: setRate,
      suffix: "",
    },
  ];
  return (
    <div className="calculator">
      <div className="calculator-inputs">
        <div className="calculator-title">
          Jouw situatie <small>Sleep om aan te passen</small>
        </div>
        {sliders.map((x, i) => (
          <label key={x.label}>
            <span>
              <strong>{x.label}</strong>
              <output>
                {i === 2 ? "€ " : ""}
                {x.value}
                {x.suffix}
              </output>
            </span>{" "}
            <small>{x.hint}</small>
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
          </label>
        ))}
      </div>
      <div className="calculator-result" aria-live="polite" aria-atomic="true">
        <span className="tiny-label">JE VERLIEST NU</span>{" "}
        <strong className="hours">
          <AnimatedNumber value={hours} format={fmt} /> uur
        </strong>{" "}
        <p>per week aan handwerk</p>{" "}
        <div className="yearly">
          <div>
            <strong>
              <AnimatedNumber value={year} format={fmt} /> uur
            </strong>{" "}
            <small>per jaar</small>
          </div>
          <div>
            <strong>
              € <AnimatedNumber value={year * rate} format={fmt} />
            </strong>{" "}
            <small>loonkost per jaar</small>
          </div>
        </div>
        <small>Berekend op 46 werkweken per jaar.</small>
        <Link
          className="button white"
          href={`/contact?dienst=Automatisatie&aanvragen=${requests}&minuten=${minutes}&uurtarief=${rate}`}
        >
          Plan een gesprek <BtnArrow />
        </Link>
      </div>
    </div>
  );
}
