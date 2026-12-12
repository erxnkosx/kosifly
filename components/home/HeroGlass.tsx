"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { BtnArrow } from "@/components/ui/BtnArrow";
import type { HeroPlace, HeroScene } from "./heroScene";

/**
 * Homepage-hero: klein label WEB. SOFTWARE. AI. boven de titel, glazen druppels (WebGL, na het laden
 * van de pagina) en een automatisatie die één aanvraag van website tot afspraak volgt. Elke stap van
 * de flow hoort bij een woord van het label: de lijn onder dat woord loopt mee en de druppels vloeien
 * samen tot dat woord in glas. Bij de laatste stap vormen ze het W3BVISION-teken.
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

/**
 * Eén ronde. Per stap vormen de druppels het woord (SHOW_MS), druipt het weer uiteen (melt) en gaat er
 * een puls naar de volgende stap; bij de klant staat het merkteken wat langer.
 */
const SHOW_MS = 2750;
const MELT_MS = 620;
const PHASES: { step: number; melt?: boolean; pulse?: number; ms: number }[] = [
  { step: 0, ms: SHOW_MS },
  { step: 0, melt: true, ms: MELT_MS },
  { step: 0, pulse: 0, ms: 380 },
  { step: 1, ms: SHOW_MS },
  { step: 1, melt: true, ms: MELT_MS },
  { step: 1, pulse: 1, ms: 380 },
  { step: 2, ms: SHOW_MS },
  { step: 2, melt: true, ms: MELT_MS },
  { step: 2, pulse: 2, ms: 380 },
  { step: 3, ms: 3200 },
  { step: 3, melt: true, ms: MELT_MS },
  { step: -1, ms: 650 },
];
const WORDS = ["Web.", "Software.", "AI."];
const SHORT = ["Web", "Software", "AI", "Klant"];

export function HeroGlass({ children }: { children?: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const kickRef = useRef<HTMLSpanElement>(null);
  const accentRef = useRef<HTMLElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HeroScene | null>(null);
  const [phase, setPhase] = useState(-1);
  const [round, setRound] = useState(0);
  const [still, setStill] = useState(false);
  const [inView, setInView] = useState(true);
  const [glReady, setGlReady] = useState(false);

  // Minder beweging gevraagd: geen lus, de flow staat afgewerkt en het glas is één stilstaand beeld.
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
    const reduce = still || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    // Waar het glas komt: rechts naast de tekst, of op tablet en gsm in het vak onder de knoppen.
    const place = (): HeroPlace => {
      const stage = stageRef.current!.getBoundingClientRect();
      const rel = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - stage.left,
          right: r.right - stage.left,
          top: r.top - stage.top,
          bottom: r.bottom - stage.top,
          width: r.width,
          height: r.height,
        };
      };
      if (stage.width <= 900) {
        const spot = rel(spotRef.current!);
        return {
          x: spot.left + spot.width / 2,
          y: spot.top + spot.height / 2,
          width: Math.min(spot.width * 1.02, (spot.height * 4.3) / 2.1),
          compact: true,
        };
      }
      const flow = rel(flowRef.current!);
      const left = Math.max(rel(accentRef.current!).right, rel(leadRef.current!).right) + 40;
      const right = flow.right + 10;
      const top = rel(kickRef.current!).top - 10;
      const bottom = flow.top - 24;
      return {
        x: (left + right) / 2,
        y: (top + bottom) / 2,
        width: Math.max(120, Math.min(right - left, ((bottom - top) * 4.3) / 3.4)),
        compact: false,
      };
    };
    const start = async () => {
      if (cancelled) return;
      try {
        const { startHeroScene } = await import("./heroScene");
        if (cancelled || !stageRef.current || !canvasRef.current) return;
        const scene = await startHeroScene(stageRef.current, canvasRef.current, {
          place,
          font: getComputedStyle(accentRef.current!).fontFamily,
          still: reduce,
          onReady: () => setGlReady(true),
        });
        if (cancelled) scene.stop();
        else sceneRef.current = scene;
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
      sceneRef.current?.stop();
      sceneRef.current = null;
      setGlReady(false);
    };
  }, [still]);

  const step = still ? 3 : phase === -1 ? -1 : PHASES[phase].step;
  const pulse = still || phase === -1 ? -1 : (PHASES[phase].pulse ?? -1);
  const lead = LEADS[round % LEADS.length];
  const current = Math.max(0, Math.min(step, 3));
  // Het glazen woord staat tijdens de stap zelf; bij melt, puls en tussen twee rondes zijn het druppels.
  const word =
    still || phase === -1 || PHASES[phase].melt || PHASES[phase].pulse !== undefined ? -1 : step;
  useEffect(() => {
    sceneRef.current?.setWord(word);
  }, [word, glReady]);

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
            <span className="hg-kick" ref={kickRef}>
              {WORDS.map((word, i) => (
                <Fragment key={word}>
                  {i > 0 && " "}
                  <span
                    className={
                      "hg-word" + (i === step && pulse !== i ? " run" : i <= step ? " done" : "")
                    }
                  >
                    {word}
                    <i aria-hidden="true" />
                  </span>
                </Fragment>
              ))}
            </span>{" "}
            <span className="hg-title">
              From idea to <em ref={accentRef}>unfair advantage.</em>
            </span>
          </h1>
          <p ref={leadRef}>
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
        <div className="hg-spot" ref={spotRef} aria-hidden="true" />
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
                <span
                  key={s.label}
                  data-label={SHORT[i]}
                  className={step >= 0 && i <= step ? "on" : undefined}
                />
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
