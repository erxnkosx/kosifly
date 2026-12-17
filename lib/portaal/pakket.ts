/**
 * Pakket van een klant als keuze uit vaste lijsten (zelfde namen en prijzen als /prijzen, uit lib/pricing.ts):
 * een pakket, onderhoud, aangevinkte extra diensten en eventueel een eigen aanvulling.
 * Gedeeld door het beheerformulier en de API: de server rekent de tekst die de klant ziet zelf uit.
 *
 * Opties met `oud` staan niet meer op /prijzen: de pakketten, het onderhoud en de extra's van vóór de huidige
 * prijslijst, en lokale SEO per maand. Hun ids staan bij klanten in de database. Ze blijven geldig, zodat klanten
 * die ze hebben ze blijven zien, maar je kiest ze niet meer voor iemand nieuw. Geef een oud id nooit een andere
 * betekenis.
 */
import {
  AI_ONDERHOUD,
  ALL_PACKAGES,
  EXTRAS,
  ONDERHOUD,
  SERVICES,
  SOFTWARE_ONDERHOUD,
  priceLabel,
  type Extra,
  type Monthly,
  type ServiceId,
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
  /** Bestaat niet meer op /prijzen; enkel zichtbaar bij klanten die ze al hebben. */
  oud?: boolean;
}

const dienst = (id: ServiceId) => SERVICES.find((s) => s.id === id)?.name;

/** Pakketten van vóór de huidige prijslijst. */
const OUDE_PAKKETTEN: Optie[] = [
  { id: "starter", naam: "Website Starter", groep: dienst("website"), oud: true },
  { id: "bedrijfssite", naam: "Website Professioneel", groep: dienst("website"), oud: true },
  { id: "groei", naam: "Website Groei", groep: dienst("website"), oud: true },
  { id: "webshop", naam: "Webshop", groep: dienst("webshop"), oud: true },
  { id: "webapp", naam: "Web app op maat", groep: dienst("software"), oud: true },
  { id: "automatisatie", naam: "Automatisatie op maat", groep: dienst("automatisatie"), oud: true },
];
const oudPakket = new Set(OUDE_PAKKETTEN.map((o) => o.id));

export const BASIS_OPTIES: Optie[] = [
  ...ALL_PACKAGES.map((p) => ({
    // "webapp" betekende al "Web app op maat": Business Web Application krijgt hier "software-webapp".
    id: oudPakket.has(p.id) ? `${p.service}-${p.id}` : p.id,
    naam: p.name,
    prijs: priceLabel(p),
    groep: dienst(p.service),
  })),
  ...OUDE_PAKKETTEN,
];

const perMaand = (o: Monthly) => `${priceLabel(o)}/maand`;

export const ONDERHOUD_OPTIES: Optie[] = [
  ...ONDERHOUD.filter((o) => o.price > 0).map((o) => ({
    id: `web-${o.id}`,
    naam: `Onderhoud ${o.name}`,
    prijs: perMaand(o),
    groep: "Website-onderhoud",
  })),
  // Websiteonderhoud van vóór de huidige prijslijst.
  { id: "web-basis", naam: "Onderhoud Basis", groep: "Website-onderhoud", oud: true },
  { id: "web-plus", naam: "Onderhoud Plus", groep: "Website-onderhoud", oud: true },
  { id: "web-partner", naam: "Onderhoud Partner", groep: "Website-onderhoud", oud: true },
  // De ids in AI_ONDERHOUD beginnen al met "ai-".
  ...AI_ONDERHOUD.filter((o) => o.price > 0).map((o) => ({
    id: o.id,
    naam: o.name,
    prijs: perMaand(o),
    groep: "AI-onderhoud",
  })),
  ...SOFTWARE_ONDERHOUD.filter((o) => o.price > 0).map((o) => ({
    id: `sw-${o.id}`,
    naam: `Software-onderhoud ${o.name}`,
    prijs: perMaand(o),
    groep: "Software-onderhoud en hosting",
  })),
];

/** Lokale SEO per maand bestaat niet meer: SEO zit in de websites en in de extra's SEO setup en uitgebreide SEO. */
export const SEO_OPTIES: Optie[] = [
  { id: "lokaal", naam: "Lokale SEO Lokaal", oud: true },
  { id: "regio", naam: "Lokale SEO Regio", oud: true },
];

/**
 * Extra diensten uit de prijslijst. Extra development (per uur) en spoedoplevering (een toeslag) horen bij een
 * project, niet bij wat een klant heeft: die staan hier niet. "copywriting" en "koppeling" bestonden al en
 * betekenen nog hetzelfde.
 */
const NIET_IN_PORTAAL = new Set(["development", "spoed"]);
export const EXTRA_OPTIES: Optie[] = [
  ...(EXTRAS as readonly Extra[])
    .filter((e) => !NIET_IN_PORTAAL.has(e.id))
    .map((e) => ({ id: e.id, naam: e.name })),
  // Extra's van vóór de huidige prijslijst.
  { id: "taal", naam: "Extra taal", oud: true },
  { id: "boeking", naam: "Boekings- of offertemodule", oud: true },
  { id: "logo", naam: "Logo & huisstijl", oud: true },
  { id: "chatbot", naam: "AI-chatbot", oud: true },
  { id: "nieuwsbrief", naam: "Nieuwsbriefkoppeling", oud: true },
];

export const LEGE_KEUZE: PakketKeuze = { basis: "", onderhoud: "", seo: "", extras: [], eigen: "" };

const naamVan = (lijst: Optie[], id: string) => lijst.find((o) => o.id === id)?.naam ?? null;
const geldig = (lijst: Optie[], id: unknown) =>
  typeof id === "string" && lijst.some((o) => o.id === id) ? id : "";

/** Extra's die al in het gekozen pakket zitten. Geen enkel pakket bevat nog extra's: altijd leeg. */
export function inbegrepen(_basis: string): readonly string[] {
  return [];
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

/** De korte tekst die de klant ziet, bv. "Business Website · Onderhoud Maintenance". */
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
  const tekst = [
    typeof pakket === "string" ? pakket : "",
    extras.length ? `extra's: ${extras.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("; ");
  return tekst || null;
}
