/**
 * Alle prijzen van W3BVISION, exclusief btw (België, 2026). Eén bron voor /prijzen, de prijsberekenaar, de
 * homepage, de dienstpagina’s, het contactformulier, het klantenportaal en de gestructureerde gegevens.
 *
 * Overgenomen uit "W3BVISION — Complete Services & Pricing Structure". De interne calculatietarieven uit die
 * prijslijst staan hier bewust niet: klanten zien vaste projectprijzen.
 */

export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const euro = (n: number) => `€ ${fmt(n)}`;

/* ───────────────────────── Projecten ───────────────────────── */

export type ServiceId = "website" | "webshop" | "automatisatie" | "chatbot" | "software";

type PackageDef = {
  id: string;
  service: ServiceId;
  name: string;
  /** Eenmalig, excl. btw. */
  price: number;
  /** Vanaf-prijs: de omvang bepaalt de definitieve prijs. */
  from?: boolean;
  /** Voor wie, zoals in de prijslijst (niet elk pakket heeft er een). */
  audience?: string;
  /** Wat erin zit, zoals in de prijslijst. Een hoger pakket bevat ook alles van het pakket eronder. */
  features: readonly string[];
  /** Websites: aantal pagina’s (Essential is een one-page). */
  pages?: number;
  /** Websites: feedbackrondes. */
  rounds?: number;
  /** Automatisaties: aantal workflows. */
  workflows?: number;
};

export const WEBSITES = [
  {
    id: "essential",
    service: "website",
    name: "Essential Website",
    price: 1250,
    audience: "Voor starters, zelfstandigen en kleine ondernemingen.",
    pages: 1,
    rounds: 2,
    features: [
      "One-page custom website",
      "Tot 5 inhoudelijke secties",
      "Custom responsive design",
      "Contactformulier",
      "Basis SEO-optimalisatie",
      "Google Analytics-integratie",
      "Performance-optimalisatie",
      "2 feedbackrondes",
    ],
  },
  {
    id: "business",
    service: "website",
    name: "Business Website",
    price: 2490,
    audience: "Voor gevestigde ondernemingen die professioneel online klanten willen aantrekken.",
    pages: 7,
    rounds: 2,
    features: [
      "Tot 7 pagina’s",
      "Volledig custom design",
      "Custom code development",
      "Responsive development",
      "CMS-integratie indien nodig",
      "Contact- en offerteformulieren",
      "SEO-optimalisatie",
      "Analytics en conversietracking",
      "Performance-optimalisatie",
      "2 feedbackrondes",
    ],
  },
  {
    id: "premium",
    service: "website",
    name: "Premium Website",
    price: 3990,
    audience: "Voor bedrijven die een uitgebreide en geavanceerde digitale aanwezigheid willen.",
    pages: 12,
    rounds: 3,
    features: [
      "Tot 12 pagina’s",
      "Premium custom design",
      "Geavanceerde animaties",
      "Dynamische content",
      "CMS-integratie",
      "Geavanceerde formulieren",
      "Basis API-integraties",
      "Geavanceerde SEO-structuur",
      "Performance- en securitytesting",
      "3 feedbackrondes",
    ],
  },
] as const satisfies readonly PackageDef[];

export const WEBSHOPS = [
  {
    id: "shop-starter",
    service: "webshop",
    name: "E-commerce Starter",
    price: 2990,
    features: [
      "Custom webshop",
      "Productcatalogus",
      "Winkelmand en checkout",
      "Betaalintegratie",
      "Responsive design",
      "Basis SEO",
      "Orderbeheer",
    ],
  },
  {
    id: "shop-business",
    service: "webshop",
    name: "E-commerce Business",
    price: 4490,
    features: [
      "Uitgebreide webshop",
      "Geavanceerde productcatalogus",
      "Productfilters en categorieën",
      "Kortingscodes",
      "Verzendintegraties",
      "Betaalintegraties",
      "E-mailautomatiseringen",
      "Analytics",
      "Performance-optimalisatie",
    ],
  },
  {
    id: "shop-custom",
    service: "webshop",
    name: "E-commerce Custom",
    price: 6990,
    from: true,
    features: [
      "Volledig maatwerk",
      "Geavanceerde productlogica",
      "Custom checkout",
      "Externe API-integraties",
      "ERP- of CRM-koppelingen",
      "Geavanceerde automatiseringen",
      "Uitgebreide testing",
    ],
  },
] as const satisfies readonly PackageDef[];

