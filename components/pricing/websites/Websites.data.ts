import { deliveryLabel, PACKAGES, type PackageId } from "@/lib/pricing";

/**
 * Inhoud van de websitekaarten (prijzenpagina, homepage en dienstpagina webdesign). Prijs, pagina’s en levertijd
 * komen uit `lib/pricing.ts`, dezelfde bron als de calculator.
 */

type PackageContent = {
  title: string;
  description: string;
  /** Uitgelicht pakket: donkere kaart met het label "Meest gekozen". */
  featured?: boolean;
  features: readonly string[];
};

const CONTENT: Record<PackageId, PackageContent> = {
  starter: {
    title: "Starter",
    description: "Voor zelfstandigen en starters die er meteen professioneel willen staan.",
    features: [
      "Tot 5 pagina’s",
      "Design op maat, mobiel eerst",
      "Contactformulier met automatische bevestiging",
      "SEO-basis en snelle hosting klaar",
      "1 feedbackronde",
      "30 dagen nazorg",
    ],
  },
  bedrijfssite: {
    title: "Professioneel",
    description: "Voor KMO’s die een site willen die elke week aanvragen oplevert.",
    featured: true,
    features: [
      "Tot 10 pagina’s",
      "Strategie, structuur en design op maat",
      "We schrijven mee aan je teksten",
      "Formulieren met automatische bevestiging",
      "Google Bedrijfsprofiel en analytics",
      "2 feedbackrondes en een korte training",
    ],
  },
  groei: {
    title: "Groei",
    description: "Voor bedrijven met meerdere diensten, regio’s of talen.",
    features: [
      "Tot 20 pagina’s",
      "Alles van Professioneel",
      "Alle teksten door ons geschreven",
      "Drietalig: NL, FR en EN",
      "Boekings- of offertemodule",
      "Lokale landingspagina’s per regio",
    ],
  },
};

/** Websitepakketten in weergavevolgorde. */
/** Levertijd ("Levering in …") komt uit lib/pricing.ts, net als in de vergelijking en de calculator. */
export const WEBSITE_PACKAGES = PACKAGES.map((pkg) => ({
  id: pkg.id,
  ...CONTENT[pkg.id],
  price: pkg.price,
  delivery: deliveryLabel(pkg),
}));

export type WebsitePackage = (typeof WEBSITE_PACKAGES)[number];
