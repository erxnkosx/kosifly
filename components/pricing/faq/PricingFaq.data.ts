import {
  extra,
  extraPriceLabel,
  PAYMENT_SPLIT,
  SUBSCRIPTION_MONTHS,
  WEBSITES,
} from "@/lib/pricing";

export type FaqItem = {
  question: string;
  answer: string;
};

const [essential, business, premium] = WEBSITES;
const payment = PAYMENT_SPLIT.map((p) => `${p.percent}\u00a0% ${p.when}`).join(", ");

export const faqItems: readonly FaqItem[] = [
  {
    question: "Zijn er verborgen kosten?",
    answer:
      "Nee. Iedere opdracht krijgt een duidelijke projectscope. Extra functionaliteiten buiten die scope offreren we apart, en externe kosten zoals licenties, API-kosten of softwareabonnementen vermelden we vooraf.",
  },
  {
    question: "Zijn de prijzen inclusief btw?",
    answer: "Nee. Alle prijzen op deze pagina zijn exclusief 21\u00a0% btw.",
  },
  {
    question: "Hoe betaal ik een project?",
    answer: `In drie delen: ${payment}. Abonnementen worden vooraf gefactureerd.`,
  },
  {
    question: "Wat betekent een vanaf-prijs?",
    answer:
      "Bij maatwerk hangt de prijs af van de omvang. Na een gratis gesprek krijg je een voorstel met de projectscope en de prijs, voor je iets beslist.",
  },
  {
    question: "Waarom duurder dan een sitebouwer zoals Wix?",
    answer:
      "Met een sitebouwer koop je een template en doe je zelf het werk. Bij ons krijg je strategie, design op maat en een site die gebouwd is om aanvragen op te leveren.",
  },
  {
    question: "Hoe zit het met SEO?",
    answer: `Elke website krijgt SEO mee: basis SEO-optimalisatie bij ${essential.name}, SEO-optimalisatie bij ${business.name} en een geavanceerde SEO-structuur bij ${premium.name}. Wil je meer, dan is er een SEO setup (${extraPriceLabel(extra("seo-setup"))}) of uitgebreide SEO (${extraPriceLabel(extra("seo-plus"))}).`,
  },
  {
    question: "Wat kost het gebruik van AI?",
    answer:
      "AI-gebruikskosten zitten niet in de prijzen. Je hebt een eigen API-account bij de AI-provider, die het verbruik rechtstreeks aan jou factureert. Liever een vast budget? Dan kan een beheerd gebruiksmodel met duidelijke limieten.",
  },
  {
    question: "Hoe snel is mijn project klaar?",
    answer: `Oplevertermijnen spreken we per project af. Moet het sneller, dan kan een spoedoplevering (${extraPriceLabel(extra("spoed"))}).`,
  },
  {
    question: "Hoe lang loopt een abonnement?",
    answer: `Abonnementen hebben een eerste looptijd van ${SUBSCRIPTION_MONTHS} maanden, tenzij anders overeengekomen, en worden vooraf gefactureerd.`,
  },
  {
    question: "Kan ik subsidie krijgen?",
    answer:
      "Soms. Voor advies of opleiding kan je in Vlaanderen soms een beroep doen op de KMO-portefeuille. Of jouw project in aanmerking komt, bekijken we samen.",
  },
];
