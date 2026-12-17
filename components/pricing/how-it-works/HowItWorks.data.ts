import { PAYMENT_SPLIT, SUBSCRIPTION_MONTHS } from "@/lib/pricing";

export type StepData = {
  duration: string;
  title: string;
  text: string;
  /** Wat de klant in deze stap doet. */
  you: string;
};

const [deposit, interim, final] = PAYMENT_SPLIT;

export const STEPS: readonly StepData[] = [
  {
    duration: "30 MIN",
    title: "Gratis gesprek",
    text: "Je vertelt wat je wil bereiken. Wij stellen de juiste vragen en denken mee.",
    you: "plant een moment dat jou past",
  },
  {
    duration: "BINNEN 2 WERKDAGEN",
    title: "Voorstel met projectscope",
    text: "Je krijgt een helder voorstel: wat we doen, de projectscope en de prijs.",
    you: "keurt het voorstel goed",
  },
  {
    duration: `${deposit.percent}\u00a0% VOORSCHOT`,
    title: "We gaan van start",
    text: `Na ondertekening plannen we de kick-off. ${interim.percent}\u00a0% betaal je bij de tussenoplevering, ${final.percent}\u00a0% vóór de definitieve oplevering.`,
    you: "keurt de tussenoplevering goed",
  },
];

/** Betaling, zoals in de prijslijst. */
export const PAYMENT_TERMS: readonly string[] = [
  "Alle prijzen excl. 21\u00a0% btw",
  ...PAYMENT_SPLIT.map((p) => `${p.percent}\u00a0% ${p.when}`),
];

/** Projectvoorwaarden, zoals in de prijslijst. */
export const PROJECT_TERMS: readonly string[] = [
  "Iedere opdracht krijgt een duidelijke projectscope.",
  "Extra functionaliteiten buiten de overeengekomen scope worden afzonderlijk geoffreerd.",
  "Feedbackrondes zijn beperkt volgens het gekozen pakket.",
  "Oplevertermijnen worden per project overeengekomen.",
  "Terugkerende abonnementen worden vooraf gefactureerd.",
  `Abonnementen hebben een initiële looptijd van ${SUBSCRIPTION_MONTHS} maanden, tenzij anders overeengekomen.`,
  "Externe kosten worden transparant vermeld.",
];
