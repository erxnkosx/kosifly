import { EXTRA_PAGE_PRICE, EXTRAS as CALC, fmt, INTEGRATION_FROM } from "@/lib/pricing";
import type { ExtraIconName } from "./ExtraIcon";

/** Bedrag van een extra uit de calculator (lib/pricing.ts), met "vanaf" waar de prijs een vanaf-prijs is. */
const calc = (id: (typeof CALC)[number]["id"]) => {
  const extra = CALC.find((e) => e.id === id)!;
  return `${"from" in extra ? "vanaf " : ""}€ ${fmt(extra.unit)}`;
};

export type Extra = {
  title: string;
  price: string;
  unit: string;
  /** Pictogram naast de naam op /prijzen. */
  icon: ExtraIconName;
};

export const EXTRAS: readonly Extra[] = [
  {
    title: "Copywriting",
    price: calc("copywriting"),
    unit: "per pagina",
    icon: "tekst",
  },
  {
    title: "Extra pagina",
    price: `€ ${fmt(EXTRA_PAGE_PRICE)}`,
    unit: "per pagina",
    icon: "pagina",
  },
  {
    title: "Logo & huisstijl",
    price: calc("logo"),
    unit: "eenmalig",
    icon: "huisstijl",
  },
  {
    title: "Extra taal",
    price: calc("taal"),
    unit: "per taal",
    icon: "taal",
  },
  {
    title: "Boekings- of offertemodule",
    price: calc("boeking"),
    unit: "eenmalig",
    icon: "boeking",
  },
  {
    title: "API- of CRM-koppeling op maat",
    price: `vanaf € ${fmt(INTEGRATION_FROM)}`,
    unit: "eenmalig",
    icon: "koppeling",
  },
  {
    title: "AI-chatbot op je site",
    price: calc("chatbot"),
    unit: "eenmalig",
    icon: "chatbot",
  },
  {
    // Zacht afbreekstreepje: op smalle mobiele kaarten breekt het woord netjes af.
    title: "Nieuwsbrief­koppeling",
    price: calc("nieuwsbrief"),
    unit: "eenmalig",
    icon: "nieuwsbrief",
  },
];

export const INCLUDED: readonly string[] = [
  "SEO-basis",
  "Mobiel eerst",
  "SSL-certificaat",
  "30 dagen nazorg",
  "Site en domein van jou",
  "Vaste prijs vooraf",
];
