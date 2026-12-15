import type { ReactNode } from "react";

export type SlotAction = { label: string; href: string };

/** Soort etalage: een echte klantcase of een voorbeeld van wat kan. */
export type EtalageKind = "Klantcase" | "Voorbeeld";

/** Label klantcase (gevuld) of voorbeeld (omlijnd), boven de titel (staat vast in EtalageCarousel). */
export function EtalageLabel({ kind }: { kind: EtalageKind }) {
  return (
    <span className={"etalage-kind " + (kind === "Klantcase" ? "is-case" : "is-example")}>
      {kind}
    </span>
  );
}

/**
 * Eén etalage in de carrousel. De inhoud (MobileSlide) is op elk scherm dezelfde; de opbouw verschilt per breedte
 * (zie home-refine.css): onder elkaar op gsm en tablet, tekst links en toestellen rechts vanaf 1100px.
 */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <section className="etalage-slide relative w-full shrink-0 snap-start">{children}</section>
  );
}
