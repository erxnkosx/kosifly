import {
  fmt,
  ONDERHOUD,
  SEO,
  SEO_SETUP_PRICE,
  SOFTWARE_DATA_GB,
  SOFTWARE_ONDERHOUD,
  type SeoId,
} from "@/lib/pricing";
import { calculatorHref } from "../wizard/calculatorHref";

/** Inhoud van de maandkaarten. Alle bedragen komen uit `lib/pricing.ts`, dezelfde bron als de calculator. */

export type PlanTone = "light" | "featured" | "outline";

export type Plan = {
  id: string;
  name: string;
  tagline: string;
  price: string;
  unit: string;
  note: string;
  cta: { label: string; href: string };
  features: readonly string[];
  tone: PlanTone;
  popular?: boolean;
  /** Soort pakket boven de naam, zodat website- en softwarepakketten niet door elkaar lopen. */
  kind?: string;
};

type PlanDetails = Pick<Plan, "tagline" | "note" | "features" | "tone" | "popular">;

const euro = (amount: number) => `€ ${fmt(amount)}`;

const MAINTENANCE_DETAILS = {
  basis: {
    tagline: "Voor kleine sites die gewoon veilig moeten draaien.",
    note: "excl. btw · per website",
    tone: "light",
    features: [
      "Snelle hosting in de EU met SSL",
      "Dagelijkse back-ups",
      "Maandelijkse updates",
      "Uptime-monitoring",
      "Antwoord binnen 2 werkdagen",
    ],
  },
  plus: {
    tagline: "Voor KMO’s die hun site zorgeloos willen laten groeien.",
    note: "excl. btw · per website",
    tone: "featured",
    popular: true,
    features: [
      "Alles van Basis",
      "Wekelijkse updates, eerst getest",
      "1 uur aanpassingen per maand",
      "Antwoord binnen 1 werkdag",
      "Maandrapport",
    ],
  },
  partner: {
    tagline: "Voor bedrijven waar de site elke dag moet presteren.",
    note: "excl. btw · per website",
    tone: "light",
    features: [
      "Alles van Plus",
      "3 uur aanpassingen per maand",
      "Antwoord dezelfde werkdag",
      "Snelheid en conversie opgevolgd",
      "Kwartaalgesprek",
    ],
  },
} satisfies Record<string, PlanDetails>;

export const MAINTENANCE_PLANS: readonly Plan[] = ONDERHOUD.flatMap(({ id, name, price }) =>
  id === "geen"
    ? []
    : [
        {
          ...MAINTENANCE_DETAILS[id],
          id,
          name,
          kind: "Voor websites",
          price: euro(price),
          unit: "/ maand",
          cta: { label: `Kies ${name}`, href: calculatorHref({ onderhoud: id }) },
        },
      ],
);

/** Hosting & onderhoud voor software op maat (sectie Maatwerk): prijzen uit SOFTWARE_ONDERHOUD in lib/pricing.ts. */
const SOFTWARE_DETAILS = {
  basis: {
    tagline: "Voor software die gewoon veilig moet draaien.",
    note: "excl. btw · per app",
    tone: "light",
    features: [
      `Hosting in de EU, tot ${SOFTWARE_DATA_GB} GB data`,
      "Dagelijkse back-ups, extern bewaard",
      "Beveiligingsupdates en monitoring",
      "Bugfixes in je software",
      "Antwoord binnen 2 werkdagen",
    ],
  },
  plus: {
    tagline: "Voor software waar je team elke dag mee werkt.",
    note: "excl. btw · per app",
    tone: "featured",
    popular: true,
    features: [
      "Alles van Essentieel",
      "2 uur aanpassingen per maand",
      "Koppelingen dagelijks gecontroleerd",
      "Antwoord binnen 1 werkdag",
      "Maandrapport",
    ],
  },
  partner: {
    tagline: "Voor software waar je bedrijf op draait.",
    note: "excl. btw · per app",
    tone: "light",
    features: [
      "Alles van Actief",
      "5 uur aanpassingen per maand",
      "Antwoord binnen 4 werkuren",
      "Prestaties en kosten opgevolgd",
      "Kwartaalgesprek",
    ],
  },
} satisfies Record<string, PlanDetails>;

export const SOFTWARE_PLANS: readonly Plan[] = SOFTWARE_ONDERHOUD.flatMap(({ id, name, price }) =>
  id === "geen"
    ? []
    : [
        {
          ...SOFTWARE_DETAILS[id],
          id: `software-${id}`,
          name,
          kind: "Voor software op maat",
          price: euro(price),
          unit: "/ maand",
          cta: { label: `Kies ${name}`, href: calculatorHref({ dienst: "software", hosting: id }) },
        },
      ],
);

const seoPrice = (id: SeoId) => SEO.find((s) => s.id === id)?.price ?? 0;

const seoCta = (id: Exclude<SeoId, "geen">, name: string) => ({
  label: `Kies ${name}`,
  href: calculatorHref({ seo: id }),
});

export const SEO_PLANS: readonly Plan[] = [
  {
    id: "lokaal",
    name: "Lokaal",
    tagline: "Voor één vestiging die in de eigen gemeente gevonden wil worden.",
    price: euro(seoPrice("lokaal")),
    unit: "/ maand",
    note: "excl. btw",
    cta: seoCta("lokaal", "Lokaal"),
    tone: "light",
    features: [
      "Tot 2 gemeenten en 3 diensten",
      "Google Bedrijfsprofiel beheerd",
      "Vaste reviewflow",
      "Maandrapport",
    ],
  },
  {
    id: "regio",
    name: "Regio",
    tagline: "Voor KMO’s die in de hele regio klanten willen.",
    price: euro(seoPrice("regio")),
    unit: "/ maand",
    note: "excl. btw",
    cta: seoCta("regio", "Regio"),
    tone: "featured",
    popular: true,
    features: [
      "Tot 6 gemeenten en 6 diensten",
      "2 nieuwe lokale pagina’s per maand",
      "Vermeldingen en gidsen",
      "Maandrapport en gesprek",
    ],
  },
  {
    id: "opstart",
    name: "Opstart",
    tagline: "SEO-analyse, Google-profiel en je eerste lokale pagina’s, klaar in twee weken.",
    price: euro(SEO_SETUP_PRICE),
    unit: "eenmalig",
    note: "€ 0 als je site door W3BVISION gebouwd is",
    cta: { label: "Vraag je gratis website-audit", href: "/website-audit" },
    tone: "outline",
    features: [
      "Gratis SEO-check vooraf",
      "Google Bedrijfsprofiel ingericht",
      "Eerste lokale pagina’s",
    ],
  },
];
