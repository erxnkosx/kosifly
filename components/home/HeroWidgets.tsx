import type { CSSProperties, ReactNode } from "react";

/**
 * Beeld rechts in de homepage-hero: zwevende kaartjes die tonen wat W3BVISION bouwt.
 * - De website van Taxi Bornem in een browservenster.
 * - Een automatisatie die een aanvraag afhandelt (voorbeeld van de dienst, geen klantcijfer).
 * - De echte Google PageSpeed-scores van taxibornem.be (desktop, gemeten op 12/12/2026).
 * - De AI-visualiser die we voor Vteck bouwden (voor/na op een eigen foto).
 */

/** PageSpeed Insights, taxibornem.be, desktop, 12/12/2026. Opnieuw meten voor je dit aanpast. */
const SCORES = [
  { label: "Snelheid", value: 100 },
  { label: "Toegankelijk", value: 96 },
  { label: "Best practices", value: 100 },
  { label: "SEO", value: 100 },
];

const RING = 2 * Math.PI * 19;

const icon = (d: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);

const STEPS = [
  {
    title: "Nieuwe aanvraag",
    text: "Via je site, om 21:14",
    time: "nu",
    icon: icon(<path d="M4 5h16v11H9l-5 4V5Z" />),
  },
  {
    title: "Offerte door AI",
    text: "Klaar om na te kijken",
    time: "+1 min",
    icon: icon(
      <>
        <path d="M7 3.5h7l4 4v13H7z" />
        <path d="M14 3.5V8h4M10 12.5h5M10 16h3" />
      </>,
    ),
  },
  {
    title: "Opvolging gepland",
    text: "Herinnering na 3 dagen",
    time: "+2 min",
    icon: icon(
      <>
        <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </>,
    ),
  },
];

export function HeroWidgets() {
  return (
    <div
      className="hero-widgets"
      role="img"
      aria-label="Wat W3BVISION bouwt: de website van Taxi Bornem met Google PageSpeed-scores van 100, 96, 100 en 100, een automatisatie die een aanvraag omzet in een offerte en een opvolging, en de AI-visualiser van Vteck."
    >
      <figure className="hw hw-browser" style={{ "--d": "0.15s" } as CSSProperties}>
        <div className="hw-chrome" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="hw-url">
            {icon(
              <>
                <rect x="5" y="11" width="14" height="9.5" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </>,
            )}
            taxibornem.be
          </span>
        </div>
        <img
          src="/images/hero/taxi-scherm.webp"
          width={1100}
          height={692}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
      </figure>

      <div className="hw hw-flow" style={{ "--d": "0.45s" } as CSSProperties} aria-hidden="true">
        <div className="hw-head">
          <span>Automatisatie</span>
          <em>24/7</em>
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.title} style={{ "--i": i } as CSSProperties}>
              <i>{s.icon}</i>
              <span>
                <strong>{s.title}</strong>
                <small>{s.text}</small>
              </span>
              <time>{s.time}</time>
            </li>
          ))}
        </ol>
      </div>

      <div className="hw hw-speed" style={{ "--d": "0.65s" } as CSSProperties} aria-hidden="true">
        <div className="hw-head">
          <span>Google PageSpeed</span>
          <small>taxibornem.be · desktop</small>
        </div>
        <ul>
          {SCORES.map((s) => (
            <li key={s.label} style={{ "--v": s.value } as CSSProperties}>
              <span className="hw-ring">
                <svg viewBox="0 0 44 44">
                  <circle cx="22" cy="22" r="19" />
                  <circle
                    cx="22"
                    cy="22"
                    r="19"
                    style={{
                      strokeDasharray: RING,
                      strokeDashoffset: RING * (1 - s.value / 100),
                    }}
                  />
                </svg>
                <b>{s.value}</b>
              </span>
              <small>{s.label}</small>
            </li>
          ))}
        </ul>
      </div>

      <figure className="hw hw-ai" style={{ "--d": "0.85s" } as CSSProperties} aria-hidden="true">
        <div className="hw-ai-photo">
          <img
            src="/images/hero/vteck-voor-na.webp"
            width={640}
            height={501}
            alt=""
            decoding="async"
          />
        </div>
        <figcaption>
          <i>AI</i>
          <span>
            <strong>AI-visualiser</strong>
            <small>Vteck · veranda op je eigen foto</small>
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
