/**
 * Lijnpictogrammen voor de extra's op /prijzen (24 × 24, lijn in currentColor).
 * Eén symbool per extra, in dezelfde lijnstijl als de rest van de site.
 */
export type ExtraIconName =
  "tekst" | "pagina" | "huisstijl" | "taal" | "boeking" | "koppeling" | "chatbot" | "nieuwsbrief";

const PATHS: Record<ExtraIconName, React.ReactNode> = {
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
};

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
        {PATHS[name]}
      </svg>
    </span>
  );
}
