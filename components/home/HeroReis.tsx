"use client";

import { Fragment, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { GOOGLE_REVIEWS } from "@/lib/google-reviews";
import { PACKAGES, deliveryLabel, fmt } from "@/lib/pricing";

/**
 * Homepage-hero "De reis": links het label WEB. SOFTWARE. AI., de titel, de tekst, twee knoppen, de
 * instapprijs en een vertrouwensregel (Google-score als die er is, en "Gevestigd in België"); rechts vier
 * zwevende kaarten in de diepte. Op elke kaart staat groot wat het is (Website, Software, AI, Nieuwe klant)
 * met één korte regel wat het doet en rechts een groot getekend symbool: een browservenster, bouwlagen, een
 * tekstballon met ster en een agenda met vinkje. Het symbool tekent zich opnieuw als de aanvraag bij de
 * kaart aankomt.
 * Eén aanvraag reist langs een lichtbaan omhoog van kaart naar kaart; de laatste kaart wordt wit.
 * Op smalle schermen liggen de kaarten als een stapel: de huidige stap ligt bovenop.
 * De kinderen (de klantenstrook) staan onder het donkere vlak.
 */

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

/**
 * Grote symbolen (96 × 96), één lijndikte. Elke lijn heeft pathLength 1, zodat ze zich laat tekenen;
 * klasse "a" is het accent.
 */
const SYMBOLS = {
  web: (
    <>
      <rect x="8" y="16" width="80" height="64" rx="9" pathLength={1} />
      <path d="M8 33h80" pathLength={1} />
      <path className="dot" d="M19 24.5h.01M27 24.5h.01M35 24.5h.01" />
      <path d="M19 45h26M19 54h18" pathLength={1} />
      <rect x="57" y="43" width="21" height="21" rx="4" pathLength={1} />
      <rect className="a" x="19" y="62" width="25" height="10" rx="5" pathLength={1} />
      <path
        className="a cur"
        d="m43 66 1.2 17 4.6-4.4 3.6 7.2 3.2-1.6-3.6-7.2 6.2-.6Z"
        pathLength={1}
      />
    </>
  ),
  software: (
    <>
      <path className="a top" d="M48 12 84 30 48 48 12 30Z" pathLength={1} />
      <path className="mid" d="m12 47 36 18 36-18" pathLength={1} />
      <path className="low" d="m12 64 36 18 36-18" pathLength={1} />
    </>
  ),
  ai: (
    <>
      <path
        d="M24 14h48a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14H46L30 82V68h-6a14 14 0 0 1-14-14V28a14 14 0 0 1 14-14Z"
        pathLength={1}
      />
      <path
        className="a star"
        d="m43 25 4.3 11.7L59 41l-11.7 4.3L43 57l-4.3-11.7L27 41l11.7-4.3Z"
        pathLength={1}
      />
      <path
        className="a star2"
        d="m67 24 1.9 5.1L74 31l-5.1 1.9L67 38l-1.9-5.1L60 31l5.1-1.9Z"
        pathLength={1}
      />
    </>
  ),
  client: (
    <>
      <rect x="12" y="18" width="72" height="64" rx="10" pathLength={1} />
      <path d="M12 37h72M31 10v15M65 10v15" pathLength={1} />
      <path className="a check" d="m33 59 10 10 20-22" pathLength={1} />
    </>
  ),
};

const STEPS: {
  icon: keyof typeof ICONS;
  name: string;
  does: string;
}[] = [
  { icon: "web", name: "Website", does: "brengt de aanvraag binnen" },
  { icon: "software", name: "Software", does: "maakt dossier en offerte" },
  { icon: "ai", name: "AI", does: "antwoordt je klant" },
  { icon: "client", name: "Nieuwe klant", does: "afspraak ingepland, zonder handwerk" },
];

/**
 * De lichtbaan tussen twee kaarten, in het vlak van de scène (660 × 580). Elke baan vertrekt en eindigt op
 * een rand van een kaart; de plaatsen van de kaarten staan in hero-kaarten.css in procent van hetzelfde vlak.
 */
const LINKS = [
  "M290 451 C 340 451, 320 323, 370 323",
  "M480 255 C 480 212, 400 225, 316 225",
  "M200 157 C 200 104, 276 97, 343 97",
];

const STAR = "m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z";

const GOOGLE_G = (
  <>
    <path
      fill="#4285F4"
      d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
    />
    <path
      fill="#34A853"
      d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
    />
    <path
      fill="#FBBC05"
      d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
    />
    <path
      fill="#EA4335"
      d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
    />
  </>
);

/** De Google-score in de vertrouwensregel; met een link naar het profiel als die bekend is. */
function GoogleScore({ url, rating }: { url: string | null; rating: number }) {
  const label = rating.toLocaleString("nl-BE", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const inhoud = (
    <>
      <svg className="hk-trust-logo" viewBox="0 0 48 48" aria-hidden="true">
        {GOOGLE_G}
      </svg>
      <span className="hk-trust-stars" aria-hidden="true">
        {Array.from({ length: Math.round(rating) }, (_, i) => (
          <svg key={i} viewBox="0 0 24 24">
            <path d={STAR} />
          </svg>
        ))}
      </span>
      <span>
        <b>{label}</b> op Google
      </span>
    </>
  );
  return url ? (
    <a className="hk-trust-g" href={url} target="_blank" rel="noopener noreferrer">
      {inhoud}
    </a>
  ) : (
    <span className="hk-trust-g">{inhoud}</span>
  );
}

/** Eén ronde. Elke stap staat even (SHOW_MS), daarna gaat er een puls naar de volgende stap. */
const SHOW_MS = 2750;
const PAUSE_MS = 620;
const PULSE_MS = 700;
const PHASES: { step: number; pause?: boolean; pulse?: number; ms: number }[] = [
  { step: 0, ms: SHOW_MS },
  { step: 0, pause: true, ms: PAUSE_MS },
  { step: 0, pulse: 0, ms: PULSE_MS },
  { step: 1, ms: SHOW_MS },
  { step: 1, pause: true, ms: PAUSE_MS },
  { step: 1, pulse: 1, ms: PULSE_MS },
  { step: 2, ms: SHOW_MS },
  { step: 2, pause: true, ms: PAUSE_MS },
  { step: 2, pulse: 2, ms: PULSE_MS },
  { step: 3, ms: 3600 },
  { step: 3, pause: true, ms: PAUSE_MS },
  { step: -1, ms: 650 },
];
const WORDS = ["Web.", "Software.", "AI."];
const SHORT = ["Web", "Software", "AI", "Klant"];

/** De scène kantelt mee met de muis: --px en --py lopen van -0.5 tot 0.5. */
function tilt(e: PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
}
function untilt(e: PointerEvent<HTMLDivElement>) {
  e.currentTarget.style.removeProperty("--px");
  e.currentTarget.style.removeProperty("--py");
}

export function HeroReis({
  children,
  proefGoogle = false,
}: {
  children?: ReactNode;
  /**
   * Alleen voor een lokale proef: toont een voorbeeldscore zolang lib/google-reviews.ts leeg is. Nooit op
   * een pagina van de live site zetten, want die score bestaat niet.
   */
  proefGoogle?: boolean;
}) {
  const google: { url: string | null; rating: number } | null =
    GOOGLE_REVIEWS ?? (proefGoogle ? { url: null, rating: 5 } : null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(-1);
  const [still, setStill] = useState(false);
  const [inView, setInView] = useState(true);

  // Minder beweging gevraagd: geen lus, de reis staat afgewerkt.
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
        setPhase(phase === -1 ? 0 : (phase + 1) % PHASES.length);
      },
      phase === -1 ? 1400 : PHASES[phase].ms,
    );
    return () => clearTimeout(id);
  }, [phase, still, inView]);

  const step = still ? 3 : phase === -1 ? -1 : PHASES[phase].step;
  const pulse = still || phase === -1 ? -1 : (PHASES[phase].pulse ?? -1);
  const current = Math.max(0, Math.min(step, 3));

  return (
    <section className="hg hk hk-reis" aria-labelledby="hk-title">
      <div className="hg-stage hk-stage" ref={stageRef}>
        <HeroBackdrop />
        <div className="hk-in">
          <div className="hg-copy hk-copy">
            <h1 id="hk-title">
              <span className="hg-kick">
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
                Meer klanten, minder handwerk <em>door slimme technologieën.</em>
              </span>
            </h1>
            <p>
              Websites die gevonden worden, software op maat en AI die je klanten antwoordt. Eén
              team, van je eerste idee tot je volgende klant.
            </p>
            <div className="hg-actions hk-knoppen">
              <a href="/prijzen#prijsberekenaar" className="sbtn sbtn-light sbtn-lg">
                Bereken je prijs <BtnArrow />
              </a>
              <a href="/website-audit" className="sbtn sbtn-outline-dark sbtn-lg">
                Vraag je gratis website-audit
              </a>
            </div>
            <p className="hk-prijs">
              Websites <b>vanaf €&nbsp;{fmt(PACKAGES[0].price)}</b> excl. btw · live in{" "}
              {deliveryLabel(PACKAGES[0]).replace(" ", "\u00a0")}
            </p>
            <p className="hk-trust">
              {google && <GoogleScore url={google.url} rating={google.rating} />}
              <span className="hk-trust-be">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 21s-6.5-5.6-6.5-10.6a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z" />
                  <circle cx="12" cy="10.4" r="2.3" />
                </svg>
                Gevestigd in België
              </span>
            </p>
          </div>

          <div className="hk-scenewrap" aria-hidden="true">
            <div
              className="hk-scene"
              data-step={current}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <div className="hk-world">
                <svg className="hk-links" viewBox="0 0 660 580">
                  {LINKS.map((d, i) => (
                    <g
                      key={d}
                      className={"hk-link" + (i < step ? " done" : "") + (pulse === i ? " go" : "")}
                    >
                      <path className="hk-link-base" d={d} />
                      <path className="hk-link-glow" d={d} pathLength={1} />
                      <path className="hk-link-on" d={d} pathLength={1} />
                      <path className="hk-link-comet" d={d} pathLength={1} />
                    </g>
                  ))}
                </svg>
                {STEPS.map((s, i) => {
                  const state = i > step ? "idle" : i === step && i < 3 ? "run" : "done";
                  const order = i < current ? "past" : i === current ? "cur" : `next${i - current}`;
                  return (
                    <div key={s.name} className={`hk-card c${i} ${state} ${order}`}>
                      <div className="hk-card-in">
                        <svg className="hk-sym" viewBox="0 0 96 96">
                          {SYMBOLS[s.icon]}
                        </svg>
                        <div className="hk-card-k">
                          <span className="hk-ico">
                            <svg viewBox="0 0 24 24">{ICONS[s.icon]}</svg>
                          </span>
                          <span className="hk-st">
                            <svg viewBox="0 0 24 24">
                              <path d="m5 12.5 4.5 4.5L19 7.5" />
                            </svg>
                          </span>
                        </div>
                        <div className="hk-card-t">{s.name}</div>
                        <div className="hk-card-s">{s.does}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="hk-steps">
              {STEPS.map((s, i) => (
                <span
                  key={s.name}
                  data-label={SHORT[i]}
                  className={step >= 0 && i <= step ? "on" : undefined}
                />
              ))}
            </div>
            <p className="hk-cap">Eén aanvraag, van je website tot een afspraak.</p>
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}
