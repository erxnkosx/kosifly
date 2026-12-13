import Link from "next/link";
import type { CSSProperties } from "react";
import { caseHref, projects } from "@/lib/projects";

/**
 * Klanten met een case op /projecten, met hun logo in inkt (public/images/clients/*-inkt.webp, uit Figma).
 * Breedte en hoogte zijn de weergavematen; de hoogtes verschillen zodat de logo's optisch even groot ogen.
 */
const LOGOS: Record<string, { width: number; height: number }> = {
  "taxi-bornem": { width: 98, height: 44 },
  vteck: { width: 90, height: 22 },
  primelabs: { width: 107, height: 30 },
  "bloem-en-belofte": { width: 70, height: 38 },
};

const CLIENTS = Object.keys(LOGOS)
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
            <Link href={caseHref(p.slug)} aria-label={`Case ${p.name}`}>
              <img
                src={`/images/clients/${p.slug}-inkt.webp`}
                alt={p.name}
                width={LOGOS[p.slug].width}
                height={LOGOS[p.slug].height}
                style={{ "--h": LOGOS[p.slug].height } as CSSProperties}
                loading="lazy"
                decoding="async"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
