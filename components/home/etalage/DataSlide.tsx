import {
  aiVisual,
  ayGoldVisual,
  reportVisual,
  seoVisual,
  type CaseVisual,
} from "@/components/cases/CaseVisuals";
import { DataMobileSlide } from "./MobileSlide";
import type { FigNode } from "../Fig";
import { Shell, type EtalageKind, type SlotAction } from "./Shell";

export type EtalageData = {
  kop: FigNode;
  intro: FigNode;
  beeld: FigNode;
  lijnen: FigNode;
  slot: FigNode;
  call: FigNode[];
  anch: number[][];
};

const dienst = (name: string) => "/contact?dienst=" + encodeURIComponent(name);

/** Doel van de hoofdknop per etalage (Figma: Slot). */
const LINKS: Record<string, string> = {
  "project-2": "/projecten/taxi-bornem",
  "project-3": "/projecten/ay-gold",
  "project-4": dienst("AI & automatisaties"),
  "project-5": dienst("Onderhoud & hosting"),
};

/** Beeld per etalage: de Canva-toestellen uit components/cases/CaseVisuals.tsx in plaats van de Figma-lagen. */
const VISUALS: Record<string, CaseVisual> = {
  "project-2": seoVisual,
  "project-3": ayGoldVisual,
  "project-4": aiVisual,
  "project-5": reportVisual,
};

/** Vervangt titel en tekst van een uitlegkader (de tweede en derde tekstlaag), met de stijl van de eerste segmenten. */
function retext(call: FigNode, [title, body]: [string, string]): FigNode {
  let n = 0;
  const walk = (node: FigNode): FigNode => {
    if (node.t === "T") {
      const value = [null, title, body][n++];
      return value && node.s?.[0] ? { ...node, s: [[value, ...node.s[0].slice(1)]] } : node;
    }
    return node.k2 ? { ...node, k2: node.k2.map(walk) } : node;
  };
  return walk(call);
}

function withVisual(data: EtalageData, { calls = {} }: CaseVisual): EtalageData {
  return { ...data, call: data.call.map((call, i) => (calls[i] ? retext(call, calls[i]) : call)) };
}

const text = (node: FigNode): string =>
  node.t === "T"
    ? (node.s ?? [])
        .map((seg) => String(seg[0]).replace("-->", ""))
        .join("")
        .trim()
    : (node.k2 ?? []).map(text).join("").trim();

/**
 * Soort etalage en een eventueel resultaat. Enkel echte, op de site gekende resultaten; geen verzonnen cijfers.
 * Ay Gold heeft (nog) geen gekend resultaat.
 */
const META: Record<string, { kind: EtalageKind; result?: string }> = {
  "project-2": { kind: "Klantcase", result: "Eerste resultaat op “taxi bornem”" },
  "project-3": { kind: "Klantcase" },
  "project-4": { kind: "Voorbeeld" },
  "project-5": { kind: "Voorbeeld" },
};

/** Etalage 2 t/m 5: tekst en punten uit de Figma-lagen (data/etalage-N.json), beeld uit VISUALS. */
export function DataSlide({ data: source, id }: { data: EtalageData; id: string }) {
  const visual = VISUALS[id];
  const data = visual ? withVisual(source, visual) : source;
  const Visual = visual?.Visual;
  // Slot = [label, primaire knop, tekstlink] in Figma.
  const [, primaryNode] = data.slot.k2 ?? [];
  const { kind, result } = META[id] ?? { kind: "Voorbeeld" };
  const primary: SlotAction = {
    label: primaryNode ? text(primaryNode) : "",
    href: LINKS[id] ?? "/projecten",
  };
  return (
    <Shell>
      <DataMobileSlide
        data={data}
        visual={Visual && <Visual />}
        primary={primary}
        kind={kind}
        result={result}
      />
    </Shell>
  );
}
