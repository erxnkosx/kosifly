import { CaseArtwork, websiteVisual } from "@/components/cases/CaseVisuals";
import { MobileSlide } from "./MobileSlide";
import {
  Anchor,
  anchorAt,
  Callout,
  etalageY,
  lineStart,
  Shell,
  Slot,
  TitleRow,
  VisualBox,
} from "./Shell";

/** Etalage 1 (Taxi Bornem): de Canva-mockups van laptop en gsm, met de uitleg links en rechts. */
const callouts = [
  {
    n: 1,
    x: 114,
    y: 353,
    t: "Een belofte in vijf seconden",
    d: "Je ziet meteen wat Taxi Bornem doet en waar.",
  },
  {
    n: 2,
    x: 114,
    y: 613,
    t: "Rit boeken in één klik",
    d: "De knop staat bovenaan en is altijd in beeld.",
  },
  {
    n: 3,
    x: 1490,
    y: 353,
    t: "Gemaakt voor de gsm",
    d: "Want daar zoeken de meeste klanten een taxi.",
  },
  { n: 4, x: 1490, y: 622, t: "WhatsApp met één tik", d: "Voor wie liever een berichtje stuurt." },
];
/**
 * De bolletjes staan op wat het kader uitlegt (punten in het toestellenvak, 920 × 560): de kop en de knoppen in
 * de hero van de laptop, "Boek uw rit" en de WhatsApp-knop op de gsm.
 */
const points = [
  [100, 264],
  [100, 372],
  [822, 148],
  [860, 476],
] as const;
const anchors = points.map(anchorAt);
/** Midden van het kader in Figma-maten (zie Callout): boven op 400, onder op 660. */
const centerY = (c: (typeof callouts)[number]) => (c.y < 500 ? 400 : 660);
/** Lijn vanaf de rand van het uitlegkader naar het midden van het bolletje. */
const lines = callouts.map((c, i) => {
  const [ax, ay] = anchors[i].map((v) => v + 6);
  const [sx, kx] = lineStart(c.x < 960);
  const y = etalageY(centerY(c));
  return `M${sx} ${y.toFixed(1)}H${kx}L${ax.toFixed(1)} ${ay.toFixed(1)}`;
});

export function Slide1() {
  return (
    <Shell
      id="taxi-bornem"
      kind="Klantcase"
      mobile={
        <MobileSlide
          kind="Klantcase"
          title={
            <>
              Zo ziet een site eruit die <span className="etalage-accent">verkoopt</span>.
            </>
          }
          intro="Taxi Bornem, gebouwd door W3BVISION. Dit zit erin."
          visual={<CaseArtwork visual={websiteVisual} label="Taxi Bornem op laptop en gsm" />}
          points={callouts.map((c) => ({ title: c.t, text: c.d }))}
          primary={{ label: "Bekijk de case", href: "/projecten/taxi-bornem" }}
        />
      }
    >
      <TitleRow>
        <h2 className="m-0 whitespace-nowrap font-manrope text-[64px] font-extrabold leading-[0] tracking-[-0.5568px] text-white">
          <span className="leading-[76px]">Zo ziet een site eruit die </span>
          <span className="etalage-accent leading-[76px]">verkoopt</span>
          <span className="leading-[76px]">.</span>
        </h2>
      </TitleRow>
      <p className="absolute left-[747.5px] top-[210px] whitespace-nowrap font-manrope text-[20px] font-normal leading-[30px] text-white/70">
        Taxi Bornem, gebouwd door W3BVISION. Dit zit erin.
      </p>

      <VisualBox label="Taxi Bornem op laptop en gsm">
        <websiteVisual.Visual />
      </VisualBox>

      {/* Boven de toestellen: de lijnen lopen tot op het scherm. De donkere rand houdt ze zichtbaar op wit. */}
      <svg
        className="absolute left-0 top-0 z-[1]"
        width="1920"
        height="1120"
        viewBox="0 0 1920 1120"
        fill="none"
        aria-hidden
      >
        {lines.map((d) => (
          <g key={d} strokeLinejoin="round">
            <path d={d} stroke="#4a0318" strokeOpacity="0.9" strokeWidth="4.5" />
            <path d={d} stroke="white" strokeOpacity="0.7" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
      {anchors.map(([x, y]) => (
        <Anchor key={x + "-" + y} x={x} y={y} />
      ))}

      {callouts.map((c) => (
        <Callout
          key={c.n}
          n={c.n}
          title={c.t}
          text={c.d}
          x={c.x}
          // Midden van het kader = begin van de verbindingslijn (zie `lines`).
          centerY={centerY(c)}
        />
      ))}

      <Slot
        primary={{ label: "Bekijk de case", href: "/projecten/taxi-bornem" }}
        secondary={{ label: "Alle cases", href: "/projecten" }}
      />
    </Shell>
  );
}
