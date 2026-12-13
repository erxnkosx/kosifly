import { srcSet } from "@/lib/responsive";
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
          srcSet={srcSet("/images/projects/taxi-desktop.webp")}
          sizes="(max-width: 760px) 80vw, 540px"
          alt="De website van Taxi Bornem op een laptop"
          width={2509}
          height={1552}
          fetchPriority="high"
        />
        <img
          className="shv-web-phone"
          src="/images/projects/taxi-mobiel.webp"
          srcSet={srcSet("/images/projects/taxi-mobiel.webp")}
          sizes="(max-width: 760px) 25vw, 170px"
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
        {...(l.key === "desk" ? { width: 408, height: 408 } : { width: 269, height: 269 })}
        className="shv-apps-glow"
        src={`/figma/tools/gloed${l.suffix}.svg`}
        alt=""
        style={{ left: x(l.glow[0]), top: y(l.glow[1]), width: x(l.glow[2]) }}
      />
      {l.lines.map((n) => (
        <img
          key={n.name}
          width={Math.round(n.w)}
          height={Math.round(n.h)}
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
          width="6"
          height="6"
          key={`${px}-${py}`}
          className="shv-apps-point"
          src="/figma/tools/punt.svg"
          alt=""
          style={{ left: x(px), top: y(py), width: x(6) }}
        />
      ))}
      <img
        {...(l.key === "desk" ? { width: 250, height: 250 } : { width: 192, height: 192 })}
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

/* ───────────── Lokale SEO: een zoekopdracht vindt jouw speld in de regio (Figma 159:5, gsm 160:3) ─────────────
 * Maten in Figma-pixels; de gsm-opstelling gebruikt de waarden van desktop × 0,8 via --u in de CSS. */
type Box = [number, number, number, number];
/** Breedte en hoogte als attributen, zodat de browser de plaats al kent voor het beeld geladen is. */
const dims = ([, , w, h]: Box) => ({ width: Math.round(w), height: Math.round(h) });
type RegioLayout = {
  key: "desk" | "gsm";
  suffix: string;
  w: number;
  h: number;
  glow: Box;
  rings: Box[];
  lines: [string, number, number, number, number][];
  search: [number, number];
  places: [string, number, number][];
  shadow: Box;
  pin: Box;
  result: [number, number];
};
const REGIO: RegioLayout[] = [
  {
    key: "desk",
    suffix: "",
    w: 700,
    h: 480,
    glow: [142.75, 14.75, 494.5, 494.5],
    rings: [
      [320, 192, 140, 140],
      [250, 122, 280, 280],
      [175, 47, 430, 430],
    ],
    lines: [
      ["boom", 404, 248, 186, 54],
      ["bornem", 404, 161, 156, 87],
      ["willebroek", 176, 248, 200, 74],
      ["puurs", 173, 172, 203, 76],
      ["zoek", 390, 45, 0, 173],
    ],
    search: [299.75, 0],
    places: [
      ["Puurs", 70, 150],
      ["Willebroek", 40, 300],
      ["Bornem", 560, 140],
      ["Boom", 590, 280],
    ],
    shadow: [362, 286, 56, 24],
    pin: [331, 204, 118, 136],
    result: [420, 392],
  },
  {
    key: "gsm",
    suffix: "-gsm",
    w: 350,
    h: 360,
    glow: [14, 17, 322, 322],
    rings: [
      [125, 128, 100, 100],
      [80, 83, 190, 190],
      [35, 38, 280, 280],
    ],
    lines: [
      ["boom", 186.2, 166.8, 79.8, 73],
      ["bornem", 186.2, 94.8, 59.8, 72],
      ["willebroek", 108.8, 166.8, 55, 89],
      ["puurs", 82.8, 105.8, 81, 61],
      ["zoek", 175, 36.2, 0, 106.6],
    ],
    search: [102.55, 0],
    places: [
      ["Puurs", 0, 88],
      ["Willebroek", 0, 238],
      ["Bornem", 246, 78],
      ["Boom", 266, 222],
    ],
    shadow: [151.4, 196, 47.2, 21.6],
    pin: [121.8, 128.4, 106.4, 120.8],
    result: [62.7, 300],
  },
];

