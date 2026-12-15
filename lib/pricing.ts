/**
 * Prijzen van de calculator. Ze volgen de bedragen die op /prijzen getoond worden (pakketkaarten, maandkaarten,
 * extra’s en maatwerk), zodat een berekening altijd klopt met wat de bezoeker ziet. Alle bedragen excl. btw.
 */
export const PACKAGES = [
  { id: "starter", name: "Starter", price: 1150, pages: 5, weeks: 3, weeksMax: 4 },
  { id: "bedrijfssite", name: "Professioneel", price: 2200, pages: 10, weeks: 4, weeksMax: 6 },
  { id: "groei", name: "Groei", price: 3950, pages: 20, weeks: 6, weeksMax: 8 },
] as const;

/** Levertijd van een pakket zoals op de kaarten en in de vergelijking, bv. "5 weken" of "6–8 weken". */
export function deliveryLabel(pkg: { weeks: number; weeksMax: number }) {
  return pkg.weeks === pkg.weeksMax ? `${pkg.weeks} weken` : `${pkg.weeks}–${pkg.weeksMax} weken`;
}
export const ONDERHOUD = [
  { id: "geen", name: "Geen", price: 0 },
  { id: "basis", name: "Basis", price: 39 },
  { id: "plus", name: "Plus", price: 79 },
  { id: "partner", name: "Partner", price: 159 },
] as const;
export const SEO = [
  { id: "geen", name: "Geen", price: 0 },
  { id: "lokaal", name: "Lokaal", price: 199 },
  { id: "regio", name: "Regio", price: 359 },
] as const;
export const EXTRAS = [
  { id: "copywriting", name: "Copywriting", unit: 70, perPage: true },
  { id: "taal", name: "Extra taal", unit: 280, perLanguage: true },
  { id: "boeking", name: "Boekings- of offertemodule", unit: 480, from: true },
  { id: "logo", name: "Logo & huisstijl", unit: 520, from: true },
  { id: "chatbot", name: "AI-chatbot", unit: 600, from: true },
  { id: "nieuwsbrief", name: "Nieuwsbriefkoppeling", unit: 120 },
] as const;
/** Extra’s die niet in de calculator zitten maar wel op /prijzen staan. */
export const EXTRA_PAGE_PRICE = 120;
export const INTEGRATION_FROM = 750;
export const SERVICES = [
  "Website",
  "Webshop",
  "Lokale SEO",
  "Onderhoud & hosting",
  "Web app",
  "Automatisatie",
] as const;

export const WEBSHOP_PRICE = 1950;
/** Lokale SEO-opstart; gratis als de website ook door W3BVISION gebouwd wordt. */
export const SEO_SETUP_PRICE = 350;
/**
 * Diensten onder software op maat en AI & automatisaties, elk met een eigen vanaf-prijs (eenmalig, excl. btw).
 * Namen, uitleg en levertijd staan in components/pricing/custom/Services.data.ts. De koppeling en de chatbot
 * kosten hetzelfde als de extra’s bij een website.
 */
const extraUnit = (id: (typeof EXTRAS)[number]["id"]) => EXTRAS.find((e) => e.id === id)!.unit;
export const SOFTWARE_DIENSTEN = {
  dashboard: 2400,
  portaal: 4800,
  planning: 4800,
  klantenbeheer: 5500,
  bestellingen: 6500,
  koppeling: INTEGRATION_FROM,
} as const;
export const AI_DIENSTEN = {
  chatbot: extraUnit("chatbot"),
  koppelen: INTEGRATION_FROM,
  leads: 790,
  rapportage: 890,
  offertes: 1200,
} as const;
export type SoftwareDienst = keyof typeof SOFTWARE_DIENSTEN;
export type AiDienst = keyof typeof AI_DIENSTEN;
/** Draaien en opvolgen van een automatisatie (hosting, monitoring en bijsturen), per maand en per automatisatie. */
export const AI_OPVOLGING_FROM = 29;
/** Laagste vanaf-prijs per soort maatwerk: software zonder de losse koppeling, AI over alle diensten. */
export const MAATWERK_FROM = {
  "Web app": Math.min(
    ...Object.entries(SOFTWARE_DIENSTEN)
      .filter(([id]) => id !== "koppeling")
      .map(([, price]) => price),
  ),
  Automatisatie: Math.min(...Object.values(AI_DIENSTEN)),
} as const;
/** Instap met een vaste prijs: analyse en klikbaar prototype (web app) of procesanalyse (AI). */
export const MAATWERK_START = {
  "Web app": { from: 1000, to: 1550, weeks: 2 },
  Automatisatie: { from: 520, to: 520, weeks: 1 },
} as const;
/** Typische bouwprijs van een web app na de analyse. */
export const WEB_APP_RANGE = { from: 4800, to: 14400 } as const;
/**
 * Hosting & onderhoud voor software op maat, per app en per maand. Eigen namen, zodat ze niet verward worden met
 * het websiteonderhoud (Basis, Plus, Partner). Hosting in de EU tot SOFTWARE_DATA_GB, daarboven aan kostprijs.
 * "geen": de klant host zelf. De ids blijven basis/plus/partner voor bestaande links.
 */
