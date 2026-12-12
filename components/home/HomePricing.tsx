import Link from "next/link";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { OFFERS } from "@/components/pricing/custom/CustomWork.data";
import { WEBSITE_PACKAGES } from "@/components/pricing/websites/Websites.data";
import { calculatorHref } from "@/components/pricing/wizard/calculatorHref";
import { fmt } from "@/lib/pricing";

/** Instap voor software op maat (analyse en klikbaar prototype), uit dezelfde bron als /prijzen. */
const software = OFFERS[0].entry;
// Bedrag zonder levertijd; vaste spaties zodat "€ 750" niet over twee regels breekt.
const softwarePrice = software.price.split("·")[0].trim().replace(/€ /g, "€ ").replace(/ –/, " –");

/** De drie websitepakketten als kaarten met drie kernpunten (homepage en dienstpagina webdesign). */
export function WebsitePriceCards() {
  return (
    <RevealGroup className="home-pricing-grid">
      {WEBSITE_PACKAGES.map((pkg) => (
        <RevealItem
          as="article"
          key={pkg.id}
          className={"home-price-card" + (pkg.featured ? " is-featured" : "")}
        >
          {pkg.featured && <span className="home-price-chip">Meest gekozen</span>}
          <h3>{pkg.title}</h3>{" "}
          <p className="home-price-amount">
            <span>vanaf</span> € {fmt(pkg.price)}
          </p>{" "}
          <p className="home-price-note">eenmalig · excl. btw</p>{" "}
          <p className="home-price-delivery">Levering in {pkg.delivery}</p>
          <ul>
            {pkg.features.slice(0, 3).map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <Link
            href="/prijzen#websites"
            className={"sbtn " + (pkg.featured ? "sbtn-primary" : "sbtn-outline")}
          >
            Bekijk {pkg.title} <BtnArrow />
          </Link>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}

/**
 * Prijzen op de homepage: de drie websitepakketten van /prijzen (zelfde bron: Websites.data.ts en
 * lib/pricing.ts), met per pakket drie kernpunten, en één regel over software op maat.
 */
export function HomePricing() {
  return (
    <section id="prijzen" className="service-section light-section home-pricing">
      <Reveal className="section-heading">
        <span className="section-eyebrow">PRIJZEN</span>
        <h2>
          Een vaste prijs, <span>vooraf</span>
          <span className="accent">.</span>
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
