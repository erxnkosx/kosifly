import { deliveryLabel, PACKAGES } from "@/lib/pricing";

const pages = PACKAGES.map((p) => `tot ${p.pages}`) as unknown as readonly [string, string, string];

/**
 * Waarde van één cel, in de volgorde van de pakketten:
 * tekst, `true` (inbegrepen), `null` (niet inbegrepen) of een vinkje met toelichting.
 */
export type Cell = string | true | null | { check: string };

type ComparisonRow = {
  label: string;
  cells: readonly [Cell, Cell, Cell];
};

export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  { label: "Aantal pagina’s", cells: pages },
  { label: "Design op maat", cells: [true, true, true] },
  { label: "Mobiel eerst", cells: [true, true, true] },
  { label: "SEO-basis", cells: [true, true, true] },
  { label: "Teksten", cells: ["jij levert aan", "we schrijven mee", "door ons"] },
  {
    label: "Formulieren",
    cells: ["contact, met bevestiging", "meerdere, met bevestiging", "+ koppeling CRM"],
  },
  { label: "Google Bedrijfsprofiel", cells: [null, true, true] },
  { label: "Analytics", cells: [null, true, { check: "+ doelen" }] },
  { label: "Meertalig", cells: ["als extra", "als extra", "NL, FR, EN"] },
  { label: "Boekings- of offertemodule", cells: ["als extra", "als extra", true] },
  { label: "Lokale landingspagina’s", cells: [null, null, true] },
  { label: "Feedbackrondes", cells: ["1", "2", "3"] },
  { label: "Training", cells: [null, true, true] },
  { label: "Nazorg", cells: ["30 dagen", "30 dagen", "30 dagen"] },
  {
    label: "Levertijd",
    cells: [deliveryLabel(PACKAGES[0]), deliveryLabel(PACKAGES[1]), deliveryLabel(PACKAGES[2])],
  },
];
