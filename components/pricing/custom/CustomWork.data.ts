import { fmt, MAATWERK_FROM, MAATWERK_START, WEB_APP_RANGE } from "@/lib/pricing";
import { calculatorHref } from "../wizard/calculatorHref";

const euro = (n: number) => `€ ${fmt(n)}`;
const range = (from: number, to: number) =>
  from === to ? euro(from) : `${euro(from)} – ${euro(to)}`;
const app = MAATWERK_START["Web app"];
const ai = MAATWERK_START.Automatisatie;
import type { Glyph } from "../shared";

export type Offer = {
  title: string;
  description: string;
  glyph: Glyph;
  priceLabel: string;
  price: string;
  priceNote: string;
  entry: {
    label: string;
    title: string;
    price: string;
    note: string;
    /** Kernpunten van de instap (dienstpagina), uit de teksten die al op de site staan. */
    points?: readonly string[];
  };
  included: readonly string[];
  cta: { label: string; href: string };
};

const ICON_DIR = "/figma/pricing/custom";

export const OFFERS: readonly Offer[] = [
  {
    title: "Web apps & maatwerksoftware",
    description: "Klantenportalen, dashboards en boekingssystemen op maat.",
    glyph: { src: `${ICON_DIR}/fe132.svg`, width: 20, height: 20, left: 2, top: 2 },
    priceLabel: "Typisch project",
    price: range(WEB_APP_RANGE.from, WEB_APP_RANGE.to),
    priceNote: "excl. btw · afhankelijk van wat de software moet kunnen",
    entry: {
      label: "Instappen met een vaste prijs",
      title: "Analyse & klikbaar prototype",
      price: `${range(app.from, app.to)} · ${app.weeks} weken`,
      note: "Wordt volledig verrekend als je verder bouwt.",
    },
    included: [
      "Functioneel plan met vaste prijs",
      "Klikbaar prototype van de belangrijkste schermen",
      "Daarna bouw in sprints van twee weken",
    ],
    cta: { label: "Start met een prototype", href: "/contact?tab=offerte" },
  },
  {
    title: "AI & automatisaties",
    description: "Leadopvolging, offertes, opvolgmails en AI-assistenten.",
    glyph: { src: `${ICON_DIR}/1fa32.svg`, width: 19, height: 18.5, left: 3, top: 2.5 },
    priceLabel: "Per automatisatie",
    price: `vanaf ${euro(MAATWERK_FROM.Automatisatie)}`,
    priceNote: "excl. btw · afhankelijk van stappen en koppelingen",
    entry: {
      label: "Instappen met een vaste prijs",
      title: "Procesanalyse",
      price: `${range(ai.from, ai.to)} · ${ai.weeks} week`,
      note: "We tonen waar de meeste winst zit en wat het je oplevert.",
      points: [
        "We zoeken de taken die je het meeste tijd kosten",
        "We berekenen wat automatiseren je oplevert",
        "Je krijgt een vaste prijs per automatisatie",
      ],
    },
    included: [
      "Koppelingen met je bestaande tools",
      "Eerst parallel getest met echte data",
      "30 dagen nazorg",
    ],
    cta: { label: "Bereken wat het oplevert", href: calculatorHref({ dienst: "ai" }) },
  },
];
