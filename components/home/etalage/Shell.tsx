import Link from "next/link";
import type { ReactNode } from "react";
import { BtnArrow } from "@/components/ui/BtnArrow";

/**
 * Gedeelde opbouw van alle etalages, in canvasmaten (1920 breed). De inhoud blijft binnen dezelfde kolom als de
 * rest van de homepage (x 300–1620, de 1320px van --wrap): uitleg links en rechts, de toestellen ertussen.
 * De Figma-compositie (toestellen op x 500, y 320, uitleg op y 400 en 660) wordt daarvoor verkleind en hoger gezet.
 */
export const ETALAGE = {
  /** Uitlegkaders: breedte en linkerrand links en rechts. */
  callout: { w: 280, left: 300, right: 1340 },
  /** Vak van de toestellen (920 × 560 in Figma), verkleind met `s` tot 712 × 433. */
  visual: { x: 604, y: 300, s: 0.774 },
} as const;

/** Zet een hoogte uit de Figma-compositie (toestellen op y 320) om naar de verkleinde opbouw. */
export const etalageY = (figmaY: number) => ETALAGE.visual.y + (figmaY - 320) * ETALAGE.visual.s;

/** Begin van een verbindingslijn: de rand van het uitlegkader en het knikpunt 34px verder. */
export function lineStart(left: boolean): [x: number, knee: number] {
  const { left: l, right: r, w } = ETALAGE.callout;
  return left ? [l + w, l + w + 34] : [r, r - 34];
}

/** Ankerpunt (linkerbovenhoek van het bolletje) bij een punt in het toestellenvak (Figma-maten, 920 × 560). */
export const anchorAt = ([x, y]: readonly number[]) => [
  ETALAGE.visual.x + x * ETALAGE.visual.s - 6,
  ETALAGE.visual.y + y * ETALAGE.visual.s - 6,
];

/** Het toestellenvak: de compositie in Figma-maten, verkleind naar ETALAGE.visual. */
export function VisualBox({ children, label }: { children: ReactNode; label: string }) {
  const { x, y, s } = ETALAGE.visual;
  return (
    <div
      className="absolute"
      style={{ left: x, top: y, width: 920, height: 560, scale: s, transformOrigin: "0 0" }}
      role="img"
      aria-label={label}
    >
      {children}
    </div>
  );
}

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

/** Label klantcase (gevuld) of voorbeeld (omlijnd), in de mobiele etalage. */
export function EtalageLabel({ kind }: { kind: EtalageKind }) {
  return (
    <span className={"etalage-kind " + (kind === "Klantcase" ? "is-case" : "is-example")}>
      {kind}
    </span>
  );
}

/** Titelrij (canvas): de kop, gecentreerd. Het soort etalage staat in de eyebrow erboven. */
export function TitleRow({ children }: { children: ReactNode }) {
  return (
    <div className="etalage-title-row absolute left-0 right-0 top-[120px] flex items-center justify-center">
      {children}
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
 * Uitlegkader (canvas): nummer, titel en uitleg. De hoogte volgt de tekst. `x` en `centerY` zijn de Figma-maten:
 * het kader komt links of rechts in de kolom en verticaal gecentreerd op etalageY(centerY), waar de lijn begint.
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
      className="etalage-callout absolute flex items-start gap-[14px] rounded-[18px] border border-white/12 bg-black/50 py-[16px] pl-[16px] pr-[18px] shadow-[0_0_36px_rgba(106,5,35,0.45)] backdrop-blur-[10px]"
      style={{
        left: x < 960 ? ETALAGE.callout.left : ETALAGE.callout.right,
        top: etalageY(centerY),
        width: ETALAGE.callout.w,
        translate: "0 -50%",
      }}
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
  kind,
  mobile,
}: {
  children: ReactNode;
  id: string;
  kind: EtalageKind;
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
      <span className="etalage-eyebrow">DE ETALAGE · {kind.toUpperCase()}</span>
      {/* Gloed en vloerschaduw verkleind mee met de toestellen (ETALAGE.visual). */}
      <svg
        className="absolute left-[300px] top-[84px]"
        style={{ scale: ETALAGE.visual.s }}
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
        className="absolute left-[664px] top-[682px]"
        style={{ scale: ETALAGE.visual.s, transformOrigin: "0 0" }}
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
