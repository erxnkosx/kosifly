import {
  AI_DIENSTEN,
  AI_OPVOLGING_FROM,
  fmt,
  MAATWERK_START,
  SOFTWARE_DIENSTEN,
  SOFTWARE_ONDERHOUD,
  type AiDienst,
  type SoftwareDienst,
} from "@/lib/pricing";
import type { ExtraIconName } from "../extras/ExtraIcon";

/**
 * Diensten onder software op maat en AI & automatisaties (/prijzen#maatwerk, de dienstpagina’s en de
 * prijsberekenaar). Prijzen komen uit lib/pricing.ts; namen en uitleg volgen de dienstpagina’s.
 */
export type MaatwerkService = {
  id: string;
  icon: ExtraIconName;
  title: string;
  description: string;
  /** Vanaf-prijs, eenmalig, excl. btw. */
  price: number;
  /** Levertijd, bv. "3–4 weken". */
  delivery: string;
};

type Content = Omit<MaatwerkService, "id" | "price">;

const SOFTWARE_CONTENT: Record<SoftwareDienst, Content> = {
  dashboard: {
    icon: "dashboard",
    title: "Dashboard & rapportering",
    description: "Je cijfers live op één scherm, rechtstreeks uit je bestaande tools.",
    delivery: "3–4 weken",
  },
  portaal: {
    icon: "portaal",
    title: "Klantenportaal",
    description: "Klanten volgen hun dossier, laden documenten op en vinden hun facturen.",
    delivery: "8–10 weken",
  },
  planning: {
    icon: "boeking",
    title: "Boeking & planning",
    description: "Afspraken, ritten of opdrachten inplannen, gekoppeld aan je agenda en je team.",
    delivery: "8–10 weken",
  },
  klantenbeheer: {
    icon: "klanten",
    title: "Klanten- of ledenbeheer",
    description: "Al je contacten, dossiers en gegevens op één plek, met rechten per gebruiker.",
    delivery: "8–12 weken",
  },
  bestellingen: {
    icon: "bestelling",
    title: "Bestellingen & offertes",
    description: "Bestellingen, offertes, betalingen en opvolging in één systeem.",
    delivery: "10–12 weken",
  },
  koppeling: {
    icon: "koppeling",
    title: "Koppeling met je tools",
    description: "Je software praat met je boekhouding, CRM of webshop.",
    delivery: "1–2 weken",
  },
};

const AI_CONTENT: Record<AiDienst, Content> = {
  chatbot: {
    icon: "chatbot",
    title: "AI-chatbot op je site",
    description: "Kent je diensten en prijzen, beantwoordt vragen en verwijst door naar jou.",
    delivery: "1–2 weken",
  },
  koppelen: {
    icon: "koppeling",
    title: "Tools die samenwerken",
    description: "Formulieren, agenda, boekhouding en CRM wisselen zelf gegevens uit.",
    delivery: "1–2 weken",
  },
  leads: {
    icon: "lead",
    title: "Leadopvolging",
    description:
      "Elke aanvraag in je CRM, met een bevestiging en een herinnering als niemand reageert.",
    delivery: "2 weken",
  },
  rapportage: {
    icon: "dashboard",
    title: "Live rapportage",
    description: "Aanvragen, opvolging en omzet in een overzicht dat zichzelf bijwerkt.",
    delivery: "2 weken",
  },
  offertes: {
    icon: "offerte",
    title: "Offertes & facturen op autopilot",
    description: "Opgemaakt uit een formulier of je planning. Jij keurt enkel nog goed.",
    delivery: "2–3 weken",
  },
};

const list = <K extends string>(prices: Record<K, number>, content: Record<K, Content>) =>
  (Object.keys(prices) as K[]).map((id) => ({ id, ...content[id], price: prices[id] }));

export const SOFTWARE_SERVICES: readonly MaatwerkService[] = list(
  SOFTWARE_DIENSTEN,
  SOFTWARE_CONTENT,
);
export const AI_SERVICES: readonly MaatwerkService[] = list(AI_DIENSTEN, AI_CONTENT);

const euro = (n: number) => `€ ${fmt(n)}`;
const app = MAATWERK_START["Web app"];
const ai = MAATWERK_START.Automatisatie;
const softwareMonthly = Math.min(...SOFTWARE_ONDERHOUD.map((p) => p.price).filter((p) => p > 0));

/** De twee kolommen van de menukaart op /prijzen#maatwerk. */
export const MAATWERK_GROUPS = [
  {
    id: "software",
    kind: "Software op maat",
    title: "Software die past bij hoe jij werkt",
    lead: "Een tool of platform op maat. De broncode is van jou.",
    services: SOFTWARE_SERVICES,
    start: {
      kicker: "Zo start elk project",
      title: "Analyse & klikbaar prototype",
      price: `${euro(app.from)} – ${euro(app.to)}`,
      note: `${app.weeks} weken · volledig verrekend als je verder bouwt`,
    },
    monthly: {
      text: `Hosting en onderhoud vanaf ${euro(softwareMonthly)} / maand`,
      href: "#software-hosting",
    },
    more: { label: "Meer over software op maat", href: "/diensten/web-apps" },
  },
  {
    id: "ai",
    kind: "AI & automatisaties",
    title: "Minder handwerk, elke week",
    lead: "Je bestaande tools blijven, het overtypen en nabellen verdwijnt.",
    services: AI_SERVICES,
    start: {
      kicker: "Niet zeker waar te beginnen?",
      title: "Procesanalyse",
      price: euro(ai.from),
      note: `${ai.weeks} week · we zoeken waar de meeste tijd te winnen is`,
    },
    monthly: {
      text: `Draaien en opvolgen vanaf ${euro(AI_OPVOLGING_FROM)} / maand per automatisatie`,
    },
    more: { label: "Meer over AI & automatisaties", href: "/diensten/ai-automatisaties" },
  },
] as const;