function RegioStage({ l }: { l: RegioLayout }) {
  const x = (v: number) => `${(v / l.w) * 100}%`;
  const y = (v: number) => `${(v / l.h) * 100}%`;
  const box = ([bx, by, bw, bh]: Box) => ({ left: x(bx), top: y(by), width: x(bw), height: y(bh) });
  const pad = 0.7; // de lijnen in Figma steken 0,7 px buiten hun kader (dikte van de stippellijn)
  return (
    <div
      className={`shv-regio-stage shv-regio-${l.key}`}
      style={{ aspectRatio: `${l.w} / ${l.h}` }}
    >
      <img src={`/figma/regio/gloed${l.suffix}.svg`} alt="" {...dims(l.glow)} style={box(l.glow)} />
      {l.rings.map((r, i) => (
        <img
          key={i}
          src={`/figma/regio/straal-${i + 1}${l.suffix}.${i === 2 ? "png" : "svg"}`}
          alt=""
          {...dims(r)}
          style={box(r)}
        />
      ))}
      {l.lines.map(([name, lx, ly, lw, lh]) => (
        <img
          key={name}
          src={`/figma/regio/lijn-${name}${l.suffix}.svg`}
          alt=""
          {...dims([lx - pad, ly - pad, lw + 2 * pad, lh + 2 * pad])}
          style={box([lx - pad, ly - pad, lw + 2 * pad, lh + 2 * pad])}
        />
      ))}
      <span className="shv-regio-search" style={{ left: x(l.search[0]), top: y(l.search[1]) }}>
        <img src="/figma/regio/zoek.svg" alt="" width={18} height={18} />
        taxi bornem
        <i />
      </span>
      {l.places.map(([name, px, py]) => (
        <span
          key={name}
          className={"shv-regio-place" + (name === "Bornem" ? " is-on" : "")}
          style={{ left: x(px), top: y(py) }}
        >
          <i>
            <img src="/figma/regio/pin.svg" alt="" width={16} height={16} />
          </i>
          {name}
        </span>
      ))}
      <img
        src={`/figma/regio/schaduw${l.suffix}.svg`}
        alt=""
        {...dims(l.shadow)}
        style={box(l.shadow)}
      />
      <img src={`/figma/regio/speld${l.suffix}.svg`} alt="" {...dims(l.pin)} style={box(l.pin)} />
      <span className="shv-regio-result" style={{ left: x(l.result[0]), top: y(l.result[1]) }}>
        <b>1</b>
        <span>
          <strong>Gevonden op “taxi bornem”</strong>
          <small>
            <em>★★★★★</em> 4,9
          </small>
        </span>
      </span>
    </div>
  );
}

function LokaleSeoVisual() {
  return (
    <div className="shv shv-regio" aria-hidden="true">
      {REGIO.map((l) => (
        <RegioStage key={l.key} l={l} />
      ))}
    </div>
  );
}

/* ───────────── AI & automatisaties: een offerteaanvraag loopt vanzelf door vier stappen (Figma 173:883, gsm 173:1766) ─────────────
 * Kaartjes in Figma-pixels; de inhoud schaalt via --u (gsm = desktop × 0,86). */
const AI_STEPS = [
  {
    icon: "mail",
    title: "Nieuwe offerteaanvraag",
    text: "Carport · via je website",
    time: "09:12",
  },
  {
    icon: "user",
    title: "Klant in je CRM gezet",
    text: "Naam, adres en vraag ingevuld",
    time: "0:02",
  },
  { icon: "file", title: "Offerte opgemaakt", text: "Op basis van jouw prijslijst", time: "0:08" },
  {
    icon: "send",
    title: "Verstuurd + opvolging gepland",
    text: "Herinnering na 3 dagen",
    time: "0:12",
  },
];
type AiLayout = {
  key: "desk" | "gsm";
  suffix: string;
  w: number;
  h: number;
  glow: Box;
  card: [number, number]; // breedte, hoogte van een stapkaartje
  steps: [number, number][];
  lines: Box[];
  points: [number, number][];
  stat: [number, number];
  live?: [number, number];
};
const AI_LAYOUTS: AiLayout[] = [
  {
    key: "desk",
    suffix: "",
    w: 700,
    h: 480,
    glow: [110, -20, 520, 520],
    card: [352, 60],
    steps: [
      [30, 44],
      [114, 144],
      [198, 244],
      [282, 344],
    ],
    lines: [
      [59.3, 104, 54.7, 70.7],
      [143.3, 204, 54.7, 70.7],
      [227.3, 304, 54.7, 70.7],
    ],
    points: [
      [110, 171],
      [194, 271],
      [278, 371],
    ],
    stat: [470, 20],
    live: [30, 410],
  },
  {
    key: "gsm",
    suffix: "-gsm",
    w: 350,
    h: 440,
    glow: [5, 80, 340, 340],
    card: [300, 60],
    steps: [
      [0, 128],
      [16, 208],
      [32, 288],
      [48, 368],
    ],
    lines: [
      [25.1, 188, 17.4, 20],
      [41.1, 268, 17.4, 20],
      [57.1, 348, 17.4, 20],
    ],
    points: [],
    stat: [169.84, 0],
  },
];

