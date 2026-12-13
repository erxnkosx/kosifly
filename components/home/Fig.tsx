import type { CSSProperties, ReactNode } from "react";

/** Rendert een uit Figma geserialiseerde laag-boom (zie tools/figgen.py) als absoluut gepositioneerde HTML. */
export type FigNode = {
  t: string;
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  o?: number;
  s?: (string | number)[][];
  a?: string;
  ar?: number;
  f?: string[];
  n?: string;
  k?: [string, number, number];
  c?: number | number[];
  e?: (string | number)[][];
  cl?: number;
  vb?: string;
  v?: string;
  k2?: FigNode[];
};

const WEIGHT: Record<string, number> = {
  ExtraLight: 200,
  Light: 300,
  Regular: 400,
  Medium: 500,
  "Semi Bold": 600,
  SemiBold: 600,
  Bold: 700,
  "Extra Bold": 800,
  ExtraBold: 800,
  Black: 900,
};
const FAMILY: Record<string, string> = {
  Inter: "var(--font-inter)",
  Manrope: "var(--font-manrope)",
  Orbitron: "var(--font-orbitron)",
  Michroma: "var(--font-michroma)",
  Geist: "var(--font-geist)",
};
const IMAGES: Record<string, string> = {
  Foto: "url(/images/taxi-foto.jpg)",
  "Google-resultaat": "url(/images/taxi-bornem-google-v3-1600w.webp)",
};
const ALIGN: Record<string, CSSProperties["textAlign"]> = {
  L: "left",
  C: "center",
  R: "right",
  J: "justify",
};

// These exported illustrations are used only in the homepage showcase.
// Map their original accent palette at render time, preserving the Figma source data.
const ACCENT_RGB = new Set([
  "232,51,79",
  "126,12,30",
  "242,74,99",
  "130,0,18",
  "153,5,20",
  "153,38,51",
]);
const NEUTRAL_RGB = new Map([
  ["255,191,204", "#e6e6e6"],
  ["255,245,246", "#fafafa"],
  ["254,240,242", "#f5f5f5"],
  ["255,240,242", "#f5f5f5"],
  ["246,217,221", "#e6e6e6"],
]);
function homePaint(value: string): string {
  return value
    .replace(/#(?:e8334f|f24a63)\b/gi, "var(--home-accent)")
    .replace(
      /rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g,
      (original, r, g, b, alpha) => {
        const rgb = `${r},${g},${b}`;
        if (ACCENT_RGB.has(rgb)) return alpha ? `rgba(155,16,39,${alpha})` : "var(--home-accent)";
        return NEUTRAL_RGB.get(rgb) ?? original;
      },
    );
}

function boxStyle(n: FigNode): CSSProperties {
  const st: CSSProperties = { position: "absolute", left: n.x, top: n.y, width: n.w, height: n.h };
  if (n.r) {
    st.transform = `rotate(${n.r}deg)`;
    st.transformOrigin = "0 0";
  }
  if (n.o !== undefined) st.opacity = n.o;
  if (n.f) {
    st.backgroundImage = n.f
      .map((l) =>
        l === "IMG"
          ? (IMAGES[n.n ?? ""] ?? "none")
          : l.startsWith("linear-gradient") || l.startsWith("radial-gradient")
            ? homePaint(l)
            : `linear-gradient(${homePaint(l)},${homePaint(l)})`,
      )
      .join(",");
    st.backgroundSize = n.f.map((l) => (l === "IMG" ? "cover" : "auto")).join(",");
    st.backgroundPosition = "center";
    st.backgroundRepeat = "no-repeat";
  }
  if (n.k) {
    st.border = `${n.k[1]}px ${n.k[2] ? "dashed" : "solid"} ${homePaint(n.k[0])}`;
    st.boxSizing = "border-box";
  }
  if (n.c !== undefined)
    st.borderRadius =
      n.c === 9999 ? "50%" : Array.isArray(n.c) ? n.c.map((v) => v + "px").join(" ") : n.c;
  if (n.e) {
    const sh: string[] = [];
    const fl: string[] = [];
    const bf: string[] = [];
    for (const e of n.e) {
      if (e[0] === "d")
        sh.push(`${e[1]}px ${e[2]}px ${e[3]}px ${e[4]}px ${homePaint(String(e[5]))}`);
      else if (e[0] === "i")
        sh.push(`inset ${e[1]}px ${e[2]}px ${e[3]}px ${e[4]}px ${homePaint(String(e[5]))}`);
      else if (e[0] === "b") fl.push(`blur(${(e[1] as number) / 2}px)`);
      else if (e[0] === "g") bf.push(`blur(${(e[1] as number) / 2}px)`);
    }
    if (sh.length) st.boxShadow = sh.join(",");
    if (fl.length) st.filter = fl.join(" ");
    if (bf.length) {
      st.backdropFilter = bf.join(" ");
      st.WebkitBackdropFilter = bf.join(" ");
    }
  }
  if (n.cl) st.overflow = "hidden";
  return st;
}

/**
 * `as`: element voor een tekstlaag, bv. "h2" voor de titel van een etalage.
 * `flow`: tekstlaag in de normale flow (zonder positie en breedte uit Figma), bv. in een flexrij.
 */
export function Fig({
  node,
  as: Tag = "div",
  flow = false,
}: {
  node: FigNode;
  as?: "div" | "h2";
  flow?: boolean;
}): ReactNode {
  if (node.t === "G")
    return (
      <>
        {node.k2?.map((c, i) => (
          <Fig key={i} node={c} />
        ))}
      </>
    );
  if (node.t === "V")
    return (
      <svg
        fill="none"
        style={{
          position: "absolute",
          left: node.x,
          top: node.y,
          width: node.w,
          height: node.h,
          overflow: "visible",
        }}
        viewBox={node.vb}
        dangerouslySetInnerHTML={{ __html: homePaint(node.v ?? "") }}
      />
    );
  if (node.t === "T") {
    const st: CSSProperties = {
      position: "absolute",
      left: node.x,
      top: node.y,
      width: node.w,
      textAlign: ALIGN[node.a ?? "L"],
      lineHeight: 0,
      whiteSpace: node.ar ? "pre" : "pre-wrap",
      wordBreak: "break-word",
    };
    if (!node.ar) st.height = node.h;
    if (node.r) {
      st.transform = `rotate(${node.r}deg)`;
      st.transformOrigin = "0 0";
    }
    if (node.o !== undefined) st.opacity = node.o;
    if (Tag !== "div") st.margin = 0;
    if (flow) {
      st.position = "relative";
      delete st.left;
      delete st.top;
      delete st.width;
    }
    return (
      <Tag style={st}>
        {node.s?.map((s, i) => (
          <span
            key={i}
            className={typeof s[9] === "string" ? s[9] : undefined}
            style={{
              fontFamily: FAMILY[s[1] as string] ?? "inherit",
              fontWeight: WEIGHT[s[2] as string] ?? 400,
              fontSize: s[3] as number,
              color: homePaint(s[4] as string),
              letterSpacing: s[5] ? `${s[5]}px` : undefined,
              lineHeight: s[6] ? `${s[6]}px` : "normal",
              textDecoration: s[7] ? "underline" : undefined,
              textTransform: s[8] ? "uppercase" : undefined,
            }}
          >
            {(s[0] as string).replace("-->", "→")}
          </span>
        ))}
      </Tag>
    );
  }
  return (
    <div style={boxStyle(node)}>
      {node.k2?.map((c, i) => (
        <Fig key={i} node={c} />
      ))}
    </div>
  );
}
