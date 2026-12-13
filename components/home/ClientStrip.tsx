import Link from "next/link";
import type { CSSProperties } from "react";
import { caseHref, projects } from "@/lib/projects";

/**
 * Klanten met een case op /projecten, met hun logo in inkt (public/images/clients/*-inkt.webp, uit Figma).
 * Breedte en hoogte zijn de weergavematen; de hoogtes verschillen zodat de logo’s optisch even groot ogen.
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

/**
 * Smalle strook onder de hero: voor wie W3BVISION al bouwde, als een glijdende band van logo’s.
 * De band bestaat uit twee identieke helften die elk drie keer de logo’s tonen, zodat hij ook op een breed
 * scherm vol is; hij schuift telkens een halve breedte op en begint dan naadloos opnieuw. Enkel de eerste
 * reeks is bereikbaar voor schermlezers en het toetsenbord, de herhalingen zijn decoratief.
 */
const COPIES = 6;

export function ClientStrip() {
  return (
    <div className="home-clients">
      <span className="home-clients-label">Gebouwd voor</span>
      <div className="home-clients-marquee">
        <div className="home-clients-track">
          {Array.from({ length: COPIES }, (_, copy) => (
            <ul key={copy} aria-hidden={copy > 0 || undefined}>
              {CLIENTS.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={caseHref(p.slug)}
                    // De band staat altijd in beeld: niet vooraf laden, anders haalt elke bezoeker
                    // de beelden van vier casepagina’s binnen.
                    prefetch={false}
                    aria-label={`Case ${p.name}`}
                    tabIndex={copy > 0 ? -1 : undefined}
                  >
                    <img
                      src={`/images/clients/${p.slug}-inkt.webp`}
                      alt={copy > 0 ? "" : p.name}
                      width={LOGOS[p.slug].width}
                      height={LOGOS[p.slug].height}
                      style={{ "--h": LOGOS[p.slug].height } as CSSProperties}
                      decoding="async"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