function AiStage({ l }: { l: AiLayout }) {
  const x = (v: number) => `${(v / l.w) * 100}%`;
  const y = (v: number) => `${(v / l.h) * 100}%`;
  const box = ([bx, by, bw, bh]: Box) => ({ left: x(bx), top: y(by), width: x(bw), height: y(bh) });
  return (
    <div className={`shv-ai-stage shv-ai-${l.key}`} style={{ aspectRatio: `${l.w} / ${l.h}` }}>
      <img
        src={`/figma/aanvraag/gloed${l.suffix}.svg`}
        alt=""
        {...dims(l.glow)}
        style={box(l.glow)}
      />
      {l.lines.map((b, i) => (
        <img
          key={i}
          src={`/figma/aanvraag/lijn${l.suffix}.svg`}
          alt=""
          {...dims(b)}
          style={box(b)}
        />
      ))}
      {l.points.map(([px, py]) => (
        <img
          width="6"
          height="6"
          key={px}
          src="/figma/aanvraag/punt.svg"
          alt=""
          style={box([px, py, 6, 6])}
        />
      ))}
      {AI_STEPS.map((s, i) => {
        const last = i === AI_STEPS.length - 1;
        return (
          <span
            key={s.icon}
            className={"shv-ai-step" + (last ? " is-on" : "")}
            style={box([l.steps[i][0], l.steps[i][1], l.card[0], l.card[1]])}
          >
            <i>
              <img src={`/figma/aanvraag/${s.icon}.svg`} alt="" width={17} height={17} />
            </i>
            <span>
              <strong>{s.title}</strong>
              <small>{s.text}</small>
            </span>
            <em>
              {i > 0 && (
                <img
                  src={`/figma/aanvraag/${last ? "vink-blauw" : "vink"}.svg`}
                  alt=""
                  width={12}
                  height={12}
                />
              )}
              {s.time}
            </em>
          </span>
        );
      })}
      <span className="shv-ai-stat" style={{ left: x(l.stat[0]), top: y(l.stat[1]) }}>
        <small>Per aanvraag</small>
        <span>
          <s>25 min</s> <b>→</b> <strong>12 sec</strong>
        </span>
        <small>Zonder dat jij iets overtypt.</small>
      </span>
      {l.live && (
        <span className="shv-ai-live" style={{ left: x(l.live[0]), top: y(l.live[1]) }}>
          <img src="/figma/aanvraag/live.svg" alt="" width={24} height={24} />
          Draait 24/7, ook als jij slaapt
        </span>
      )}
    </div>
  );
}

function AiVisual() {
  return (
    <div className="shv shv-ai" aria-hidden="true">
      {AI_LAYOUTS.map((l) => (
        <AiStage key={l.key} l={l} />
      ))}
    </div>
  );
}

/* ───────────── Onderhoud & hosting: je site wordt bewaakt (Figma 179:1164, gsm 179:2308) ─────────────
 * Een schild in het midden, met stippellijnen naar de adresbalk en de vier taken; de gsm is desktop × 0,8. */
type SchildLayout = {
  key: "desk" | "gsm";
  suffix: string;
  w: number;
  h: number;
  glow: Box;
  rings: Box[];
  lines: [string, number, number, number, number][];
  address: [number, number];
  tasks: [string, string, number, number][];
  shadow: Box;
  shield: Box;
  status: [number, number];
};
const SCHILD: SchildLayout[] = [
  {
    key: "desk",
    suffix: "",
    w: 700,
    h: 480,
    glow: [142.75, 14.75, 494.5, 494.5],
    rings: [
      [320, 192, 140, 140],
      [250, 122, 280, 280],
      [175, 47, 430, 430],
    ],
    lines: [
      ["beveiliging", 404, 248, 152, 54],
      ["backup", 404, 161, 156, 87],
      ["monitoring", 176, 248, 200, 74],
      ["updates", 173, 172, 203, 76],
      ["adres", 390, 45, 0, 173],
    ],
    address: [299.75, 0],
    tasks: [
      ["Updates", "refresh", 70, 150],
      ["Monitoring", "activity", 40, 300],
      ["Back-up", "backup", 560, 140],
      ["Beveiliging", "slot", 556, 280],
    ],
    shadow: [362, 286, 56, 24],
    shield: [332, 205, 116, 130],
    status: [396, 392],
  },
  {
    key: "gsm",
    suffix: "-gsm",
    w: 350,
    h: 360,
    glow: [14, 17, 322, 322],
    rings: [
      [125, 128, 100, 100],
      [80, 83, 190, 190],
      [35, 38, 280, 280],
    ],
    lines: [
      ["beveiliging", 186.2, 166.8, 65.8, 73],
      ["backup", 186.2, 94.8, 59.8, 72],
      ["monitoring", 108.8, 166.8, 55, 89],
      ["updates", 82.8, 105.8, 81, 61],
      ["adres", 175, 36.2, 0, 106.6],
    ],
    address: [102.55, 0],
    tasks: [
      ["Updates", "refresh", 0, 88],
      ["Monitoring", "activity", 0, 238],
      ["Back-up", "backup", 246, 78],
      ["Beveiliging", "slot", 252, 222],
    ],
    shadow: [151.4, 196, 47.2, 21.6],
    shield: [122.6, 129.2, 104.8, 116],
    status: [62.7, 300],
  },
];

