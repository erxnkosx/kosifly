import { CheckCircle } from "@/components/ui/icons";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { fmt, PACKAGES } from "@/lib/pricing";
import { ClientStrip } from "./ClientStrip";
import { HeroShowcase } from "./HeroShowcase";
import { BtnArrow } from "@/components/ui/BtnArrow";

/** Laagste vanaf-prijs van een website, uit dezelfde bron als /prijzen. */
const fromPrice = `€ ${fmt(Math.min(...PACKAGES.map((p) => p.price)))}`;

export function Hero() {
  return (
    <section className="service-hero home-hero">
      <HeroBackdrop priority />
      <div className="hero-grid">
        <RevealGroup className="hero-copy" onMount delay={0.1}>
          {/* De pill is de eerste regel van de H1: wat, voor wie. De rest is de belofte. */}
          <RevealItem as="h1">
            <span className="hero-kicker">Webdesign, SEO en AI voor KMO&apos;s</span>
            <span className="sr-only">.</span> <span className="hero-line">Meer klanten,</span>{" "}
            <span className="hero-line">
              <em>minder handwerk</em>.
            </span>
          </RevealItem>
          <RevealItem as="p">
            W3BVISION bouwt websites die gevonden worden en automatisaties die je offertes en
            opvolging regelen. Met een vaste prijs en één aanspreekpunt.
          </RevealItem>
          <RevealItem className="sbtn-row hero-actions">
            <a href="/website-audit" className="sbtn sbtn-primary sbtn-lg">
              Vraag je gratis website-audit <BtnArrow />
            </a>
            <a href="#projecten" className="sbtn sbtn-outline-dark sbtn-lg">
              Bekijk ons werk
            </a>
          </RevealItem>
          <RevealItem as="ul" className="hero-trust">
            <li>
              <CheckCircle />
              Antwoord binnen 24 uur
            </li>
            <li>
              <CheckCircle />
              <span>
                Vaste prijs, vanaf {fromPrice} <small>excl. btw</small>
              </span>
            </li>
            <li>
              <CheckCircle />
              Geen verplichtingen
            </li>
          </RevealItem>
        </RevealGroup>
        <HeroShowcase />
      </div>
      <ClientStrip />
    </section>
  );
}
