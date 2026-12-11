import { EXTRA_PAGE_PRICE, EXTRAS as CALC, fmt, INTEGRATION_FROM } from "@/lib/pricing";
import type { Glyph } from "../shared";

/** Bedrag van een extra uit de calculator (lib/pricing.ts), met "vanaf" waar de prijs een vanaf-prijs is. */
const calc = (id: (typeof CALC)[number]["id"]) => {
  const extra = CALC.find((e) => e.id === id)!;
  return `${"from" in extra ? "vanaf " : ""}€ ${fmt(extra.unit)}`;
};

export type Extra = {
  title: string;
  price: string;
  unit: string;
  glyph: Glyph;
};

const ICON_DIR = "/figma/pricing/extras";
const CALENDAR_ICON = "/figma/pricing/shared/calendar.svg";

export const EXTRAS: readonly Extra[] = [
  {
    title: "Copywriting",
    price: calc("copywriting"),
    unit: "per pagina",
    glyph: { src: `${ICON_DIR}/25ccc.svg`, width: 16, height: 15.2971, left: 1.6, top: 1.5021 },
  },
  {
    title: "Extra pagina",
    price: `€ ${fmt(EXTRA_PAGE_PRICE)}`,
    unit: "per pagina",
    glyph: { src: `${ICON_DIR}/a1d79.svg`, width: 16.8003, height: 16.8, left: 1.2, top: 1.2 },
  },
  {
    title: "Logo & huisstijl",
    price: calc("logo"),
    unit: "eenmalig",
    glyph: { src: `${ICON_DIR}/db9ec.svg`, width: 16.8, height: 16, left: 1.2, top: 1.2 },
  },
  {
    title: "Extra taal",
    price: calc("taal"),
    unit: "per taal",
    glyph: { src: `${ICON_DIR}/3ee9e.svg`, width: 15.04, height: 11.68, left: 2.56, top: 3.76 },
  },
  {
    title: "Boekings- of offertemodule",
    price: calc("boeking"),
    unit: "eenmalig",
    glyph: { src: CALENDAR_ICON, width: 16, height: 16.8, left: 1.6, top: 1.2 },
  },
  {
    title: "API- of CRM-koppeling op maat",
    price: `vanaf € ${fmt(INTEGRATION_FROM)}`,
    unit: "eenmalig",
    glyph: { src: `${ICON_DIR}/c39f1.svg`, width: 16, height: 16, left: 1.6, top: 1.6 },
  },
  {
    title: "AI-chatbot op je site",
    price: calc("chatbot"),
    unit: "eenmalig",
    glyph: { src: `${ICON_DIR}/52e3f.svg`, width: 15.2, height: 14.8, left: 2.4, top: 2 },
  },
  {
    // Zacht afbreekstreepje: op smalle mobiele kaarten breekt het woord netjes af.
    title: "Nieuwsbrief­koppeling",
    price: calc("nieuwsbrief"),
    unit: "eenmalig",
    glyph: { src: `${ICON_DIR}/7f403.svg`, width: 16.8, height: 13.6, left: 1.2, top: 2.8 },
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