function SchildStage({ l }: { l: SchildLayout }) {
  const x = (v: number) => `${(v / l.w) * 100}%`;
  const y = (v: number) => `${(v / l.h) * 100}%`;
  const box = ([bx, by, bw, bh]: Box) => ({ left: x(bx), top: y(by), width: x(bw), height: y(bh) });
  const pad = 0.7; // de stippellijnen steken 0,7 px buiten hun kader
  return (
    <div
      className={`shv-schild-stage shv-schild-${l.key}`}
      style={{ aspectRatio: `${l.w} / ${l.h}` }}
    >
      <img
        src={`/figma/schild/gloed${l.suffix}.svg`}
        alt=""
        {...dims(l.glow)}
        style={box(l.glow)}
      />
      {l.rings.map((r, i) => (
        <img
          key={i}
          src={
            i === 2
              ? `/figma/regio/straal-3${l.suffix}.png`
              : `/figma/schild/straal-${i + 1}${l.suffix}.svg`
          }
          alt=""
          {...dims(r)}
          style={box(r)}
        />
      ))}
      {l.lines.map(([name, lx, ly, lw, lh]) => (
        <img
          key={name}
          src={`/figma/schild/lijn-${name}${l.suffix}.svg`}
          alt=""
          {...dims([lx - pad, ly - pad, lw + 2 * pad, lh + 2 * pad])}
          style={box([lx - pad, ly - pad, lw + 2 * pad, lh + 2 * pad])}
        />
      ))}
      <span className="shv-schild-address" style={{ left: x(l.address[0]), top: y(l.address[1]) }}>
        <img src="/figma/schild/slot-groen.svg" alt="" width={18} height={18} />
        jouwbedrijf.be
      </span>
      {l.tasks.map(([name, icon, tx, ty]) => (
        <span
          key={name}
          className={"shv-schild-task" + (name === "Back-up" ? " is-on" : "")}
          style={{ left: x(tx), top: y(ty) }}
        >
          <i>
            <img src={`/figma/schild/${icon}.svg`} alt="" width={16} height={16} />
          </i>
          {name}
        </span>
      ))}
      <img
        src={`/figma/schild/schaduw${l.suffix}.svg`}
        alt=""
        {...dims(l.shadow)}
        style={box(l.shadow)}
      />
      <img
        src={`/figma/schild/schild${l.suffix}.svg`}
        alt=""
        {...dims(l.shield)}
        style={box(l.shield)}
      />
      <span className="shv-schild-status" style={{ left: x(l.status[0]), top: y(l.status[1]) }}>
        <i>
          <img src="/figma/schild/vink.svg" alt="" width={20} height={20} />
        </i>
        <span>
          <strong>Alles in orde · 99,98 % online</strong>
          <small>
            <img src="/figma/schild/punt.svg" alt="" width={8} height={8} />
            Laatste controle <span>vandaag, 03:00</span>
          </small>
        </span>
      </span>
    </div>
  );
}

function OnderhoudVisual() {
  return (
    <div className="shv shv-schild" aria-hidden="true">
      {SCHILD.map((l) => (
        <SchildStage key={l.key} l={l} />
      ))}
    </div>
  );
}

export function ServiceHeroVisual({ slug }: { slug: ServiceSlug }) {
  if (slug === "webdesign") return <WebdesignVisual />;
  if (slug === "web-apps") return <WebAppsVisual />;
  if (slug === "lokale-seo") return <LokaleSeoVisual />;
  if (slug === "ai-automatisaties") return <AiVisual />;
  if (slug === "onderhoud-hosting") return <OnderhoudVisual />;
  return null;
}

/** Of een dienst al een eigen herobeeld heeft (dan krijgt de hero twee kolommen). */
export function hasServiceHeroVisual(slug: ServiceSlug) {
  return (
    slug === "webdesign" ||
    slug === "web-apps" ||
    slug === "lokale-seo" ||
    slug === "ai-automatisaties" ||
    slug === "onderhoud-hosting"
  );
}
