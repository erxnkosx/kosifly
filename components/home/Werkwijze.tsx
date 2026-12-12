import Link from "next/link";
import design from "@/data/services-design.json";
import { ProcessSection } from "@/components/services/ProcessSection";
import { webdesignPhases } from "@/components/services/webdesignPhases";
import { BtnArrow } from "@/components/ui/BtnArrow";

const process = design.webdesign.process;

/** "Zo werken we": dezelfde processectie als op de dienstpagina's, met vier fases en een knop. */
export function Werkwijze() {
  return (
    <ProcessSection
      className="home-process"
      label="ZO WERKEN WE"
      heading={
        <>
          Live in <span className="process-emphasis">vijf weken</span>
          <span className="accent">.</span>
        </>
      }
      description="Zo loopt een Professioneel-site: vier fases over vijf weken. Starter is sneller klaar, Groei duurt zes tot acht weken. Je ziet per week wat er gebeurt en wat we van jou nodig hebben."
      steps={webdesignPhases}
      note={process.note}
      action={
        <Link href="/contact" className="sbtn sbtn-primary">
          Plan een kennismaking <BtnArrow />
        </Link>
      }
    />
  );
}
