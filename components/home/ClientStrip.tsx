import Link from "next/link";
import { caseHref, projects } from "@/lib/projects";

/** Klanten met een case op /projecten (geen cijfers, enkel namen; logo's staan niet in de repo). */
const CLIENTS = ["taxi-bornem", "primelabs", "ay-gold", "bloem-en-belofte"]
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined);

/** Smalle strook onder de hero: voor wie W3BVISION al bouwde. */
export function ClientStrip() {
  return (
    <div className="home-clients">
      <span className="home-clients-label">Gebouwd voor</span>
      <ul>
        {CLIENTS.map((p) => (
          <li key={p.slug}>
            <Link href={caseHref(p.slug)}>{p.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