export const AUTOMATIONS = [
  {
    id: "auto-starter",
    service: "automatisatie",
    name: "Automation Starter",
    price: 990,
    workflows: 1,
    features: [
      "1 geautomatiseerde workflow",
      "1 à 2 software-integraties",
      "Basis AI-functionaliteit indien nodig",
      "Testing",
      "Oplevering",
    ],
  },
  {
    id: "auto-business",
    service: "automatisatie",
    name: "Automation Business",
    price: 1990,
    workflows: 3,
    features: [
      "Tot 3 workflows",
      "CRM- en e-mailintegraties",
      "AI-verwerking van informatie",
      "Automatische notificaties",
      "Foutafhandeling",
      "Logging",
      "Documentatie",
    ],
  },
  {
    id: "auto-premium",
    service: "automatisatie",
    name: "Automation Premium",
    price: 3990,
    workflows: 5,
    features: [
      "Tot 5 workflows",
      "Meerdere software-integraties",
      "Geavanceerde bedrijfslogica",
      "AI-integraties",
      "API-koppelingen",
      "Logging en monitoring",
      "Uitgebreide testing",
    ],
  },
] as const satisfies readonly PackageDef[];

/** Voorbeelden van automatisaties, zoals in de prijslijst. */
export const AUTOMATION_EXAMPLES = [
  "Automatische leadverwerking",
  "Offertegeneratie",
  "CRM-automatisering",
  "E-mailverwerking",
  "Documentverwerking",
  "Interne bedrijfsprocessen",
] as const;

export const CHATBOTS = [
  {
    id: "chatbot",
    service: "chatbot",
    name: "Website AI Chatbot",
    price: 1290,
    features: [
      "Custom website chatbot",
      "Integratie op de website",
      "FAQ- en bedrijfskennisbank",
      "AI-antwoorden op klantvragen",
      "Basis personalisatie",
      "Testing en oplevering",
    ],
  },
  {
    id: "assistant",
    service: "chatbot",
    name: "AI Business Assistant",
    price: 2490,
    features: [
      "Geavanceerde AI-assistent",
      "Uitgebreide kennisbank",
      "Meerdere databronnen",
      "Software-integraties",
      "Custom instructies",
      "Geavanceerde antwoordverwerking",
      "Testing en documentatie",
    ],
  },
  {
    id: "agent",
    service: "chatbot",
    name: "Custom AI Agent",
    price: 4990,
    from: true,
    features: [
      "Volledig custom AI-agent",
      "Geavanceerde bedrijfslogica",
      "Tool- en API-integraties",
      "Database-integraties",
      "Mogelijkheid om gecontroleerde acties uit te voeren",
      "Logging en foutafhandeling",
      "Uitgebreide testing",
    ],
  },
] as const satisfies readonly PackageDef[];

export const SOFTWARE = [
  {
    id: "dashboard",
    service: "software",
    name: "Custom Dashboard",
    price: 2990,
    from: true,
    features: [
      "Custom dashboard",
      "Datavisualisatie",
      "Gebruikersauthenticatie",
      "Database-integratie",
      "Responsive interface",
    ],
  },
  {
    id: "portaal",
    service: "software",
    name: "Customer Portal",
    price: 4990,
    from: true,
    features: [
      "Klantenportaal",
      "Gebruikersaccounts",
      "Login en authenticatie",
      "Persoonlijke dashboards",
      "Database-integratie",
      "Custom functionaliteiten",
    ],
  },
  {
    id: "webapp",
    service: "software",
    name: "Business Web Application",
    price: 6990,
    from: true,
    features: [
      "Volledig custom webapplicatie",
      "Frontend en backend",
      "Databasearchitectuur",
      "Gebruikersbeheer",
      "API-integraties",
      "Custom bedrijfslogica",
    ],
  },
  {
    id: "saas",
    service: "software",
    name: "SaaS MVP",
    price: 8990,
    from: true,
    features: [
      "Custom SaaS-platform",
      "Gebruikersauthenticatie",
      "Database",
      "Dashboard",
      "Basis abonnementsstructuur",
      "Betalingsintegratie",
      "Adminomgeving",
    ],
  },
  {
    id: "platform",
    service: "software",
    name: "Complex Software Platform",
    price: 15000,
    from: true,
    features: [
      "Geavanceerde softwarearchitectuur",
      "Meerdere gebruikersrollen",
      "Complexe backend",
      "Meerdere API-integraties",
      "Geavanceerde bedrijfslogica",
      "Schaalbare infrastructuur",
    ],
  },
] as const satisfies readonly PackageDef[];

