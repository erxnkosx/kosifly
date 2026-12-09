import type { ComponentType } from "react";
import { mockupScenes } from "./art/MockupScenes";
import { screenScenes } from "./art/ScreenScene";
import { PrimeDesktopScene } from "./art/PrimeDesktopScene";
import { PrimeInspectionScene } from "./art/PrimeInspectionScene";
import { PrimeMobileScene } from "./art/PrimeMobileScene";
import { TaxiBookingScene } from "./art/TaxiBookingScene";
import { TaxiMailScene } from "./art/TaxiMailScene";
import { TaxiSearchScene } from "./art/TaxiSearchScene";

type CaseScenes = {
  /** Bovenaan de casepagina en bij "Volgende case" (dan met `lazy`). */
  hero: ComponentType<{ lazy?: boolean }>;
  /** Op de projectkaart. */
  card: ComponentType;
  /** Eén beeld per stap uit project.steps, in dezelfde volgorde. */
  steps: ComponentType[];
};

// Hero, projectkaart en "Volgende case" tonen altijd de laptop-, gsm- of monitormockup uit de
// Instagram-posts (Canva), bijgesneden in public/images/projects.
const taxi = mockupScenes({
  desktop: "/images/projects/taxi-desktop.webp",
  phone: "/images/projects/taxi-mobiel.webp",
  device: "laptop",
  label: "PERSONENVERVOER  ·  LIVE",
});
const primelabs = mockupScenes({
  desktop: "/images/projects/primelabs-desktop.webp",
  phone: "/images/projects/primelabs-mobiel.webp",
  device: "laptop",
  label: "DRONE-INSPECTIES  ·  WEBSITE",
});

/** Beelden per case (slug uit lib/projects.ts). */
export const caseScenes: Record<string, CaseScenes> = {
  // De stappen van de uitgebreide cases tonen wat er gebouwd is (formulier, mail, zoekresultaat ...).
  "taxi-bornem": { ...taxi, steps: [TaxiBookingScene, TaxiMailScene, TaxiSearchScene] },
  primelabs: { ...primelabs, steps: [PrimeDesktopScene, PrimeInspectionScene, PrimeMobileScene] },
  vteck: mockupScenes({
    desktop: "/images/projects/vteck-desktop.webp",
    phone: "/images/projects/vteck-mobiel.webp",
    device: "laptop",
    label: "VERANDA'S  ·  WEBSITE",
  }),
  "bloem-en-belofte": mockupScenes({
    desktop: "/images/projects/bloem-belofte-desktop.webp",
    phone: "/images/projects/bloem-belofte-mobiel.webp",
    device: "laptop",
    label: "DECORATIE  ·  WEBSITE",
  }),
  futsalytix: mockupScenes({
    desktop: "/images/projects/futsalytix-desktop.webp",
    phone: "/images/projects/futsalytix-mobiel.webp",
    device: "laptop",
    label: "SPORTTECH  ·  WEBSITE",
  }),
  "ay-gold": mockupScenes({
    desktop: "/images/projects/aygold-desktop.webp",
    device: "monitor",
    // Close-up van het blok "Per categorie" voor de tweede stap.
    closeUp: { x: 0.2, y: 0.11, width: 0.785 },
    label: "JUWELIER  ·  MAATWERKSOFTWARE",
  }),
  // Gerichte cases ("{slug}/{feature.slug}"): het onderdeel op laptop en gsm, en per stap het scherm uit Figma.
  "vteck/visualiser": {
    ...mockupScenes({
      desktop: "/images/projects/vteck-visualiser-desktop.webp",
      phone: "/images/projects/vteck-visualiser-mobiel.webp",
      device: "laptop",
      label: "VERANDA'S  ·  3D-VISUALISER",
    }),
    steps: screenScenes([
      "/images/projects/vteck-visualiser-foto.webp",
      "/images/projects/vteck-visualiser-plaatsen.webp",
      "/images/projects/vteck-visualiser-resultaat.webp",
      "/images/projects/vteck-visualiser-offerte.webp",
    ]),
  },
  "bloem-en-belofte/decor-studio": {
    ...mockupScenes({
      desktop: "/images/projects/bloem-belofte-studio-desktop.webp",
      phone: "/images/projects/bloem-belofte-studio-mobiel.webp",
      device: "laptop",
      label: "DECORATIE  ·  DECOR STUDIO",
    }),
    steps: screenScenes([
      "/images/projects/bloem-belofte-studio-ruimte.webp",
      "/images/projects/bloem-belofte-studio-samenstellen.webp",
      "/images/projects/bloem-belofte-studio-ai.webp",
      "/images/projects/bloem-belofte-studio-offerte.webp",
    ]),
  },
};
