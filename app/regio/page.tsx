import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/Badge";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { GEMEENTEN, GROEPEN } from "@/lib/regio";

export const metadata: Metadata = {
  title: "Werkgebied: websites en lokale SEO in jouw regio | W3BVISION",
  description:
    "Vanuit Puurs-Sint-Amands bouwen we websites en doen we lokale SEO voor KMO’s in Klein-Brabant, de Rupelstreek, Mechelen, Antwerpen en verder.",
  alternates: { canonical: "/regio" },
};

export default function RegioPage() {
  return (
    <>
      <Navbar active="" />
      <main id="main-content">
        <section className="portfolio-hero overview-hero">
          <HeroBackdrop />
          <div className="portfolio-hero-copy page-content">
            <Badge section="Werkgebied" page="W3BVISION" />
            <h1>
              Dichtbij, en waar
              <br />
              <span>jij</span> zit.
            </h1>
            <p>
              Vanuit Puurs-Sint-Amands werken we voor KMO’s in heel Vlaanderen en Brussel.
              <br className="desktop-break" /> Kies je gemeente en zie wat lokaal telt.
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
        {GROEPEN.map((groep) => (
          <section key={groep.id} className="portfolio-light page-section regio-group">
            <div className="portfolio-heading">
              <span className="section-eyebrow">{groep.naam.toUpperCase()}</span>
              <h2>{groep.naam}</h2>
            </div>
            <ul className="regio-cards">
              {GEMEENTEN.filter((g) => g.groep === groep.id).map((g) => (
                <li key={g.slug}>
                  <Link href={`/regio/${g.slug}`}>
                    <span className="regio-card-meta">
                      {g.km === 0 ? "Onze thuisbasis" : `± ${g.km} km`} · {g.provincie}
                    </span>
                    <strong>{g.naam}</strong>
                    <span className="regio-card-text">
                      {g.intro.match(/^.*?\.(?=\s|$)/)?.[0] ?? g.intro}
                    </span>
                    <span className="about-service-link">
                      Website laten maken in {g.naam} <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
