import Link from "next/link";
import aygoldEtalage from "@/data/etalage-3.json";
import { caseHref, projects } from "@/lib/projects";
import { services, serviceCtaHref, type ServiceSlug } from "@/lib/services";
import {
  aiVisual,
  ayGoldVisual,
  CaseArtwork,
  crewVisual,
  reportVisual,
  seoVisual,
  websiteVisual,
  type CaseVisual,
} from "@/components/cases/CaseVisuals";
import type { FigNode } from "@/components/home/Fig";
import type { EtalageKind } from "@/components/home/etalage/Shell";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { BtnArrow } from "@/components/ui/BtnArrow";

/*
 * Etalage per dienst (desktop en gsm): per voorbeeld een beeld, het label klantcase of voorbeeld (zoals op de
 * homepage), de toelichting en de knoppen. Teksten en voorbeeldcijfers komen uit de etalage van de homepage
 * en uit lib/projects.ts; hier staan geen nieuwe resultaten.
 */

type Point = { title: string; text: string };
type Example = {
  kind: EtalageKind;
  /** Beschrijving van het beeld voor screenreaders. */
  label: string;
  visual: CaseVisual;
  /** Echt, op de site gekend resultaat (opvallende regel onder het label). */
  result?: string;
  points?: Point[];
  /** Caseblok in plaats van punten: uitleg en andere cases van dezelfde dienst. */
  caseBlock?: { name: string; text: string; more: { name: string; meta: string; href: string }[] };
  action: string;
  href: string;
  secondary: string;
  secondaryHref: string;
};

const service = (slug: ServiceSlug) => services.find((s) => s.slug === slug)!;
const project = (slug: string) => projects.find((p) => p.slug === slug)!;

/** Tekstlagen van een Figma-node (nummer, titel en uitleg van een uitlegkader). */
const texts = (node: FigNode): string[] =>
  node.t === "T"
    ? [(node.s ?? []).map((s) => String(s[0])).join("")]
    : (node.k2 ?? []).flatMap(texts);
/** De vier toelichtingen van Ay Gold, zoals in de etalage op de homepage. */
const aygoldPoints: Point[] = (aygoldEtalage.call as unknown as FigNode[]).map((call) => {
  const [, title, text] = texts(call);
  return { title, text };
});

const taxi = project("taxi-bornem");
/** Andere websites op /projecten (filter Webdesign), voor het caseblok van webdesign. */
const otherWebsites = projects
  .filter((p) => p.slug !== taxi.slug && p.categories.includes("webdesign"))
  .map((p) => ({ name: p.name, meta: p.place ?? p.sector, href: caseHref(p.slug) }));

