import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { calculatorHref } from "@/components/pricing/wizard/calculatorHref";
import { PlanGrid, websiteCards } from "@/components/pricing/page/PlanCards";
import { euro, lowestPrice } from "@/lib/pricing";

/** De drie websitepakketten, met dezelfde kaart als op /prijzen (homepage en dienstpagina webdesign). */
export function WebsitePriceCards() {
  return <PlanGrid>{websiteCards()}</PlanGrid>;
}

/**
 * Prijzen op de homepage: de drie websitepakketten van /prijzen (zelfde bron: lib/pricing.ts) met dezelfde
 * kaarten, en één regel met de instapprijzen van webshops, AI en software op maat.
 */
export function HomePricing() {
  return (
    <section id="prijzen" className="service-section light-section home-pricing">
      <Reveal className="section-heading">
        <span className="section-eyebrow">PRIJZEN</span>
        <h2>
          Een vaste prijs, <span>vooraf</span>.
        </h2>
        <p>
          Drie websitepakketten met een vaste prijs, eenmalig en excl. btw. Elk hoger pakket bevat
          ook alles van het pakket eronder.
        </p>
      </Reveal>
      <WebsitePriceCards />
      <Reveal className="home-pricing-more">
        <p>
          <strong>Webshop, AI of software op maat?</strong> Webshops vanaf{" "}
          {euro(lowestPrice("webshop"))}, AI-automatisatie vanaf{" "}
          {euro(lowestPrice("automatisatie"))} en software op maat vanaf{" "}
          {euro(lowestPrice("software"))}, excl. btw.
        </p>
        <div className="home-pricing-links">
          <Link href={calculatorHref()} className="sbtn sbtn-primary">
            Bereken je prijs <BtnArrow />
          </Link>
          <Link href="/prijzen" className="sbtn sbtn-outline">
            Alle prijzen <BtnArrow />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
