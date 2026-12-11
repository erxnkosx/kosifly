import Link from "next/link";
import type { ReactNode } from "react";
import { BtnArrow } from "@/components/ui/BtnArrow";

/** Gedeelde opbouw van alle etalages (Figma: ETALAGE) — 1920 x 1120: achtergrond, eyebrow, gloed en vloerschaduw. */
export function Anchor({ x, y }: { x: number; y: number }) {
  return (
    <svg
      className="absolute"
      style={{ left: x - 10, top: y - 10 }}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
    >
      <g style={{ filter: "drop-shadow(0 0 5px rgba(106,5,35,0.5))" }}>
        <circle cx="16" cy="16" r="6" fill="white" />
        <circle cx="16" cy="16" r="4.5" stroke="var(--home-accent)" strokeWidth="3" />
      </g>
    </svg>
  );
}

export type SlotAction = { label: string; href: string };

/** Onderste balk van een etalage: label (case of voorbeeld) + hoofdknop + tekstlink. */
/** Soort etalage: een echte klantcase of een voorbeeld van wat kan. */
export type EtalageKind = "Klantcase" | "Voorbeeld";

/** Label naast de titel: klantcase (gevuld) of voorbeeld (omlijnd). */
export function EtalageLabel({ kind }: { kind: EtalageKind }) {
  return (
    <span className={"etalage-kind " + (kind === "Klantcase" ? "is-case" : "is-example")}>
      {kind}
    </span>
  );
}

/** Titelrij (canvas): de kop en het label naast elkaar, samen gecentreerd. */
export function TitleRow({ children, kind }: { children: ReactNode; kind: EtalageKind }) {
  return (
    <div className="etalage-title-row absolute left-0 right-0 top-[120px] flex items-center justify-center gap-[24px]">
      {children} <EtalageLabel kind={kind} />
    </div>
  );
}

/** Opvallende resultaatregel onder de subtitel (enkel bij een echt, gekend resultaat). */
export function ResultLine({ children }: { children: ReactNode }) {
  return (
    <p className="etalage-result absolute left-0 right-0 top-[258px] flex items-center justify-center gap-[12px]">
      <span aria-hidden="true">✓</span> {children}
    </p>
  );
}

/**
 * Uitlegkader (canvas): nummer, titel en uitleg. De hoogte volgt de tekst; het kader staat verticaal
 * gecentreerd op `centerY`, waar de verbindingslijn begint.
 */
export function Callout({
  n,
  title,
  text,
  x,
  centerY,
}: {
  n: number | string;
  title: string;
  text: string;
  x: number;
  centerY: number;
}) {
  return (
    <div
      className="etalage-callout absolute flex w-[316px] items-start gap-[14px] rounded-[18px] border border-white/12 bg-black/50 py-[16px] pl-[16px] pr-[18px] shadow-[0_0_36px_rgba(106,5,35,0.45)] backdrop-blur-[10px]"
      style={{ left: x, top: centerY, translate: "0 -50%" }}
    >
      <span
        className="flex size-[28px] shrink-0 items-center justify-center rounded-[14px] font-inter text-[12px] font-bold leading-[normal] text-white"
        style={{ background: "var(--brand-fill)" }}
      >
        {n}
      </span>{" "}
      <span className="flex min-w-0 flex-col items-start gap-[4px]">
        <span className="font-inter text-[16px] font-semibold leading-[22px] text-white">
          {title}
        </span>{" "}
        <span className="font-inter text-[15px] font-normal leading-[21px] text-white/80">
          {text}
        </span>
      </span>
    </div>
  );
}

/** Onderste balk van een etalage: hoofdknop + tekstlink (het soort staat naast de titel). */
export function Slot({ primary, secondary }: { primary: SlotAction; secondary: SlotAction }) {
  return (
    <div className="etalage-slot">
      <Link href={primary.href} className="sbtn sbtn-light sbtn-lg">
        {primary.label} <BtnArrow />
      </Link>
      <Link href={secondary.href} className="sbtn sbtn-outline-dark">
        {secondary.label} <BtnArrow />
      </Link>
    </div>
  );
}

export function Shell({
  children,
  id,
  mobile,
}: {
  children: ReactNode;
  id: string;
  mobile?: ReactNode;
}) {
  return (
    <section
      className="etalage-slide relative h-[1120px] w-[1920px] shrink-0 snap-start overflow-hidden"
      style={{
        backgroundImage:
          "linear-gradient(242deg, #1a1416 0%, #1a1416 9%, #2a0808 29.0764%, #4a0318 50.0891%, #180202 75%, #1a1416 100%)",
      }}
    >
      {mobile}
      <span className="etalage-eyebrow">DE ETALAGE</span>
      <svg
        className="absolute left-[300px] top-[170px]"
        width="1320"
        height="880"
        viewBox="0 0 1320 880"
        fill="none"
        aria-hidden
      >
        <defs>
          <filter
            id={`${id}-gl`}
            x="0"
            y="0"
            width="1320"
            height="880"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="80" />
          </filter>
        </defs>
        <g filter={`url(#${id}-gl)`}>
          <ellipse
            cx="660"
            cy="440"
            rx="500"
            ry="280"
            fill="var(--home-accent)"
            fillOpacity="0.5"
          />
        </g>
      </svg>
      <svg
        className="absolute left-[578px] top-[814px]"
        width="764"
        height="124"
        viewBox="0 0 764 124"
        fill="none"
        aria-hidden
      >
        <defs>
          <filter
            id="et-fl"
            x="0"
            y="0"
            width="764"
            height="124"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <g filter="url(#et-fl)">
          <ellipse cx="382" cy="62" rx="350" ry="30" fill="black" fillOpacity="0.55" />
        </g>
      </svg>
      {children}
    </section>
  );
}
