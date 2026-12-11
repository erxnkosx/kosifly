/**
 * Beeld rechts in de homepage-hero: de site van Taxi Bornem op laptop en gsm, met één melding die toont
 * wat "minder handwerk" betekent (een ritaanvraag via de website in plaats van een telefoontje).
 * De beelden zijn de Canva-mockups uit public/images/projects; de laptop is het grootste beeld boven de vouw.
 */
export function HeroShowcase() {
  return (
    <figure
      className="hero-showcase"
      aria-label="De website van Taxi Bornem op laptop en gsm. Een nieuwe ritaanvraag komt binnen via de website."
    >
      <img
        className="hero-showcase-laptop"
        src="/images/projects/taxi-desktop-1300.webp"
        srcSet="/images/projects/taxi-desktop-1300.webp 1300w, /images/projects/taxi-desktop.webp 2509w"
        sizes="(min-width: 1100px) 46vw, 92vw"
        width={1300}
        height={804}
        alt=""
        fetchPriority="high"
        decoding="async"
      />
      <img
        className="hero-showcase-phone"
        src="/images/projects/taxi-mobiel.webp"
        width={712}
        height={1452}
        alt=""
        decoding="async"
      />
      <div className="hero-showcase-note" aria-hidden="true">
        <i>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12.5 10 17.5 19 7" />
          </svg>
        </i>
        <span>
          <strong>Nieuwe ritaanvraag</strong>
          <small>Via de website, zonder telefoontje</small>
        </span>
        <em>nu</em>
      </div>
    </figure>
  );
}
