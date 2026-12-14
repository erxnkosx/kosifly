/**
 * Pakket van een klant als keuze uit vaste lijsten (zelfde namen en prijzen als /prijzen, uit lib/pricing.ts):
 * een basispakket, onderhoud, lokale SEO, aangevinkte extra's en eventueel een eigen aanvulling.
 * Gedeeld door het beheerformulier en de API: de server rekent de tekst die de klant ziet zelf uit.
 */
import {
  EXTRAS,
  INCLUDED_EXTRAS,
  MAATWERK_FROM,
  ONDERHOUD,
  PACKAGES,
  SEO,
  SOFTWARE_ONDERHOUD,
  WEBSHOP_PRICE,
  fmt,
  type PackageId,
} from "../pricing";

export interface PakketKeuze {
  basis: string;
  onderhoud: string;
  seo: string;
  extras: string[];
  eigen: string;
}

export interface Optie {
  id: string;
  naam: string;
  prijs?: string;
  groep?: string;
}

export const BASIS_OPTIES: Optie[] = [
  ...PACKAGES.map((p) => ({ id: p.id, naam: `Website ${p.name}`, prijs: `€ ${fmt(p.price)}` })),
  { id: "webshop", naam: "Webshop", prijs: `€ ${fmt(WEBSHOP_PRICE)}` },
  { id: "webapp", naam: "Web app op maat", prijs: `vanaf € ${fmt(MAATWERK_FROM["Web app"])}` },
  {
    id: "automatisatie",
    naam: "Automatisatie op maat",
    prijs: `vanaf € ${fmt(MAATWERK_FROM.Automatisatie)}`,
  },
];

export const ONDERHOUD_OPTIES: Optie[] = [
  ...ONDERHOUD.filter((o) => o.price > 0).map((o) => ({
    id: `web-${o.id}`,
    naam: `Onderhoud ${o.name}`,
    prijs: `€ ${o.price}/maand`,
    groep: "Website-onderhoud",
  })),
  ...SOFTWARE_ONDERHOUD.filter((o) => o.price > 0).map((o) => ({
    id: `sw-${o.id}`,
    naam: `Software-onderhoud ${o.name}`,
    prijs: `€ ${o.price}/maand`,
    groep: "Software-onderhoud en hosting",
  })),
];

export const SEO_OPTIES: Optie[] = SEO.filter((s) => s.price > 0).map((s) => ({
  id: s.id,
  naam: `Lokale SEO ${s.name}`,
  prijs: `€ ${s.price}/maand`,
}));

export const EXTRA_OPTIES: Optie[] = [
  ...EXTRAS.map((e) => ({ id: e.id, naam: e.name })),
  { id: "koppeling", naam: "Koppeling met een ander systeem" },
];

export const LEGE_KEUZE: PakketKeuze = { basis: "", onderhoud: "", seo: "", extras: [], eigen: "" };

const naamVan = (lijst: Optie[], id: string) => lijst.find((o) => o.id === id)?.naam ?? null;
const geldig = (lijst: Optie[], id: unknown) =>
  typeof id === "string" && lijst.some((o) => o.id === id) ? id : "";

/** Extra's die al in het gekozen pakket zitten (Groei: teksten en een boekingsmodule). */
export function inbegrepen(basis: string): readonly string[] {
  return INCLUDED_EXTRAS[basis as PackageId] ?? [];
}

/** Houdt enkel gekende keuzes over, zonder dubbels en zonder extra's die al in het pakket zitten. */
export function schoonKeuze(invoer: unknown): PakketKeuze {
  const k = (invoer && typeof invoer === "object" ? invoer : {}) as Record<string, unknown>;
  const basis = geldig(BASIS_OPTIES, k.basis);
  const extras = Array.isArray(k.extras) ? k.extras : [];
  return {
    basis,
    onderhoud: geldig(ONDERHOUD_OPTIES, k.onderhoud),
    seo: geldig(SEO_OPTIES, k.seo),
    extras: EXTRA_OPTIES.map((o) => o.id).filter(
      (id) => extras.includes(id) && !inbegrepen(basis).includes(id),
    ),
    eigen: String(k.eigen ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80),
  };
}

/** De korte tekst die de klant ziet, bv. "Website Professioneel · Onderhoud Plus · Lokale SEO Lokaal". */
export function pakketTekst(k: PakketKeuze): string | null {
  const hoofd = [naamVan(BASIS_OPTIES, k.basis), k.eigen].filter(Boolean).join(" + ");
  const delen = [hoofd, naamVan(ONDERHOUD_OPTIES, k.onderhoud), naamVan(SEO_OPTIES, k.seo)];
  return delen.filter(Boolean).join(" · ") || null;
}

export function extraNamen(k: PakketKeuze | null): string[] {
  return k ? k.extras.map((id) => naamVan(EXTRA_OPTIES, id)).filter((n): n is string => !!n) : [];
}

export function leesKeuze(json: unknown): PakketKeuze | null {
  if (typeof json !== "string" || !json) return null;
  try {
    return schoonKeuze(JSON.parse(json));
  } catch {
    return null;
  }
}

/** Pakket met extra's in één regel, voor de AI-hulp. */
export function pakketVolledig(pakket: unknown, keuzeJson: unknown): string | null {
  const extras = extraNamen(leesKeuze(keuzeJson));
  const tekst = [typeof pakket === "string" ? pakket : "", extras.length ? `extra's: ${extras.join(", ")}` : ""]
    .filter(Boolean)
    .join("; ");
  return tekst || null;
}
