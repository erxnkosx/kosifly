import type { ServiceSlug } from "@/lib/services";

/*
 * Beeld rechts in de hero van een dienstpagina (Figma, pagina Diensten). Elke dienst krijgt zijn eigen
 * beeld; een dienst zonder beeld houdt de gecentreerde hero met één rij pillen (zie ServicePage).
 */

/** Webdesign (Figma 126:1053 en gsm 127:1007): de laptop en gsm van Taxi Bornem met twee resultaten. */
function WebdesignVisual() {
  return (
    <div className="shv shv-web">
      <div className="shv-web-stage">
        <span className="shv-web-glow" aria-hidden="true" />
        {/* Zelfde schermen als de etalage en de case, in hoge resolutie. */}
        <img
          className="shv-web-laptop"
          src="/images/projects/taxi-desktop.webp"
          alt="De website van Taxi Bornem op een laptop"
          width={2509}
          height={1552}
          fetchPriority="high"
        />
        <img
          className="shv-web-phone"
          src="/images/projects/taxi-mobiel.webp"
          alt="Het reservatieformulier van Taxi Bornem op een gsm"
          width={712}
          height={1452}
        />
      </div>
      <ul className="shv-results" aria-label="Resultaten voor Taxi Bornem">
        <li className="shv-result shv-result-google">
          <strong>4,9 / 5</strong>
          <span>Google-score · 50+ reviews</span>
        </li>
        <li className="shv-result shv-result-online">
          <strong>24/7</strong>
          <span>online een rit aanvragen</span>
        </li>
      </ul>
    </div>
  );
}

/*
 * Web apps & maatwerk (Figma 139:5, canvas 700 × 460; gsm 140:3, canvas 350 × 300): losse tools die via
 * lijnen samenkomen in de W3-tegel. Op de gsm heeft Figma een eigen schikking en eigen lijnen.
 * Posities in procenten van het canvas, zodat het beeld meeschaalt.
 */
type Line = { name: string; x: number; y: number; w: number; h: number; px: number; py: number };
type Tool = { name: string; icon: string; x: number; y: number; w: number; h: number; rot: number };
type Layout = {
  key: "desk" | "gsm";
  w: number;
  h: number;
  suffix: string;
  glow: [number, number, number];
  lines: Line[];
  tools: Tool[];
  points: [number, number][];
  hub: [number, number, number];
};
const TOOL_NAMES = [
  ["Mail", "mail", 4],
  ["Excel", "sheet", -3],
  ["WhatsApp", "chat", -2],
  ["Papier", "papier", 3],
  ["Boekhouding", "calc", -2.5],
] as const;
const tools = (boxes: [number, number, number, number][]): Tool[] =>
  boxes.map(([x, y, w, h], i) => ({
    name: TOOL_NAMES[i][0],
    icon: TOOL_NAMES[i][1],
    rot: TOOL_NAMES[i][2],
    x,
    y,
    w,
    h,
  }));
