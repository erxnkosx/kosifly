"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { BtnArrow } from "@/components/ui/BtnArrow";
import type { HeroAnchors } from "./heroScene";

/**
 * Homepage-hero: klein label WEB. SOFTWARE. AI. boven de titel, twee glazen druppels (WebGL, na het
 * laden van de pagina) en een automatisatie die één aanvraag van website tot afspraak volgt. Elke stap
 * van de flow hoort bij een woord van het label; de lijn onder dat woord loopt mee.
 */

/** Wisselt per ronde, zodat je ziet dat de flow voor elke KMO werkt. */
const LEADS = [
  { request: "Offerte · renovatie badkamer", slot: "do 14:00 · in je agenda" },
  { request: "Ritaanvraag · Station Bornem", slot: "morgen 7:00 · in je agenda" },
  { request: "Intake · nieuwe webshop", slot: "vr 10:30 · in je agenda" },
];

const ICONS = {
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  software: (
    <>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  ai: (
    <>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
      <path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />
    </>
  ),
  client: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21a7 7 0 0 1 14 0" />
      <path d="m16 11 2 2 4-4" />
    </>
  ),
};

type Lead = (typeof LEADS)[number];
const STEPS: {
  icon: keyof typeof ICONS;
  label: string;
  title: string;
  sub: (lead: Lead) => string;
  meta: string;
}[] = [
  {
    icon: "web",
    label: "01 · Web",
    title: "Aanvraag via je website",
    sub: (l) => l.request,
    meta: "nieuw · zojuist",
  },
  {
    icon: "software",
    label: "02 · Software",
    title: "Dossier en offerte klaar",
    sub: () => "in je eigen klantensysteem",
    meta: "klaar in 1,2 s",
  },
  {
    icon: "ai",
    label: "03 · AI",
    title: "AI antwoordt je klant",
    sub: () => "en stelt een afspraak voor",
    meta: "verstuurd in 28 s",
  },
  {
    icon: "client",
    label: "04 · Klant",
    title: "Afspraak ingepland",
    sub: (l) => l.slot,
    meta: "zonder handwerk",
  },
];

/** Eén ronde: elke stap loopt, daarna een puls naar de volgende; de afspraak blijft even staan. */
const PHASES: { step: number; pulse?: number; ms: number }[] = [
  { step: 0, ms: 1450 },
  { step: 0, pulse: 0, ms: 380 },
  { step: 1, ms: 1450 },
  { step: 1, pulse: 1, ms: 380 },
  { step: 2, ms: 1450 },
  { step: 2, pulse: 2, ms: 380 },
  { step: 3, ms: 2600 },
  { step: -1, ms: 700 },
];
const WORDS = ["Web.", "Software.", "AI."];