export const SOFTWARE_ONDERHOUD = [
  { id: "geen", name: "Zelf hosten", price: 0 },
  { id: "basis", name: "Essentieel", price: 119 },
  { id: "plus", name: "Actief", price: 239 },
  { id: "partner", name: "Kritisch", price: 439 },
] as const;
export const SOFTWARE_DATA_GB = 25;
export type SoftwareHostingId = (typeof SOFTWARE_ONDERHOUD)[number]["id"];
export const QUANTITY_LIMITS = { pages: 50, languages: 5 } as const;

export type Service = (typeof SERVICES)[number];
export type PackageId = (typeof PACKAGES)[number]["id"];

/**
 * Extra’s die een pakket al bevat (zie de vergelijking op /prijzen): Groei heeft teksten door ons, NL/FR/EN en
 * een boekings- of offertemodule. Die worden niet nog eens aangerekend; "Extra taal" is bij Groei een vierde taal.
 */
export const INCLUDED_EXTRAS: Record<PackageId, readonly string[]> = {
  starter: [],
  bedrijfssite: [],
  groei: ["copywriting", "boeking"],
};
export type SeoId = (typeof SEO)[number]["id"];
type Extra = (typeof EXTRAS)[number];

export const findPackage = (id: string) => PACKAGES.find((p) => p.id === id) ?? PACKAGES[1];
export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export type QuoteInput = {
  services: string[];
  pkg: string;
  extras: string[];
  onderhoud: string;
  seo: string;
  /** Aantal pagina’s voor copywriting; zonder waarde het aantal pagina’s van het pakket. */
  pages?: number;
  /** Aantal extra talen; zonder waarde 1. */
  languages?: number;
};

export type QuoteLine = {
  kind: "pakket" | "extra" | "maatwerk" | "opstart" | "maandelijks";
  label: string;
  price: number;
  /** Prijs is € 0 omdat de website door W3BVISION gebouwd wordt. */
  bundled?: boolean;
};

/** Hoeveel keer een extra verrekend wordt: aantal pagina’s, aantal talen of 1. */
function extraQuantity(extra: Extra, q: QuoteInput) {
  if ("perPage" in extra) return q.pages ?? findPackage(q.pkg).pages;
  if ("perLanguage" in extra) return q.languages ?? 1;
  return 1;
}

const countLabel = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const total = (lines: QuoteLine[]) => lines.reduce((sum, line) => sum + line.price, 0);

