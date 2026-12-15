import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import {
  CustomSection,
  ExtrasSection,
  MonthlySection,
  PrijsFaq,
  PrijsHero,
  ProcessSection,
  WebsitePlans,
} from "@/components/pricing/page/PricingSections";
import { PriceWizard } from "@/components/pricing/wizard/PriceWizard";

export const metadata: Metadata = {
  title: "Prijzen: websites, SEO, onderhoud en maatwerk | W3BVISION",
  description:
    "Vaste prijzen voor websites, lokale SEO en onderhoud voor KMO’s, en een offerte op maat voor software en AI. Bereken in één minuut je eigen prijsindicatie.",
  alternates: { canonical: "/prijzen" },
};

/**
 * Prijzenpagina: gewone secties in de stijl van de homepage (geen geschaald canvas). Alle bedragen komen uit
 * lib/pricing.ts, dezelfde bron als de prijsberekenaar, de homepage en de dienstpagina’s.
 */
export default function PricingPage() {
  return (
    <>
      <Navbar active="Pricing" />
      <main id="main-content" className="prijs-page">
        <PrijsHero />
        <WebsitePlans />
        <MonthlySection />
        <CustomSection />
        <ExtrasSection />
        <ProcessSection />
        <PrijsFaq />
        <PriceWizard />
      </main>
      <Footer />
    </>
  );
}
