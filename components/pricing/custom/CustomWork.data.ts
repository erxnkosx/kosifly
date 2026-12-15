import { MAATWERK_START } from "@/lib/pricing";
import type { Glyph } from "../shared";
import { calculatorHref } from "../wizard/calculatorHref";

const app = MAATWERK_START["Web app"];
const ai = MAATWERK_START.Automatisatie;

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
    /** Hoelang de instap duurt; het bedrag staat in de offerte. */
    duration: string;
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
    priceLabel: "Bouw",
    price: "Offerte op maat",
    priceNote: "vaste prijs in het functioneel plan",
    entry: {
      label: "Zo start elk project",
      title: "Analyse & klikbaar prototype",
      duration: `${app.weeks} weken`,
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
    description: "Leadopvolging, offertes, rapportage en AI-assistenten.",
    glyph: { src: `${ICON_DIR}/1fa32.svg`, width: 19, height: 18.5, left: 3, top: 2.5 },
    priceLabel: "Per automatisatie",
    price: "Offerte op maat",
    priceNote: "vaste prijs per automatisatie, vooraf",
    entry: {
      label: "Niet zeker waar te beginnen?",
      title: "Procesanalyse",
      duration: `${ai.weeks} week`,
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
