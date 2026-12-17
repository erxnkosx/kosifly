import {
  AI_ONDERHOUD,
  fmt,
  MONTHLY_FEATURES,
  ONDERHOUD,
  SOFTWARE_DATA_GB,
  SOFTWARE_ONDERHOUD,
  type Monthly,
} from "@/lib/pricing";
import { calculatorHref } from "../wizard/calculatorHref";

/** Inhoud van de maandkaarten. Alle bedragen komen uit `lib/pricing.ts`, dezelfde bron als de calculator. */

export type PlanTone = "light" | "featured" | "outline";

export type Plan = {
  id: string;
  name: string;
  tagline?: string;
  price: string;
  /** "vanaf" vóór het bedrag (AI Managed). */
  from?: boolean;
  unit: string;
  note: string;
  cta: { label: string; href: string };
  features: readonly string[];
  tone: PlanTone;
  popular?: boolean;
  /** Soort pakket boven de naam, zodat website-, AI- en softwarepakketten niet door elkaar lopen. */
  kind?: string;
};

type PlanDetails = Pick<Plan, "tagline" | "note" | "features" | "tone" | "popular">;

const euro = (amount: number) => `€ ${fmt(amount)}`;

/** Website- en AI-onderhoud: inhoud uit de prijslijst (MONTHLY_FEATURES), het middelste pakket uitgelicht. */
function plansFrom(
  list: readonly Monthly[],
  featured: string,
  kind: string,
  note: string,
  href: (id: string) => string,
): Plan[] {
  return list
    .filter((plan) => plan.price > 0)
    .map((plan) => ({
      id: plan.id,
      name: plan.name,
      kind,
      price: euro(plan.price),
      from: plan.from,
      unit: "/ maand",
      note,
      tone: plan.id === featured ? "featured" : "light",
      features: MONTHLY_FEATURES[plan.id] ?? [],
      cta: { label: `Kies ${plan.name}`, href: href(plan.id) },
    }));
}

export const MAINTENANCE_PLANS: readonly Plan[] = plansFrom(
  ONDERHOUD,
  "maintenance",
  "Voor websites",
  "excl. btw · per website",
  (id) => calculatorHref({ onderhoud: id }),
);

export const AI_PLANS: readonly Plan[] = plansFrom(
  AI_ONDERHOUD,
  "ai-care",
  "Voor AI-systemen",
  "excl. btw",
  (id) => calculatorHref({ dienst: "automatisatie", onderhoud: id }),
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
      "4 uur aanpassingen per maand",
      "Antwoord dezelfde werkdag",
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
          cta: {
            label: `Kies ${name}`,
            href: calculatorHref({ dienst: "software", onderhoud: id }),
          },
        },
      ],
);