export type Package = PackageDef;

export const SERVICES = [
  { id: "website", name: "Websites", packages: WEBSITES },
  { id: "webshop", name: "Webshops", packages: WEBSHOPS },
  { id: "automatisatie", name: "AI-automatisatie", packages: AUTOMATIONS },
  { id: "chatbot", name: "AI-chatbots & agents", packages: CHATBOTS },
  { id: "software", name: "Software op maat", packages: SOFTWARE },
] as const satisfies readonly {
  id: ServiceId;
  name: string;
  packages: readonly PackageDef[];
}[];

export const ALL_PACKAGES: readonly Package[] = SERVICES.flatMap(
  (s): readonly Package[] => s.packages,
);
export type PackageId = (typeof SERVICES)[number]["packages"][number]["id"];

/** Websitepakketten van vóór deze prijslijst, voor oude links (?pakket=groei). */
const OLD_PACKAGE_IDS: Record<string, PackageId> = {
  starter: "essential",
  bedrijfssite: "business",
  groei: "premium",
};

export const findPackage = (id: string | null | undefined): Package | undefined =>
  id ? ALL_PACKAGES.find((p) => p.id === (OLD_PACKAGE_IDS[id] ?? id)) : undefined;

export const packagesOf = (service: ServiceId): readonly Package[] =>
  SERVICES.find((s) => s.id === service)!.packages;

/** Laagste prijs van een dienst, bv. "Websites vanaf € 1.250". */
export const lowestPrice = (service: ServiceId) =>
  Math.min(...packagesOf(service).map((p) => p.price));

/** Bedrag zoals op de kaarten: "€ 2.490" of "vanaf € 6.990". */
export const priceLabel = (p: { price: number; from?: boolean }) =>
  `${p.from ? "vanaf " : ""}${euro(p.price)}`;

/* ───────────────────────── Maandelijks ───────────────────────── */

type MonthlyDef = {
  id: string;
  name: string;
  /** Per maand, excl. btw; 0 = de klant regelt het zelf. */
  price: number;
  from?: boolean;
};

/** Website hosting & onderhoud. "geen": de klant regelt het zelf. */
export const ONDERHOUD = [
  { id: "geen", name: "Geen", price: 0 },
  { id: "care", name: "Care", price: 49 },
  { id: "maintenance", name: "Maintenance", price: 99 },
  { id: "growth", name: "Growth", price: 199 },
] as const satisfies readonly MonthlyDef[];

/** Beheer & onderhoud van AI-systemen (automatisaties, chatbots en agents). */
export const AI_ONDERHOUD = [
  { id: "geen", name: "Geen", price: 0 },
  { id: "ai-monitor", name: "AI Monitor", price: 99 },
  { id: "ai-care", name: "AI Care", price: 199 },
  { id: "ai-managed", name: "AI Managed", price: 399, from: true },
] as const satisfies readonly MonthlyDef[];

/**
 * Hosting & onderhoud voor software op maat, per app en per maand. Hosting in de EU tot SOFTWARE_DATA_GB,
 * daarboven aan kostprijs. "geen": de klant host zelf. De ids blijven basis/plus/partner voor bestaande links.
 */
