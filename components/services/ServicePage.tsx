import { Fragment } from "react";
import Link from "next/link";
import { FaqIntro } from "@/components/FaqIntro";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import design from "@/data/services-design.json";
import { services, serviceCtaHref, serviceHref, type ServiceSlug } from "@/lib/services";
import { fmt, ONDERHOUD, PACKAGES, SEO } from "@/lib/pricing";
import { serviceSchema } from "@/lib/serviceSchema";
import { Artwork } from "@/components/ui/Artwork";
import { ModulePicker, SavingsCalculator, ServiceFaq } from "./Interactions";
import { ProcessSection } from "./ProcessSection";
import { webdesignPhases } from "./webdesignPhases";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { scaleIn } from "@/components/motion/presets";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { MobileHero } from "./MobileHero";
import { FigmaHeroMobile, hasFigmaHeroMobile } from "./FigmaHeroMobile";
import { MobileDifference } from "./MobileDifference";
import { MobileShowcase } from "./MobileShowcase";
import { SwipeDots } from "./SwipeDots";
import { ServiceCtaBar } from "./ServiceCtaBar";
import { ServicePricing } from "./ServicePricing";
import Hero0 from "./art/Hero0";
import Hero1 from "./art/Hero1";
import Hero2 from "./art/Hero2";
import Hero3 from "./art/Hero3";
import Hero4 from "./art/Hero4";
import WebFeatures from "./art/WebFeatures";
import AiFeatures from "./art/AiFeatures";
import SeoResults from "./art/SeoResults";
import Receipt from "./art/Receipt";
import RelatedIcon0_0 from "./art/RelatedIcon0_0";
import RelatedIcon0_1 from "./art/RelatedIcon0_1";
import RelatedIcon0_2 from "./art/RelatedIcon0_2";
import RelatedIcon1_0 from "./art/RelatedIcon1_0";
import RelatedIcon1_1 from "./art/RelatedIcon1_1";
import RelatedIcon1_2 from "./art/RelatedIcon1_2";
import RelatedIcon2_0 from "./art/RelatedIcon2_0";
import RelatedIcon2_1 from "./art/RelatedIcon2_1";
import RelatedIcon2_2 from "./art/RelatedIcon2_2";
import RelatedIcon3_0 from "./art/RelatedIcon3_0";
import RelatedIcon3_1 from "./art/RelatedIcon3_1";
import RelatedIcon3_2 from "./art/RelatedIcon3_2";
import RelatedIcon4_0 from "./art/RelatedIcon4_0";
import RelatedIcon4_1 from "./art/RelatedIcon4_1";
import RelatedIcon4_2 from "./art/RelatedIcon4_2";
import { BtnArrow } from "@/components/ui/BtnArrow";
const relatedIcons = [
  [RelatedIcon0_0, RelatedIcon0_1, RelatedIcon0_2],
  [RelatedIcon1_0, RelatedIcon1_1, RelatedIcon1_2],
  [RelatedIcon2_0, RelatedIcon2_1, RelatedIcon2_2],
  [RelatedIcon3_0, RelatedIcon3_1, RelatedIcon3_2],
  [RelatedIcon4_0, RelatedIcon4_1, RelatedIcon4_2],
];
const heroes = [Hero0, Hero1, Hero2, Hero3, Hero4];
const processSuffixes = [
  "live gaat.",
  "wanneer gebeurt.",
  "aan toe bent.",
  "alles draait.",
  "één week geregeld.",
];
function ProcessHeading({ text, suffix }: { text: string; suffix: string }) {
  const start = text.lastIndexOf(suffix);
  return start < 0 ? (
    text
  ) : (
    <>
      {text.slice(0, start)}
      <span className="process-emphasis">{suffix}</span>
    </>
  );
}
/** Laagste prijs van een reeks pakketten ("geen" telt niet mee), uit dezelfde data als /prijzen. */
const lowest = (plans: readonly { price: number }[]) =>
  `€ ${fmt(Math.min(...plans.map((p) => p.price).filter((price) => price > 0)))}`;

