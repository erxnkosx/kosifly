import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { OFFERS } from "@/components/pricing/custom/CustomWork.data";
import { calculatorHref } from "@/components/pricing/wizard/calculatorHref";
import { PlanGrid, websiteCards } from "@/components/pricing/page/PlanCards";

/** Instap voor software op maat (analyse en klikbaar prototype), uit dezelfde bron als /prijzen. */
const software = OFFERS[0].entry;
// Bedrag zonder levertijd; vaste spaties zodat "€ 750" niet over twee regels breekt.
const softwarePrice = software.price.split("·")[0].trim().replace(/€ /g, "€ ").replace(/ –/, " –");

/** De drie websitepakketten, met dezelfde kaart als op /prijzen (homepage en dienstpagina webdesign). */
export function WebsitePriceCards() {
  return <PlanGrid>{websiteCards()}</PlanGrid>;
}

/**
 * Prijzen op de homepage: de drie websitepakketten van /prijzen (zelfde bron: Websites.data.ts en
 * lib/pricing.ts) met dezelfde kaarten, en één regel over software op maat.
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
          <strong>Software op maat?</strong> Je start met een analyse en een klikbaar prototype met
          een vaste prijs ({softwarePrice}). {software.note}
        </p>
        <div className="home-pricing-links">
          <Link href={calculatorHref()} className="sbtn sbtn-outline">
            Bereken je prijs <BtnArrow />
          </Link>
          <Link href="/prijzen#maatwerk" className="home-pricing-textlink">
            Software op maat <BtnArrow />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