export const SOFTWARE_ONDERHOUD = [
  { id: "geen", name: "Zelf hosten", price: 0 },
  { id: "basis", name: "Essentieel", price: 99 },
  { id: "plus", name: "Actief", price: 179 },
  { id: "partner", name: "Kritisch", price: 299 },
] as const satisfies readonly MonthlyDef[];
export const SOFTWARE_DATA_GB = 25;

export type OnderhoudId = (typeof ONDERHOUD)[number]["id"];
export type Monthly = MonthlyDef;

/** Wat elk maandpakket bevat, zoals in de prijslijst (software-onderhoud: zie MonthlyPlans.data.ts). */
export const MONTHLY_FEATURES: Record<string, readonly string[]> = {
  care: [
    "Hostingbeheer",
    "SSL-certificaatbeheer",
    "Back-ups",
    "Uptime monitoring",
    "Technische basiscontrole",
  ],
  maintenance: [
    "Alles uit Care",
    "Updates en onderhoud",
    "Beveiligingscontroles",
    "1 uur kleine aanpassingen per maand",
    "Technische ondersteuning",
  ],
  growth: [
    "Alles uit Maintenance",
    "3 uur aanpassingen per maand",
    "Prioritaire ondersteuning",
    "Performance monitoring",
    "Maandelijkse rapportage",
  ],
  "ai-monitor": [
    "Monitoring van AI-systemen",
    "Basis technische controle",
    "Foutmeldingen opvolgen",
    "Basis ondersteuning",
  ],
  "ai-care": [
    "Alles uit AI Monitor",
    "Technisch onderhoud",
    "Controle van AI-workflows",
    "Kleine optimalisaties",
    "Ondersteuning",
  ],
  "ai-managed": [
    "Alles uit AI Care",
    "Uitgebreidere monitoring",
    "Workflowoptimalisatie",
    "Prioritaire ondersteuning",
    "Periodieke evaluatie",
    "Beheer van meerdere AI-integraties",
  ],
};

/** Websiteonderhoud van vóór deze prijslijst, voor oude links (?onderhoud=plus). */
const OLD_ONDERHOUD_IDS: Record<string, OnderhoudId> = {
  basis: "care",
  plus: "maintenance",
  partner: "growth",
};

/** De maandpakketten die bij een dienst horen. */
export function monthlyPlansFor(service: ServiceId): readonly Monthly[] {
  if (service === "automatisatie" || service === "chatbot") return AI_ONDERHOUD;
  if (service === "software") return SOFTWARE_ONDERHOUD;
  return ONDERHOUD;
}

/** Maandpakket van een dienst op id; voor websites ook de oude ids (basis, plus, partner). */
export function findMonthly(
  service: ServiceId,
  id: string | null | undefined,
): Monthly | undefined {
  if (!id) return undefined;
  const plans = monthlyPlansFor(service);
  const key = plans === ONDERHOUD ? (OLD_ONDERHOUD_IDS[id] ?? id) : id;
  return plans.find((p) => p.id === key);
}

/** Abonnementen: eerste looptijd in maanden, tenzij anders overeengekomen. */
export const SUBSCRIPTION_MONTHS = 3;

/* ───────────────────────── Extra diensten ───────────────────────── */

type ExtraDef = {
  id: string;
  name: string;
  /** Per eenheid, eenmalig. Spoedoplevering heeft een percentage in de plaats. */
  price: number;
  from?: boolean;
  /** Eenheid voor een aantal, bv. "pagina" (meervoud in `plural`). Zonder eenheid kies je het één keer. */
  per?: string;
  plural?: string;
  /** Toeslag in procent van de projectprijs. */
  percent?: number;
  /** Diensten waarvoor je het in de prijsberekenaar kan kiezen (Extra development niet: dat gaat per uur). */
  for: readonly ServiceId[];
};

const SITES: readonly ServiceId[] = ["website", "webshop"];
const ALL: readonly ServiceId[] = ["website", "webshop", "automatisatie", "chatbot", "software"];

