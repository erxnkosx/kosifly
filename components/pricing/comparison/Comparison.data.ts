import { WEBSITES } from "@/lib/pricing";

type Three<T> = readonly [T, T, T];
const each = <T>(get: (pkg: (typeof WEBSITES)[number]) => T) =>
  WEBSITES.map(get) as unknown as Three<T>;

/**
 * Waarde van één cel, in de volgorde van de pakketten:
 * tekst, `true` (inbegrepen), `null` (niet inbegrepen) of een vinkje met toelichting.
 */
export type Cell = string | true | null | { check: string };

type ComparisonRow = {
  label: string;
  cells: Three<Cell>;
};

/** Websitepakketten naast elkaar. Een hoger pakket bevat ook alles van het pakket eronder. */
export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  { label: "Pagina’s", cells: ["One-page, tot 5 secties", "tot 7", "tot 12"] },
  { label: "Design", cells: ["Custom responsive", "Volledig custom", "Premium custom"] },
  { label: "Custom code development", cells: [null, true, true] },
  { label: "Contactformulier", cells: [true, true, true] },
  { label: "Offerteformulieren", cells: [null, true, { check: "geavanceerd" }] },
  { label: "CMS-integratie", cells: [null, "indien nodig", true] },
  { label: "SEO", cells: ["Basis", "SEO-optimalisatie", "Geavanceerde SEO-structuur"] },
  { label: "Google Analytics", cells: [true, true, true] },
  { label: "Conversietracking", cells: [null, true, true] },
  { label: "Performance-optimalisatie", cells: [true, true, true] },
  { label: "Geavanceerde animaties", cells: [null, null, true] },
  { label: "Dynamische content", cells: [null, null, true] },
  { label: "Basis API-integraties", cells: [null, null, true] },
  { label: "Performance- en securitytesting", cells: [null, null, true] },
  { label: "Feedbackrondes", cells: each((p) => String(p.rounds)) },
];