const LAYOUTS: Layout[] = [
  {
    key: "desk",
    w: 700,
    h: 460,
    suffix: "",
    glow: [361, 26, 408],
    lines: [
      { name: "boekhouding", x: 196, y: 248, w: 286, h: 150.7, px: 0, py: 0.5 },
      { name: "papier", x: 270, y: 239, w: 212, h: 71, px: 0, py: 1.06 },
      { name: "whatsapp", x: 138, y: 222.56, w: 344, h: 7.44, px: 0, py: 10.08 },
      { name: "excel", x: 273, y: 134.84, w: 209, h: 86.16, px: 0, py: 0.87 },
      { name: "mail", x: 125, y: 46, w: 357, h: 166, px: 0, py: 0.45 },
    ],
    tools: tools([
      [26.37, 20, 104.38, 58.92],
      [170, 103.13, 111.57, 57.63],
      [0, 191.53, 145.73, 56.99],
      [157.28, 284, 118.56, 58],
      [40, 365.63, 164.11, 59.02],
    ]),
    points: [
      [122, 43],
      [270, 131.84],
      [135, 219.56],
      [267, 307],
      [193, 395.7],
    ],
    hub: [440, 123, 250],
  },
  {
    key: "gsm",
    w: 350,
    h: 300,
    suffix: "-gsm",
    glow: [153.6, 15.6, 268.8],
    lines: [
      { name: "boekhouding", x: 143.5, y: 162, w: 90.5, h: 108.25, px: 0.83, py: 0.69 },
      { name: "papier", x: 176.5, y: 156, w: 57.5, h: 52.25, px: 1.3, py: 1.44 },
      { name: "whatsapp", x: 116.5, y: 146.25, w: 117.5, h: 3.75, px: 0.64, py: 20 },
      { name: "excel", x: 178.5, y: 84.25, w: 55.5, h: 59.75, px: 1.35, py: 1.26 },
      { name: "mail", x: 85.5, y: 22.25, w: 148.5, h: 115.75, px: 0.51, py: 0.65 },
    ],
    tools: tools([
      [2.9, 0, 88.4, 50.36],
      [92, 57.16, 94.7, 49.28],
      [0, 119.72, 123.98, 48.75],
      [81.67, 186, 100.69, 49.59],
      [12, 242, 139.31, 50.46],
    ]),
    points: [
      [82.5, 19.25],
      [175.5, 81.25],
      [113.5, 143.25],
      [173.5, 205.25],
      [140.5, 267.25],
    ],
    hub: [192, 72, 192],
  },
];

function AppsStage({ l }: { l: Layout }) {
  const x = (v: number) => `${(v / l.w) * 100}%`;
  const y = (v: number) => `${(v / l.h) * 100}%`;
  return (
    <div className={`shv-apps-stage shv-apps-${l.key}`} style={{ aspectRatio: `${l.w} / ${l.h}` }}>
      <img
        className="shv-apps-glow"
        src={`/figma/tools/gloed${l.suffix}.svg`}
        alt=""
        style={{ left: x(l.glow[0]), top: y(l.glow[1]), width: x(l.glow[2]) }}
      />
      {l.lines.map((n) => (
        <img
          key={n.name}
          className="shv-apps-line"
          src={`/figma/tools/lijn-${n.name}${l.suffix}.svg`}
          alt=""
          style={{
            left: x(n.x - (n.w * n.px) / 100),
            top: y(n.y - (n.h * n.py) / 100),
            width: x(n.w * (1 + (2 * n.px) / 100)),
            height: y(n.h * (1 + (2 * n.py) / 100)),
          }}
        />
      ))}
      {l.tools.map((t) => (
        <span
          key={t.name}
          className="shv-apps-tool"
          style={{ left: x(t.x + t.w / 2), top: y(t.y + t.h / 2), rotate: `${t.rot}deg` }}
        >
          <i>
            <img src={`/figma/tools/${t.icon}.svg`} alt="" width={18} height={18} />
          </i>
          {t.name}
        </span>
      ))}
      {l.points.map(([px, py]) => (
        <img
          key={`${px}-${py}`}
          className="shv-apps-point"
          src="/figma/tools/punt.svg"
          alt=""
          style={{ left: x(px), top: y(py), width: x(6) }}
        />
      ))}
      <img
        className="shv-apps-hub"
        src={`/figma/tools/w3-tegel${l.suffix}.svg`}
        alt=""
        style={{ left: x(l.hub[0]), top: y(l.hub[1]), width: x(l.hub[2]) }}
      />
    </div>
  );
}

function WebAppsVisual() {
  return (
    <div className="shv shv-apps" aria-hidden="true">
      {LAYOUTS.map((l) => (
        <AppsStage key={l.key} l={l} />
      ))}
    </div>
  );
}

export function ServiceHeroVisual({ slug }: { slug: ServiceSlug }) {
  if (slug === "webdesign") return <WebdesignVisual />;
  if (slug === "web-apps") return <WebAppsVisual />;
  return null;
}

/** Of een dienst al een eigen herobeeld heeft (dan krijgt de hero twee kolommen). */
export function hasServiceHeroVisual(slug: ServiceSlug) {
  return slug === "webdesign" || slug === "web-apps";
}