const EXAMPLES: Record<ServiceSlug, Example[]> = {
  webdesign: [
    {
      kind: "Klantcase",
      label: "Taxi Bornem op laptop en gsm",
      visual: websiteVisual,
      caseBlock: { name: taxi.name, text: taxi.summary, more: otherWebsites },
      action: "Bekijk de case",
      href: caseHref(taxi.slug),
      secondary: "Alle cases",
      secondaryHref: "/projecten",
    },
  ],
  "lokale-seo": [
    {
      kind: "Klantcase",
      label: "Taxi Bornem in Google",
      visual: seoVisual,
      result: "Eerste resultaat op “taxi bornem”",
      points: [
        { title: "Gevonden op “taxi bornem”", text: "Het eerste resultaat wanneer iemand zoekt." },
        { title: "Een resultaat dat uitnodigt", text: "Een duidelijke titel en beschrijving." },
        { title: "Google-profiel op punt", text: "Foto, openingsuren, route en bellen." },
        { title: "Reviews in de kijker", text: "4,9 sterren uit meer dan 50 reviews." },
      ],
      action: "Bekijk de case",
      href: caseHref(taxi.slug),
      secondary: "Alle cases",
      secondaryHref: "/projecten",
    },
  ],
  "web-apps": [
    {
      kind: "Klantcase",
      label: "Ay Gold: bestellingen en betalingen in één overzicht",
      visual: ayGoldVisual,
      points: aygoldPoints,
      action: "Bekijk de case",
      href: caseHref("ay-gold"),
      secondary: "Alle cases",
      secondaryHref: "/projecten",
    },
    {
      kind: "Voorbeeld",
      label: "Voorbeeld: werfplanning voor een aannemer",
      visual: crewVisual,
      points: [
        {
          title: "Weekplanning per ploeg",
          text: "Het kantoor ziet in één oogopslag wie waar zit.",
        },
        { title: "Slepen om te plannen", text: "Een klus verplaatsen kost één beweging." },
        { title: "App voor de vakman", text: "Adres, uren en materiaal op de gsm." },
        { title: "Foto’s van de werf", text: "Meteen gedeeld met het kantoor." },
      ],
      action: service("web-apps").cta,
      href: serviceCtaHref(service("web-apps")),
      secondary: "Alle cases",
      secondaryHref: "/projecten",
    },
  ],
  "ai-automatisaties": [
    {
      kind: "Voorbeeld",
      label: "Voorbeeld: offertes op autopilot voor een installateur",
      visual: aiVisual,
      points: [
        { title: "Aanvraag komt binnen", text: "Via het formulier op je site." },
        { title: "AI haalt de gegevens eruit", text: "Toestel, oppervlakte en gemeente." },
        { title: "Offerte met jouw prijzen", text: "Opgemaakt op basis van je prijslijst." },
        { title: "Goedkeuren met één klik", text: "Jij beslist, de klant krijgt ze meteen." },
      ],
      action: service("ai-automatisaties").cta,
      href: serviceCtaHref(service("ai-automatisaties")),
      secondary: "Alle cases",
      secondaryHref: "/projecten",
    },
  ],
  "onderhoud-hosting": [
    {
      kind: "Voorbeeld",
      label: "Voorbeeld van een maandrapport",
      visual: reportVisual,
      points: [
        { title: "Uptime en snelheid", text: "Hoe je site deze maand presteerde." },
        { title: "Elke maand in je mailbox", text: "Een kort rapport als pdf." },
        { title: "Alles wat we deden", text: "Updates, controles en aanpassingen." },
        { title: "Bezoekers in één grafiek", text: "Duidelijk, zonder vakjargon." },
      ],
      action: "Vraag een voorbeeldrapport",
      href: "/contact?dienst=Onderhoud",
      secondary: "Bekijk de pakketten",
      secondaryHref: "#prijs",
    },
  ],
};

function Showcase({ example, slug }: { example: Example; slug: ServiceSlug }) {
  return (
    <div className="sms">
      <div className="sms-head">
        <span
          className={"etalage-kind " + (example.kind === "Klantcase" ? "is-case" : "is-example")}
        >
          {example.kind}
        </span>{" "}
        {example.result && (
          <p className="sms-result">
            <span aria-hidden="true">✓</span> {example.result}
          </p>
        )}
      </div>{" "}
      <div className={"sms-visual sms-visual-" + slug}>
        <CaseArtwork visual={example.visual} label={example.label} />
      </div>
      {example.caseBlock ? (
        <div className="sms-points sms-case">
          <p className="sms-case-name">{example.caseBlock.name}</p> <p>{example.caseBlock.text}</p>{" "}
          <p className="sms-case-more">Meer websites die we bouwden</p>
          <ul>
            {example.caseBlock.more.map((m) => (
              <li key={m.href}>
                <Link href={m.href}>
                  <strong>{m.name}</strong> <span>{m.meta}</span> <BtnArrow />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <RevealGroup as="ol" className="sms-points" stagger={0.08}>
          {(example.points ?? []).map((p, n) => (
            <RevealItem as="li" key={p.title}>
              <span aria-hidden="true">{n + 1}</span>{" "}
              <div>
                <h3>{p.title}</h3> <p>{p.text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      )}
      <div className="etalage-actions sms-actions">
        <Link href={example.href} className="etalage-action-primary">
          {example.action}
          <BtnArrow />
        </Link>{" "}
        <Link href={example.secondaryHref} className="etalage-action-secondary">
          {example.secondary}
          <BtnArrow />
        </Link>
      </div>
    </div>
  );
}

export function MobileShowcase({ slug }: { slug: ServiceSlug }) {
  return (
    <div className="sms-list">
      {EXAMPLES[slug].map((example) => (
        <Showcase key={example.label} example={example} slug={slug} />
      ))}
    </div>
  );
}