export const EXTRAS = [
  {
    id: "pagina",
    name: "Extra websitepagina",
    price: 125,
    per: "pagina",
    plural: "pagina’s",
    for: SITES,
  },
  {
    id: "feedback",
    name: "Extra feedbackronde",
    price: 85,
    per: "ronde",
    plural: "rondes",
    for: SITES,
  },
  {
    id: "copywriting",
    name: "Copywriting per pagina",
    price: 125,
    per: "pagina",
    plural: "pagina’s",
    for: SITES,
  },
  { id: "seo-setup", name: "SEO setup", price: 350, for: SITES },
  { id: "seo-plus", name: "Uitgebreide SEO", price: 750, from: true, for: SITES },
  {
    id: "koppeling",
    name: "Extra API-integratie",
    price: 350,
    from: true,
    per: "integratie",
    plural: "integraties",
    for: ALL,
  },
  {
    id: "workflow",
    name: "Extra automation workflow",
    price: 450,
    from: true,
    per: "workflow",
    plural: "workflows",
    for: ["automatisatie"],
  },
  { id: "migratie", name: "Website migratie", price: 250, from: true, for: SITES },
  { id: "development", name: "Extra development", price: 75, per: "uur", plural: "uur", for: [] },
  { id: "spoed", name: "Spoedoplevering", price: 0, percent: 25, for: ALL },
] as const satisfies readonly ExtraDef[];

export type Extra = ExtraDef;
export type ExtraId = (typeof EXTRAS)[number]["id"];
export const extra = (id: ExtraId): Extra => EXTRAS.find((e) => e.id === id)!;

/** Prijs zoals in de lijst: "€ 125", "vanaf € 350", "€ 75 / uur" of "+25 %". */
export function extraPriceLabel(e: Extra) {
  if (e.percent) return `+${e.percent}\u00a0%`;
  return `${priceLabel(e)}${e.per === "uur" ? " / uur" : ""}`;
}

/* ───────────────────────── Betaling en voorwaarden ───────────────────────── */

/** Betaling van een project in drie delen. */
export const PAYMENT_SPLIT = [
  { percent: 40, when: "voorschot bij ondertekening" },
  { percent: 40, when: "bij goedkeuring van de tussenoplevering" },
  { percent: 20, when: "vóór definitieve oplevering" },
] as const;

/* ───────────────────────── Berekening ───────────────────────── */

/** Wat de prijsberekenaar laat kiezen: één dienst of enkel onderhoud voor een bestaande site. */
export type Track = ServiceId | "onderhoud";

export type Selection = {
  /** Gekozen pakket (id uit WEBSITES, WEBSHOPS, …). */
  pkg: string;
  /** Extra diensten met hun aantal (1 voor een keuze zonder aantal). */
  extras: Partial<Record<ExtraId, number>>;
  /** Maandpakket bij de dienst ("geen" of een id uit monthlyPlansFor). */
  onderhoud: string;
};

export const EMPTY_SELECTION: Selection = { pkg: "", extras: {}, onderhoud: "geen" };

export const LIMITS: Partial<Record<ExtraId, number>> = {
  pagina: 30,
  feedback: 5,
  copywriting: 30,
  koppeling: 10,
  workflow: 10,
};

export type QuoteLine = {
  kind: "pakket" | "extra" | "maandelijks";
  label: string;
  price: number;
  from?: boolean;
};

const countLabel = (e: Extra, n: number) =>
  e.per && n > 0 ? `${e.name} · ${n} ${n === 1 ? e.per : (e.plural ?? e.per)}` : e.name;

/**
 * Enige plek met rekenlogica: het pakket, de extra diensten (spoedoplevering als toeslag op het geheel) en het
 * maandpakket. Geeft null zolang er geen geldig pakket gekozen is.
 */
