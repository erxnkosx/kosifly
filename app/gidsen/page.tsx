import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/Badge";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { GIDSEN } from "@/lib/gidsen";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gidsen: websites, Google, software en AI voor KMO’s | W3BVISION",
  description:
    "Praktische gidsen voor KMO’s: bovenaan in Google Maps komen, een website laten maken, software op maat en een eerste stap met AI.",
  alternates: { canonical: "/gidsen" },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
    { "@type": "ListItem", position: 2, name: "Gidsen", item: `${SITE.url}/gidsen` },
  ],
};

/** Overzicht van de kennisgidsen (lib/gidsen.tsx). De kaarten gebruiken de stijl van /regio. */
export default function GidsenPage() {
  return (
    <>
      <Navbar active="" />
      <main id="main-content">
        <section className="portfolio-hero overview-hero">
          <HeroBackdrop />
          <div className="portfolio-hero-copy page-content">
            <Badge section="Gidsen" page="W3BVISION" />
            <h1>
              Eerst weten,
              <br />
              dan <span>beslissen.</span>
            </h1>
            <p>
              Praktische gidsen over je website, Google, software en AI.
              <br className="desktop-break" /> Zonder vakjargon, met wat je zelf kan doen.
            </p>
            <div className="button-row hero-actions">
              <Link href="/website-audit" className="button white">
                Vraag je gratis website-audit <BtnArrow />
              </Link>
              <Link href="/contact" className="portfolio-text-link">
                Plan een kennismaking <BtnArrow />
              </Link>
            </div>
          </div>
        </section>
        <section className="portfolio-light page-section regio-group gidsen-list">
          <div className="portfolio-heading">
            <span className="section-eyebrow">ALLE GIDSEN</span>
            <h2>
              Antwoorden op wat <span>KMO’s ons vragen.</span>
            </h2>
          </div>
          <ul className="regio-cards">
            {GIDSEN.map((g) => (
              <li key={g.slug}>
                <Link href={`/gidsen/${g.slug}`}>
                  <span className="regio-card-meta">{g.label}</span>
                  <strong>{g.title}</strong>
                  <span className="regio-card-text">{g.teaser}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
