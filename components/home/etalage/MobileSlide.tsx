import type { ReactNode } from "react";
import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { CASE_H, CASE_W } from "@/components/cases/CaseVisuals";
import { Fig, type FigNode } from "../Fig";
import type { EtalageData } from "./DataSlide";
import { EtalageLabel, type EtalageKind, type SlotAction } from "./Shell";
import { BtnArrow } from "@/components/ui/BtnArrow";

function textLayers(node: FigNode): string[] {
  return node.t === "T"
    ? [(node.s ?? []).map((segment) => segment[0]).join("")]
    : (node.k2 ?? []).flatMap(textLayers);
}

export function MobileSlide({
  title,
  intro,
  visual,
  points,
  primary,
  kind,
  result,
}: {
  /** Klantcase of voorbeeld: staat boven de titel. */
  kind: EtalageKind;
  /** Echt resultaat, als opvallende regel onder de intro. */
  result?: string;
  title: ReactNode;
  intro: string;
  visual: ReactNode;
  points: { title: string; text: string }[];
  /** Hoofdknop; de tweede knop gaat altijd naar alle cases. */
  primary: SlotAction;
}) {
  return (
    <div className="etalage-mobile">
      <span className="section-eyebrow">DE ETALAGE</span>
      <EtalageLabel kind={kind} />
      {/* Kop van de etalage; de sectiekop (h2) staat boven de carrousel. */}
      <div className="etalage-mobile-title" role="heading" aria-level={3}>
        {title}
      </div>
      <p>{intro}</p>
      {result && (
        <p className="etalage-mobile-result">
          <span aria-hidden="true">✓</span> {result}
        </p>
      )}
      <div className="etalage-mobile-visual">{visual}</div>
      <ol>
        {points.map((point, index) => (
          <li key={point.title}>
            <span aria-hidden="true">{index + 1}</span>{" "}
            <div>
              <h3>{point.title}</h3> <p>{point.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="sbtn-row etalage-sbtns">
        <Link href={primary.href} className="sbtn sbtn-light sbtn-lg">
          {primary.label} <BtnArrow />
        </Link>
        <Link href="/projecten" className="sbtn sbtn-outline-dark sbtn-lg">
          Alle cases <BtnArrow />
        </Link>
      </div>
    </div>
  );
}

const isWhite = (color: unknown) =>
  ["rgb(255,255,255)", "#fff", "#ffffff", "white"].includes(
    String(color).replace(/\s/g, "").toLowerCase(),
  );

export function DataMobileSlide({
  data,
  visual,
  primary,
  kind,
  result,
}: {
  kind: EtalageKind;
  result?: string;
  data: EtalageData;
  /** Eigen beeld (CaseVisuals, 920 × 560) in plaats van de Figma-lagen van data.beeld. */
  visual?: ReactNode;
  primary: SlotAction;
}) {
  return (
    <MobileSlide
      title={data.kop.s?.map((segment, index) => (
        <span key={index} className={isWhite(segment[4]) ? undefined : "etalage-accent"}>
          {segment[0]}
        </span>
      ))}
      intro={textLayers(data.intro).join(" ")}
      visual={
        // Het eigen beeld heeft altijd de maat van CaseVisuals; de Figma-maat is soms smaller en knipte het af.
        <Artwork
          width={visual ? CASE_W : data.beeld.w}
          height={visual ? CASE_H : data.beeld.h}
          label={textLayers(data.intro).join(" ")}
        >
          {visual ?? <Fig node={{ ...data.beeld, x: 0, y: 0 }} />}
        </Artwork>
      }
      points={data.call.map((call) => {
        const [, title, text] = textLayers(call);
        return { title, text };
      })}
      primary={primary}
      kind={kind}
      result={result}
    />
  );
}