export function calcQuote(sel: Selection) {
  const pkg = findPackage(sel.pkg);
  if (!pkg) return null;
  const lines: QuoteLine[] = [
    { kind: "pakket", label: pkg.name, price: pkg.price, from: pkg.from },
  ];
  for (const e of EXTRAS as readonly Extra[]) {
    const n = Math.min(
      Math.max(0, Math.round(sel.extras[e.id as ExtraId] ?? 0)),
      LIMITS[e.id as ExtraId] ?? 1,
    );
    if (!n || e.percent || !e.for.includes(pkg.service)) continue;
    lines.push({ kind: "extra", label: countLabel(e, n), price: n * e.price, from: e.from });
  }
  const spoed = extra("spoed");
  if ((sel.extras.spoed ?? 0) > 0) {
    const subtotal = lines.reduce((sum, line) => sum + line.price, 0);
    lines.push({
      kind: "extra",
      label: `${spoed.name} (+${spoed.percent}\u00a0%)`,
      price: Math.round((subtotal * (spoed.percent ?? 0)) / 100),
    });
  }
  const once = lines.reduce((sum, line) => sum + line.price, 0);
  const plan = findMonthly(pkg.service, sel.onderhoud);
  const monthlyLines: QuoteLine[] =
    plan && plan.price > 0
      ? [{ kind: "maandelijks", label: plan.name, price: plan.price, from: plan.from }]
      : [];
  return {
    pkg,
    lines,
    once,
    monthlyLines,
    monthly: monthlyLines.reduce((sum, line) => sum + line.price, 0),
    /** Er zit een vanaf-prijs in: de definitieve prijs volgt na het gesprek. */
    hasFrom: lines.some((line) => line.from),
    monthlyFrom: monthlyLines.some((line) => line.from),
  };
}

export type Quote = NonNullable<ReturnType<typeof calcQuote>>;

/** Parameters die een berekening beschrijven, bv. /contact?dienst=website&pakket=business&extras=pagina:2,spoed. */
export const QUOTE_PARAMS = ["pakket", "extras", "onderhoud"] as const;

export function selectionToSearchParams(track: Track, sel: Selection) {
  const params = new URLSearchParams({ dienst: track });
  if (track !== "onderhoud" && sel.pkg) params.set("pakket", sel.pkg);
  const extras = Object.entries(sel.extras)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([id, n]) => (n === 1 ? id : `${id}:${n}`));
  if (track !== "onderhoud" && extras.length) params.set("extras", extras.join(","));
  if (sel.onderhoud !== "geen") params.set("onderhoud", sel.onderhoud);
  return params;
}

const TRACK_IDS: readonly Track[] = [
  "website",
  "webshop",
  "automatisatie",
  "chatbot",
  "software",
  "onderhoud",
];

/**
 * Leest een berekening uit URL-parameters; onbekende of ongeldige waarden worden genegeerd. Een pakket bepaalt
 * de dienst; zonder pakket telt ?dienst=. Oude links (?pakket=groei, ?onderhoud=plus, ?hosting=plus) blijven
 * werken.
 */
export function readSelection(params: { get(name: string): string | null }): {
  track: Track | null;
  sel: Selection;
} {
  const pkg = findPackage(params.get("pakket"));
  const dienst = params.get("dienst") as Track | null;
  let track: Track | null = pkg
    ? pkg.service
    : dienst && TRACK_IDS.includes(dienst)
      ? dienst
      : null;
  // Enkel een onderhoudspakket: onderhoud voor een bestaande site.
  if (!track && !pkg && findMonthly("website", params.get("onderhoud"))) track = "onderhoud";
  const service: ServiceId = track && track !== "onderhoud" ? track : "website";
  const extras: Selection["extras"] = {};
  for (const part of (params.get("extras") ?? "").split(",")) {
    const [id, raw] = part.split(":");
    const e = EXTRAS.find((x) => x.id === id) as Extra | undefined;
    if (!e || !pkg || !e.for.includes(pkg.service)) continue;
    const n = raw === undefined ? 1 : Number(raw);
    const max = LIMITS[e.id as ExtraId] ?? 1;
    if (Number.isInteger(n) && n >= 1 && n <= max) extras[e.id as ExtraId] = n;
  }
  const plan = findMonthly(service, params.get("onderhoud") ?? params.get("hosting"));
  return {
    track,
    sel: { pkg: pkg?.id ?? "", extras, onderhoud: plan?.id ?? "geen" },
  };
}