/** Enige plek met rekenlogica: eenmalig (met bandbreedte), per maand en levertijd. */
export function calcQuote(q: QuoteInput) {
  const pkg = findPackage(q.pkg);
  const has = (service: Service) => q.services.includes(service);
  const hasSite = has("Website");
  const hasMaatwerk = has("Web app") || has("Automatisatie");
  const chosen = EXTRAS.filter(
    (e) =>
      q.extras.includes(e.id) && !INCLUDED_EXTRAS[pkg.id].includes(e.id) && extraQuantity(e, q) > 0,
  );
  const seoPlan = has("Lokale SEO") ? SEO.find((s) => s.id === q.seo) : undefined;
  const maintenance = has("Onderhoud & hosting")
    ? ONDERHOUD.find((o) => o.id === q.onderhoud)
    : undefined;

  const lines: QuoteLine[] = [];
  if (hasSite) lines.push({ kind: "pakket", label: pkg.name, price: pkg.price });
  if (has("Webshop")) lines.push({ kind: "extra", label: "Webshop", price: WEBSHOP_PRICE });
  for (const e of chosen) {
    const count = extraQuantity(e, q);
    const label =
      "perPage" in e
        ? `${e.name} · ${countLabel(count, "pagina", "pagina’s")}`
        : "perLanguage" in e
          ? `${e.name} · ${countLabel(count, "taal", "talen")}`
          : e.name;
    lines.push({ kind: "extra", label, price: e.unit * count });
  }
  for (const service of ["Web app", "Automatisatie"] as const)
    if (has(service))
      lines.push({ kind: "maatwerk", label: service, price: MAATWERK_FROM[service] });
  if (seoPlan && seoPlan.price > 0)
    lines.push({
      kind: "opstart",
      label: "Lokale SEO-opstart",
      price: hasSite ? 0 : SEO_SETUP_PRICE,
      bundled: hasSite,
    });

  const monthlyLines: QuoteLine[] = [];
  if (maintenance && maintenance.price > 0)
    monthlyLines.push({
      kind: "maandelijks",
      label: `Website-onderhoud ${maintenance.name}`,
      price: maintenance.price,
    });
  if (seoPlan && seoPlan.price > 0)
    monthlyLines.push({
      kind: "maandelijks",
      label: `Lokale SEO ${seoPlan.name}`,
      price: seoPlan.price,
    });

  const once = total(lines.filter((line) => line.kind !== "maatwerk"));
  // Bovengrens = +10%, afgerond op € 10; zonder website zijn alle bedragen vast (bv. de SEO-opstart).
  const high = hasSite ? Math.ceil((once * 11) / 100) * 10 : once;
  const extraWeek = chosen.some((e) => e.id === "taal" || e.id === "boeking") ? 1 : 0;
  const weeks = hasSite ? pkg.weeks + extraWeek : 0;
  const weeksMax = pkg.weeksMax + extraWeek;
  const delivery = hasSite ? deliveryLabel({ weeks, weeksMax }) : "";

  return {
    once,
    high,
    from: total(lines),
    monthly: total(monthlyLines),
    weeks,
    delivery,
    lines,
    monthlyLines,
    hasSite,
    hasMaatwerk,
    pkg,
  };
}

export type Quote = ReturnType<typeof calcQuote>;

/** Keuzes als URL-parameters, bv. voor /contact?tab=offerte&pakket=groei&... */
export function quoteToSearchParams(q: QuoteInput) {
  const params = new URLSearchParams({
    diensten: q.services.join(","),
    pakket: q.pkg,
    extras: q.extras.join(","),
    onderhoud: q.onderhoud,
    seo: q.seo,
  });
  if (q.pages !== undefined) params.set("paginas", String(q.pages));
  if (q.languages !== undefined) params.set("talen", String(q.languages));
  return params;
}

/** Leest geldige keuzes uit URL-parameters over `base` heen; onbekende of ongeldige waarden worden genegeerd. */
export function applyQuoteParams(
  base: QuoteInput,
  params: { get(name: string): string | null },
): QuoteInput {
  const next: QuoteInput = { ...base };
  const list = (name: string) => params.get(name)?.split(",");
  const count = (name: string, max: number) => {
    const raw = params.get(name);
    const n = raw === null || raw.trim() === "" ? NaN : Number(raw);
    return Number.isInteger(n) && n >= 0 && n <= max ? n : undefined;
  };
  const services = list("diensten");
  if (services) next.services = SERVICES.filter((s) => services.includes(s));
  const extras = list("extras");
  if (extras) next.extras = EXTRAS.filter((e) => extras.includes(e.id)).map((e) => e.id);
  next.pkg = PACKAGES.find((p) => p.id === params.get("pakket"))?.id ?? next.pkg;
  next.onderhoud = ONDERHOUD.find((o) => o.id === params.get("onderhoud"))?.id ?? next.onderhoud;
  next.seo = SEO.find((s) => s.id === params.get("seo"))?.id ?? next.seo;
  next.pages = count("paginas", QUANTITY_LIMITS.pages) ?? next.pages;
  next.languages = count("talen", QUANTITY_LIMITS.languages) ?? next.languages;
  return next;
}
