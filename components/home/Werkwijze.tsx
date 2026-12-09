import Link from "next/link";
import design from "@/data/services-design.json";
import { ProcessSection, type ProcessStep } from "@/components/services/ProcessSection";
import { BtnArrow } from "@/components/ui/BtnArrow";

const process = design.webdesign.process;
const [kennismaking, structuur, ...rest] = process.steps;

/**
 * Homepage: de twee stappen van week 1 worden één kaart, dus vier fases. De dienstpagina webdesign houdt
 * de vijf stappen uit services-design.json; de teksten van de andere fases komen daar ongewijzigd uit.
 */
const steps: ProcessStep[] = [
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

/** "Zo werken we": dezelfde processectie als op de dienstpagina's, met vier fases en een knop. */
export function Werkwijze() {
  return (
    <ProcessSection
      className="home-process"
      label="ZO WERKEN WE"
      heading={
        <>
          Live in <span className="process-emphasis">vijf weken.</span>
        </>
      }
      description="Vier fases over vijf weken. Je ziet per week wat er gebeurt en wat we dan van jou nodig hebben."
      steps={steps}
      note={process.note}
      action={
        <Link href="/contact" className="sbtn sbtn-primary">
          Plan een kennismaking <BtnArrow />
        </Link>
      }
    />
  );
}
