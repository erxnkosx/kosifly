import design from "@/data/services-design.json";
import type { ProcessStep } from "./ProcessSection";

const [kennismaking, structuur, ...rest] = design.webdesign.process.steps;

/**
 * Werkwijze webdesign in vier fases (homepage en dienstpagina): de twee stappen van week 1 worden één kaart.
 * De teksten van de andere fases komen ongewijzigd uit services-design.json.
 */
export const webdesignPhases: ProcessStep[] = [
  {
    nummer: "1",
    duur: kennismaking.duur,
    titel: "Kennismaking, structuur en teksten",
    tekst:
      "We bespreken je doelen, je klanten en je concurrenten en leggen een plan met vaste prijs voor. Daarna bouwen we de structuur van elke pagina en schrijven we mee aan de teksten.",
    jij: `${kennismaking.jij} en ${structuur.jij}`,
  },
  ...rest.map((step, index) => ({ ...step, nummer: String(index + 2) })),
];