/** Trust-rij onder de hero: per dienst enkel feiten die al op de pagina of op /prijzen staan. */
const TRUST: Record<ServiceSlug, string[]> = {
  webdesign: [
    `Vaste prijs, vanaf ${lowest(PACKAGES)}`,
    `Live in ${PACKAGES[0].weeks} tot ${PACKAGES[PACKAGES.length - 1].weeksMax} weken`,
    "Je site is volledig van jou",
  ],
  "lokale-seo": [`Vanaf ${lowest(SEO)} per maand`, "Opstart in 2 weken", "Elke maand een rapport"],
  "web-apps": ["Eerst een klikbaar prototype", "De broncode is van jou", "Vaste prijs per fase"],
  "ai-automatisaties": [
    "Eerst parallel getest",
    "Vaste prijs per automatisatie",
    "Live in 6 weken",
  ],
  "onderhoud-hosting": [
    `Vanaf ${lowest(ONDERHOUD)} per maand`,
    "Overstappen in 5 werkdagen",
    "Maandelijks opzegbaar",
  ],
};

function clean(t: string) {
  return t.replace(/\s+([.,])/g, "$1").replace(/\s{2,}/g, " ");
}
function Emphasis({ text, word }: { text: string; word: string }) {
  const index = text.lastIndexOf(word);
  return index < 0 ? (
    <>{clean(text)}</>
  ) : (
    <>
      {clean(text.slice(0, index))}
      <span>{word}</span>
      {clean(text.slice(index + word.length))}
    </>
  );
}
export function ServicePage({ slug }: { slug: ServiceSlug }) {
  const index = services.findIndex((s) => s.slug === slug),
    service = services[index],
    d = design[slug],
    Hero = heroes[index];
  const featureWord = ["verkopen", "eerste keuze", "bedrijf werkt", "automatiseren", "denken"][
    index
  ];
  const diffWord = ["verkoopt", "vindbaar", "groeien", "slimmer", "scherp"][index];
  const showWord = ["verkoopt", "gevonden", "jouw software", "zichzelf", "maandrapport"][index];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: d.faq.map((x) => ({
          "@type": "Question",
          name: x.q.trim(),
          acceptedAnswer: { "@type": "Answer", text: x.a },
        })),
      },
      ...serviceSchema(service),
    ],
  };
  return (
    <div className={"service-page service-" + slug}>
      <Navbar active="Services" />
      <main id="main-content">
        <section className="service-hero">
          <HeroBackdrop />
          <div className="hero-grid">
            <RevealGroup className="hero-copy" onMount delay={0.1}>
              <RevealItem className="service-breadcrumb">
                <img src="/figma/ce9df.svg" width="24" height="24" alt="" />
                <Link href="/#diensten">Diensten</Link> <span>/</span> <span>{service.label}</span>
              </RevealItem>
              <RevealItem as="h1">
                {/* Spatie na elke regel: de regels zijn blokken, de textContent moet leesbaar blijven. */}
                {service.lines.map((l) => (
                  <Fragment key={l}>
                    <span className="hero-line">{l}</span>{" "}
                  </Fragment>
                ))}
                <span className="hero-line">
                  <em>{service.accent}</em>.
                </span>
              </RevealItem>
              <RevealItem as="p">{service.body}</RevealItem>
              <RevealItem className="button-row">
                <Link href={serviceCtaHref(service)} className="button primary">
                  {service.cta} <BtnArrow />
                </Link>{" "}
                <a className="projects-link" href={service.secondary.href}>
                  <span className="projects-link-label">{service.secondary.label}</span>{" "}
                  <span className="projects-link-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </RevealItem>
              <RevealItem as="ul" className="hero-trust">
                {TRUST[slug].map((t) => (
                  <li key={t}>
                    <img src="/figma/ffd4b.svg" width="18" height="18" alt="" />
                    {t}
                  </li>
                ))}
              </RevealItem>
            </RevealGroup>
            <Reveal className="hero-art" variants={scaleIn} onMount delay={0.25}>
              <Artwork
                width={d.heroSize.width}
                height={d.heroSize.height}
                outsets={
                  index === 1
                    ? { left: 159, right: 40, top: 40, bottom: 92 }
                    : { left: 60, right: 40, top: 40, bottom: 40 }
                }
                label={service.description}
              >
                <Hero />
              </Artwork>
              {index === 4 && <small className="example-label">Voorbeeld van monitoring</small>}
            </Reveal>
            <Reveal className="smh-wrap" variants={scaleIn} onMount delay={0.25}>
              {hasFigmaHeroMobile(slug) ? (
                <FigmaHeroMobile slug={slug} />
              ) : (
                <MobileHero slug={slug} />
              )}
            </Reveal>
          </div>
        </section>
        <section className="service-section difference-section light-section">
          <div className="section-heading">
            <span className="section-eyebrow">
              {index === 0 ? "ONDER DE MOTORKAP" : d.difference.label.replace(/-/g, "").trim()}
            </span>{" "}
            <h2>
              {d.difference.heading[0]} <br />
              <span className="highlight-title">
                <Emphasis text={d.difference.heading[1]} word={diffWord} />
              </span>
            </h2>{" "}
            <p>
              {index === 0
                ? "Een mooie site is niet genoeg. Kijk mee onder de motorkap: vijf keuzes die van een bezoeker een klant maken."
                : d.difference.description}
            </p>
          </div>
          {/* AI: de besparingscalculator; de andere diensten tonen hun eigen uitleg (MobileDifference). */}
          {index === 3 && (
            <div className="difference-visual" id="rekentool">
              <SavingsCalculator />
            </div>
          )}
          <MobileDifference slug={slug} />
        </section>
        <section
          className={
            "service-section light-section features-section " +
            (index === 4 ? "receipt-section" : "")
          }
        >
          <div className="section-heading">
            <span className="section-eyebrow">WAT JE KRIJGT</span>{" "}
            <h2>
              <Emphasis text={d.features.heading} word={featureWord} />
            </h2>{" "}
            <p>{d.features.description}</p>
            {index === 4 && (
              <Link className="button primary" href={serviceCtaHref(service)}>
                {service.cta} <BtnArrow />
              </Link>
            )}
          </div>
          <div className="features-content">
            {index === 0 ? (
              <WebFeatures />
            ) : index === 1 ? (
              <SeoResults />
            ) : index === 2 ? (
              <ModulePicker modules={design["web-apps"].modules} />
            ) : index === 3 ? (
              <AiFeatures />
            ) : (
              <Receipt />
            )}
            {(index === 0 || index === 3) && (
              <SwipeDots selector=".bento-grid, .feature-grid" label="Onderdeel" />
            )}
          </div>
        </section>
        <ProcessSection
          label="HET PROCES"
          heading={<ProcessHeading text={d.process.heading} suffix={processSuffixes[index]} />}
          description={d.process.description}
          steps={slug === "webdesign" ? webdesignPhases : d.process.steps}
          note={d.process.note}
          action={
            <Link href={serviceCtaHref(service)} className="sbtn sbtn-primary">
              {service.cta} <BtnArrow />
            </Link>
          }
        />
        <section id="etalage" className="service-section showcase-section hero-surface">
          <HeroBackdrop />
          <div className="section-heading">
            <span className="section-eyebrow">DE ETALAGE</span>{" "}
            <h2>
              <Emphasis text={d.showcase.heading} word={showWord} />
            </h2>{" "}
            <p>{d.showcase.description}</p>
          </div>
          <MobileShowcase slug={slug} />
        </section>
        <ServicePricing slug={slug} />
        <section className="service-section light-section related-section">
          <div className="section-heading">
            <span className="section-eyebrow">PAST GOED BIJ</span>{" "}
            <h2>
              Haal er nog <span>meer</span> uit.
            </h2>
          </div>
          <div className="related-grid">
            {d.related.map((r, i) => {
              const Icon = relatedIcons[index][i];
              return (
                <Link href={serviceHref(r.title)} key={r.title} className="related-card">
                  <Icon />
                  <h3>{r.title}</h3> <p>{r.description}</p>{" "}
                  <strong>
                    Bekijk de dienst <img src="/figma/6aad4.svg" width="18" height="18" alt="" />
                  </strong>
                </Link>
              );
            })}
          </div>
          <SwipeDots selector=".related-grid" label="Dienst" />
        </section>
        <section className="service-section light-section faq-section">
          <FaqIntro />
          <ServiceFaq items={d.faq} limitOnPhone />
        </section>
      </main>
      <Footer
        cta={
          "footer" in service
            ? { ...service.footer, primary: { label: service.cta, href: serviceCtaHref(service) } }
            : undefined
        }
      />
      <ServiceCtaBar
        title={service.bar}
        subtitle="Antwoord in 24 uur"
        action={service.barAction}
        href={serviceCtaHref(service)}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