export function HeroGlass({ children }: { children?: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const accentRef = useRef<HTMLElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(-1);
  const [round, setRound] = useState(0);
  const [still, setStill] = useState(false);
  const [inView, setInView] = useState(true);
  const [glReady, setGlReady] = useState(false);

  // Minder beweging gevraagd: geen WebGL en geen lus, de flow staat afgewerkt.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (still || !inView) return;
    const id = window.setTimeout(
      () => {
        const next = phase === -1 ? 0 : (phase + 1) % PHASES.length;
        if (next === 0 && phase !== -1) setRound((r) => r + 1);
        setPhase(next);
      },
      phase === -1 ? 1800 : PHASES[phase].ms,
    );
    return () => clearTimeout(id);
  }, [phase, still, inView]);

  useEffect(() => {
    if (still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const anchors: HeroAnchors = (width, height, phone) => {
      const stage = stageRef.current!.getBoundingClientRect();
      const rel = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - stage.left,
          right: r.right - stage.left,
          top: r.top - stage.top,
          bottom: r.bottom - stage.top,
        };
      };
      const title = rel(titleRef.current!);
      const accent = rel(accentRef.current!);
      const flow = rel(flowRef.current!);
      return phone
        ? [
            [width - 52, flow.top + 16, 0.06],
            [30, flow.bottom - 4, 0.04],
          ]
        : (() => {
            // Op een staand scherm (tablet) worden de druppels kleiner, zodat ze naast de tekst blijven.
            const k = Math.min(1, (width * 0.6) / height);
            const big = 0.13 * k * height;
            return [
              [Math.min(width - big - 28, accent.right + 190 * k), title.top + 20, 0.13 * k],
              [Math.max(80 * k, flow.left - 6), flow.top + 4, 0.07 * k],
            ];
          })();
    };
    const start = async () => {
      if (cancelled) return;
      try {
        const { startHeroScene } = await import("./heroScene");
        if (cancelled || !stageRef.current || !canvasRef.current) return;
        stop = startHeroScene(stageRef.current, canvasRef.current, anchors, () => setGlReady(true));
      } catch {
        // Geen WebGL: de CSS-achtergrond blijft staan.
      }
    };
    const kick = () => {
      if (typeof window.requestIdleCallback === "function")
        window.requestIdleCallback(() => void start(), { timeout: 1500 });
      else setTimeout(() => void start(), 300);
    };
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", kick);
      stop?.();
      setGlReady(false);
    };
  }, [still]);

  const step = still ? 3 : phase === -1 ? -1 : PHASES[phase].step;
  const pulse = still || phase === -1 ? -1 : (PHASES[phase].pulse ?? -1);
  const lead = LEADS[round % LEADS.length];
  const current = Math.max(0, Math.min(step, 3));

  return (
    <section className="hg" aria-labelledby="hg-title">
      <div className="hg-stage" ref={stageRef}>
        <canvas
          className={"hg-gl" + (glReady ? " is-ready" : "")}
          ref={canvasRef}
          aria-hidden="true"
        />
        <div className="hg-copy">
          <h1 id="hg-title">
            <span className="hg-kick">
              {WORDS.map((word, i) => (
                <Fragment key={word}>
                  {i > 0 && " "}
                  <span className={"hg-word" + (i === step ? " run" : i < step ? " done" : "")}>
                    {word}
                    <i aria-hidden="true" />
                  </span>
                </Fragment>
              ))}
            </span>{" "}
            <span className="hg-title" ref={titleRef}>
              From idea to <em ref={accentRef}>unfair advantage.</em>
            </span>
          </h1>
          <p>
            Websites die gevonden worden, software op maat en AI die je klanten antwoordt. Eén team,
            van je eerste idee tot je volgende klant.
          </p>
          <div className="sbtn-row hg-actions">
            <a href="/website-audit" className="sbtn sbtn-primary sbtn-lg">
              Vraag je gratis website-audit <BtnArrow />
            </a>
            <a href="#projecten" className="sbtn sbtn-outline-dark sbtn-lg">
              Bekijk ons werk
            </a>
          </div>
        </div>
        <div className="hg-flowwrap" aria-hidden="true">
          <div className="hg-flow" ref={flowRef}>
            {STEPS.map((s, i) => {
              const state = i > step ? "idle" : i === step && i < 3 ? "run" : "done";
              return (
                <Fragment key={s.label}>
                  {i > 0 && (
                    <span
                      className={
                        "hg-link" + (i - 1 < step ? " done" : "") + (pulse === i - 1 ? " go" : "")
                      }
                    >
                      <i />
                    </span>
                  )}
                  <div className={`hg-node ${state}` + (i === current ? " cur" : "")}>
                    <div className="hg-node-k">
                      <span className="hg-ico">
                        <svg viewBox="0 0 24 24">{ICONS[s.icon]}</svg>
                      </span>
                      {s.label}
                      <span className="hg-st">
                        <svg viewBox="0 0 24 24">
                          <path d="m5 12.5 4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                    </div>
                    <div className="hg-node-t">{s.title}</div>
                    <div className="hg-node-s">{s.sub(lead)}</div>
                    <div className="hg-node-m">{s.meta}</div>
                  </div>
                </Fragment>
              );
            })}
            <div className="hg-steps">
              {STEPS.map((s, i) => (
                <span key={s.label} className={step >= 0 && i <= step ? "on" : undefined} />
              ))}
            </div>
          </div>
          <div className="hg-live">
            <b />
            Automatisatie · live
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}
