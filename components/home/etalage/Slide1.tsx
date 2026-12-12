import { CaseArtwork, websiteVisual } from "@/components/cases/CaseVisuals";
import { MobileSlide } from "./MobileSlide";
import { Shell } from "./Shell";

/** Etalage 1 (Taxi Bornem): de Canva-mockups van laptop en gsm met vier punten uitleg. */
const points = [
  { title: "Een belofte in vijf seconden", text: "Je ziet meteen wat Taxi Bornem doet en waar." },
  { title: "Rit boeken in één klik", text: "De knop staat bovenaan en is altijd in beeld." },
  { title: "Gemaakt voor de gsm", text: "Want daar zoeken de meeste klanten een taxi." },
  { title: "WhatsApp met één tik", text: "Voor wie liever een berichtje stuurt." },
];

export function Slide1() {
  return (
    <Shell>
      <MobileSlide
        kind="Klantcase"
        title={
          <>
            Zo ziet een site eruit die <span className="etalage-accent">verkoopt</span>
            <span className="accent">.</span>
          </>
        }
        intro="Taxi Bornem, gebouwd door W3BVISION. Dit zit erin."
        visual={<CaseArtwork visual={websiteVisual} label="Taxi Bornem op laptop en gsm" />}
        points={points}
        primary={{ label: "Bekijk de case", href: "/projecten/taxi-bornem" }}
      />
    </Shell>
  );
}
