import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { calculatorHref } from "@/components/pricing/wizard/calculatorHref";
import { PlanGrid, websiteCards } from "@/components/pricing/page/PlanCards";

/** De drie websitepakketten, met dezelfde kaart als op /prijzen (homepage en dienstpagina webdesign). */
export function WebsitePriceCards() {
  return <PlanGrid>{websiteCards()}</PlanGrid>;
}

/**
 * Prijzen op de homepage: de drie websitepakketten van /prijzen (zelfde bron: Websites.data.ts en
 * lib/pricing.ts) met dezelfde kaarten, en één regel over software en AI op maat (offerte op maat).
 */
export function HomePricing() {
  return (
    <section id="prijzen" className="service-section light-section home-pricing">
      <Reveal className="section-heading">
        <span className="section-eyebrow">PRIJZEN</span>
        <h2>
          Een vaste prijs, <span>vooraf</span>.
        </h2>
        <p>Je weet vooraf wat je betaalt. Alle prijzen zijn eenmalig en excl. btw.</p>
      </Reveal>
      <WebsitePriceCards />
      <Reveal className="home-pricing-more">
        <p>
          <strong>Software of AI op maat?</strong> Na een gratis kennismaking krijg je een offerte
          op maat, met een vaste prijs vooraf.
        </p>
        <div className="home-pricing-links">
          <Link href={calculatorHref()} className="sbtn sbtn-primary">
            Bereken je prijs <BtnArrow />
          </Link>
          <Link href="/prijzen#maatwerk" className="sbtn sbtn-outline">
            Software op maat <BtnArrow />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
