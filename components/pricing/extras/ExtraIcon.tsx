/**
 * Lijnpictogrammen voor de bouwstenen op /prijzen (24 × 24, lijn in currentColor).
 * Eén symbool per extra, in dezelfde lijnstijl als de rest van de site.
 */
export type ExtraIconName =
  | "tekst"
  | "pagina"
  | "huisstijl"
  | "taal"
  | "boeking"
  | "koppeling"
  | "spoed"
  | "uurwerk"
  | "feedback"
  | "seo"
  | "seo-plus"
  | "workflow"
  | "chatbot"
  | "nieuwsbrief"
  | "regio"
  | "blog"
  | "verhuis"
  | "opvolgmail"
  | "login"
  | "dashboard"
  | "portaal"
  | "klanten"
  | "bestelling"
  | "lead"
  | "offerte";

const PATHS: Record<Exclude<ExtraIconName, keyof typeof SERVICE_PATHS>, React.ReactNode> = {
  // Pen die een regel schrijft.
  tekst: (
    <>
      <path d="M12 20h8.5" />
      <path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.2 18.8 3.5 19.7l.9-3.7Z" />
    </>
  ),
  // Pagina met een plusteken.
  pagina: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M12 11.5v6M9 14.5h6" />
    </>
  ),
  // Palet met drie verfvlekken.
  huisstijl: (
    <>
      <path d="M12 3a9 9 0 0 0 0 18c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.7-1.7h2.1a4.5 4.5 0 0 0 4.5-4.5C21 6.6 17 3 12 3Z" />
      <circle cx="7.6" cy="11.4" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="7.4" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="7.6" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  // Wereldbol.
  taal: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z" />
    </>
  ),
  // Agenda met een vinkje.
  boeking: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="m9 15.2 2 2 4-4" />
    </>
  ),
  // Stekker.
  koppeling: (
    <>
      <path d="M9 3v5M15 3v5" />
      <path d="M6 8h12v4a6 6 0 0 1-6 6 6 6 0 0 1-6-6Z" />
      <path d="M12 18v3" />
    </>
  ),
  // Tekstballon met twee pijltjes in een kring.
  feedback: (
    <>
      <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-4 3.5V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M14.6 9a2.9 2.9 0 0 0-5.1-.6M9.4 12a2.9 2.9 0 0 0 5.1.6" />
      <path d="M9.3 6.9v1.6h1.6M14.7 14.1v-1.6h-1.6" />
    </>
  ),
  // Vergrootglas.
  seo: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5.5 5.5" />
    </>
  ),
  // Vergrootglas met een stijgende lijn.
  "seo-plus": (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.3 15.3 5.2 5.2" />
      <path d="m7.4 12.6 2.2-2.2 1.6 1.6 2.6-2.8" />
    </>
  ),
  // Drie blokjes verbonden met lijnen.
  workflow: (
    <>
      <rect x="3" y="4" width="6" height="5" rx="1.2" />
      <rect x="15" y="4" width="6" height="5" rx="1.2" />
      <rect x="9" y="15" width="6" height="5" rx="1.2" />
      <path d="M9 6.5h6M6 9v3.5h6V15M18 9v3.5h-6" />
    </>
  ),
  // Bliksem.
  spoed: (
    <>
      <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12Z" />
    </>
  ),
  // Codehaken met een schuine streep.
  uurwerk: (
    <>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
      <path d="m13.5 5-3 14" />
    </>
  ),
  // Tekstballon met een ster.
  chatbot: (
    <>
      <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-4l-3 3.5L9 17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="m12 7 .9 2.6 2.6.9-2.6.9L12 14l-.9-2.6-2.6-.9 2.6-.9Z" />
    </>
  ),
  // Envelop.
  nieuwsbrief: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.6 6.6 8.4 6 8.4-6" />
    </>
  ),
  // Speld op de kaart.
  regio: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  // Krant met een titel en regels.
  blog: (
    <>
      <rect x="3.5" y="4" width="17" height="16" rx="2" />
      <path d="M7.5 8.5h9" />
      <path d="M7.5 12h4M7.5 15.5h4" />
      <rect x="13.5" y="11.5" width="3" height="4.5" rx=".6" />
    </>
  ),
  // Doos met een pijl naar rechts.
  verhuis: (
    <>
      <path d="M3.5 8.5 9 5.5l5.5 3v7L9 18.5l-5.5-3Z" />
      <path d="M3.5 8.5 9 11.5l5.5-3M9 11.5v7" />
      <path d="M16.5 12h5M19 9.5l2.5 2.5-2.5 2.5" />
    </>
  ),
  // Envelop met een klokje.
  opvolgmail: (
    <>
      <path d="M13 18.5H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4" />
      <path d="m3.6 6.6 8.4 6 8.4-6" />
      <circle cx="18" cy="17" r="3.5" />
      <path d="M18 15.4V17l1.1.8" />
    </>
  ),
  // Slot.
  login: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <path d="M12 14.5v2.5" />
    </>
  ),
};

// Ook gebruikt voor de diensten onder software en AI.
const SERVICE_PATHS = {
  // Scherm met staafjes.
  dashboard: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
      <path d="M8 13v-2M12 13V8M16 13v-4" />
    </>
  ),
  // Venster met een persoon.
  portaal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 8.5h18" />
      <circle cx="12" cy="12.6" r="1.9" />
      <path d="M8.6 17.6c.6-1.6 1.9-2.4 3.4-2.4s2.8.8 3.4 2.4" />
    </>
  ),
  // Twee personen.
  klanten: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19c.7-3 2.8-4.6 5.5-4.6s4.8 1.6 5.5 4.6" />
      <path d="M15.5 5.7a3 3 0 0 1 0 5.6M17.5 14.6c1.6.6 2.6 2 3 4.4" />
    </>
  ),
  // Winkelmandje.
  bestelling: (
    <>
      <path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.1" />
      <circle cx="9.5" cy="19.5" r="1.2" />
      <circle cx="17" cy="19.5" r="1.2" />
    </>
  ),
  // Inbox met een pijl erin.
  lead: (
    <>
      <path d="M3.5 13.5 6 5.5h12l2.5 8V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" />
      <path d="M3.5 13.5h4.6l1.4 2.5h5l1.4-2.5h4.6" />
      <path d="M12 3v7.5M9.3 8l2.7 2.7L14.7 8" />
    </>
  ),
  // Document met regels en een vinkje.
  offerte: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M8.5 12h4M8.5 15.5h2.5" />
      <path d="m13 16.5 1.6 1.6 3-3" />
    </>
  ),
} satisfies Partial<Record<ExtraIconName, React.ReactNode>>;

export function ExtraIcon({ name }: { name: ExtraIconName }) {
  return (
    <span className="prijs-extras-icon" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {name in SERVICE_PATHS
          ? SERVICE_PATHS[name as keyof typeof SERVICE_PATHS]
          : PATHS[name as keyof typeof PATHS]}
      </svg>
    </span>
  );
}
