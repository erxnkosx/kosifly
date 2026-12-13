import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/Badge";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SwipeRow } from "@/components/about/SwipeRow";
import { FaqIntro } from "@/components/FaqIntro";
import { ServiceFaq } from "@/components/services/Interactions";
import { RegioServices } from "@/components/regio/RegioServices";
import design from "@/data/services-design.json";
import { projectSummaries } from "@/lib/projects";
import { GEMEENTEN, gemeente, type Gemeente } from "@/lib/regio";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return GEMEENTEN.map((g) => ({ gemeente: g.slug }));
}

type Props = { params: Promise<{ gemeente: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = gemeente((await params).gemeente);
  if (!g) return {};
  return {
    title: `Website laten maken in ${g.naam} | W3BVISION`,
    description: `Website laten maken of beter gevonden worden in ${g.naam}? Snelle websites en lokale SEO voor KMO’s, met een vaste prijs vooraf.`,
    alternates: { canonical: `/regio/${g.slug}` },
  };
}

/** "en de deelgemeenten", "en zijn districten" of "en de andere Brusselse gemeenten". */
function delenSuffix(g: Gemeente) {
  if (!g.delen.length) return "";
  if (g.delenLabel === "Districten") return " en zijn districten";
  if (g.delenLabel === "Gemeenten") return " en de andere Brusselse gemeenten";
  return " en de deelgemeenten";
}

function faq(g: Gemeente) {
  return [
    g.vraag,
    {
      q: `Werken jullie ook in ${g.naam}?`,
      a:
        g.km === 0
          ? "Ja, hier zijn we gevestigd. De kennismaking doen we telefonisch of online, en je hebt één vast aanspreekpunt van begin tot oplevering."
          : `Ja. ${g.naam} ligt hemelsbreed zo’n ${g.km} km van Puurs-Sint-Amands, waar we gevestigd zijn. We kennismaken en werken samen via een online gesprek, met één vast aanspreekpunt van begin tot oplevering.`,
    },
    { q: "Wat kost een website bij W3BVISION?", a: design.webdesign.faq[0].a },
    { q: "Wat kost lokale SEO?", a: design["lokale-seo"].faq[0].a },
    { q: "Hoe snel zie ik resultaat in Google?", a: design["lokale-seo"].faq[1].a },
  ];
}

function schema(g: Gemeente) {
  const url = `${SITE.url}/regio/${g.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `Website laten maken in ${g.naam}`,
        serviceType: "Webdesign en lokale SEO",
        url,
        provider: { "@id": ORGANIZATION_ID },
        areaServed: {
          "@type": g.delenLabel === "Gemeenten" ? "AdministrativeArea" : "City",
          name: g.naam,
          containedInPlace: { "@type": "AdministrativeArea", name: g.provincie },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
          { "@type": "ListItem", position: 2, name: "Werkgebied", item: `${SITE.url}/regio` },
          { "@type": "ListItem", position: 3, name: g.naam, item: url },
        ],
      },
    ],
  };
}

export default async function GemeentePage({ params }: Props) {
  const g = gemeente((await params).gemeente);
  if (!g) notFound();
  const cases = g.cases
    .map((slug) => projectSummaries.find((p) => p.slug === slug))
    .filter((p) => p !== undefined);
  const buren = g.buren.map((slug) => gemeente(slug)).filter((b) => b !== undefined);

  return (
    <>
      <Navbar active="" />
      <main id="main-content">
        <section className="portfolio-hero overview-hero">
          <HeroBackdrop />
          <div className="portfolio-hero-copy page-content">
            <Badge section="Werkgebied" page={g.naam} />
            <h1>
              Website laten maken
              <br />
              in <span>{g.naam}</span>.
            </h1>
            <p>
              Websites, lokale SEO en software voor KMO’s in {g.naam}
              {delenSuffix(g)}. Met een vaste prijs vooraf en één aanspreekpunt.
            </p>
            <div className="button-row hero-actions">
              <Link href="/website-audit" className="button white">
                Vraag je gratis website-audit <BtnArrow />
              </Link>
              <Link href="/contact" className="portfolio-text-link">
                Plan een kennismaking <BtnArrow />
              </Link>
              <Link href="/prijzen#prijsberekenaar" className="portfolio-text-link">
                Bereken je prijs <BtnArrow />
              </Link>
            </div>
          </div>
        </section>

        <section className="portfolio-light page-section about-who">
          <div className="about-who-copy">
            <div>
              <span className="portfolio-eyebrow">{g.naam.toUpperCase()}</span>
              <h2>
                Ondernemen in <span>{g.naam}</span>.
              </h2>
            </div>
            <div>
              <p>{g.intro}</p>
              <p>{g.aanpak}</p>
            </div>
          </div>
          <dl className="about-facts">
            {[
              ["Provincie", g.provincie],
              ["Afstand", g.km === 0 ? "Hier zijn we gevestigd" : `± ${g.km} km hemelsbreed`],
              ["Prijs", "Vast, vooraf afgesproken"],
              ["Antwoord", "Binnen 24 uur"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="portfolio-light page-section regio-search">
          <div className="portfolio-heading">
            <span className="section-eyebrow">GEVONDEN WORDEN</span>
            <h2>
              Zo zoeken klanten in <span>{g.naam}.</span>
            </h2>
          </div>
          <div className="regio-search-grid">
            <div>
              <h3>Zoekopdrachten zoals deze</h3>
              <p>
                Wie een vakman, winkel of dienst zoekt, typt het beroep en de plaats. Op zulke
                zoekopdrachten wil je bovenaan staan, in Google én in Google Maps.
              </p>
              <ul className="regio-chips is-search">
                {g.zoekopdrachten.map((z) => (
                  <li key={z}>{z}</li>
                ))}
              </ul>
            </div>
            {g.delen.length > 0 && (
              <div>
                <h3>
                  {g.delenLabel} van {g.naam === "Brussel" ? "het gewest" : g.naam}
                </h3>
                <p>
                  Klanten zoeken vaak op hun eigen{" "}
                  {g.delenLabel === "Districten"
                    ? "district"
                    : g.delenLabel === "Gemeenten"
                      ? "gemeente"
                      : "dorp"}
                  . Je site en je Google-profiel noemen de plaatsen waar je echt werkt.
                </p>
                <ul className="regio-chips">
                  {g.delen.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <RegioServices naam={g.naam} />

        <section className="portfolio-light page-section about-work">
          <div className="portfolio-heading">
            <span className="section-eyebrow">ONS WERK</span>
            <h2>
              {g.groep === "klein-brabant" || g.groep === "rupelstreek" ? (
                <>
                  Cases uit <span>de buurt.</span>
                </>
              ) : (
                <>
                  Een greep uit <span>ons werk.</span>
                </>
              )}
            </h2>
          </div>
          <SwipeRow className="project-grid" label="Cases" itemLabel="case">
            {cases.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </SwipeRow>
        </section>

        <section className="service-section light-section faq-section">
          <FaqIntro />
          <ServiceFaq items={faq(g)} />
        </section>

        <section className="portfolio-light page-section regio-nearby">
          <div className="portfolio-heading">
            <span className="section-eyebrow">IN DE BUURT</span>
            <h2>
              Ook actief <span>rond {g.naam}.</span>
            </h2>
          </div>
          <ul className="regio-chips is-links">
            {buren.map((b) => (
              <li key={b.slug}>
                <Link href={`/regio/${b.slug}`}>{b.naam}</Link>
              </li>
            ))}
            <li>
              <Link href="/regio">Bekijk ons hele werkgebied →</Link>
            </li>
          </ul>
        </section>
      </main>
      <Footer
        cta={{
          lead: `Laten we zorgen dat ${g.naam}`,
          emphasis: "jou vindt.",
          text: "In een gratis website-audit zie je waar je vandaag staat in Google en wat beter kan. Liever eerst praten? Plan een kennismaking van 30 minuten.",
          primary: { label: "Vraag je gratis website-audit", href: "/website-audit" },
          secondary: { label: "Plan een kennismaking", href: "/contact" },
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(g)).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
