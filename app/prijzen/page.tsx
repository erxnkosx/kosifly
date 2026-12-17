import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import {
  AiUsageSection,
  AutomationPlans,
  ChatbotPlans,
  ExtrasSection,
  MonthlySection,
  PrijsFaq,
  PrijsHero,
  ProcessSection,
  SoftwarePlans,
  WebshopPlans,
  WebsitePlans,
} from "@/components/pricing/page/PricingSections";
import { PriceWizard } from "@/components/pricing/wizard/PriceWizard";
import { euro, lowestPrice, ONDERHOUD } from "@/lib/pricing";

const lowestMonthly = Math.min(...ONDERHOUD.map((p) => p.price).filter((price) => price > 0));

export const metadata: Metadata = {
  title: "Prijzen: websites, webshops, AI en software | W3BVISION",
  description: `Prijzen voor websites vanaf ${euro(lowestPrice("website"))}, webshops, AI-automatisatie, AI-chatbots, software op maat en onderhoud vanaf ${euro(lowestMonthly)} per maand, exclusief btw. Bereken in één minuut je eigen prijs.`,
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
        <WebshopPlans />
        <AutomationPlans />
        <ChatbotPlans />
        <SoftwarePlans />
        <MonthlySection />
        <ExtrasSection />
        <AiUsageSection />
        <ProcessSection />
        <PrijsFaq />
        <PriceWizard />
      </main>
      <Footer />
    </>
  );
}
