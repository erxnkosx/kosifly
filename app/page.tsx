import e2 from "@/data/etalage-2.json";
import e3 from "@/data/etalage-3.json";
import e4 from "@/data/etalage-4.json";
import e5 from "@/data/etalage-5.json";
import { EtalageCarousel } from "@/components/home/EtalageCarousel";
import { DataSlide, type EtalageData } from "@/components/home/etalage/DataSlide";
import { Slide1 } from "@/components/home/etalage/Slide1";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { HomePricing } from "@/components/home/HomePricing";
import { MobileCtaBar } from "@/components/home/MobileCtaBar";
import { Reviews } from "@/components/home/Reviews";
import { WatWeDoen } from "@/components/home/WatWeDoen";
import { Werkwijze } from "@/components/home/Werkwijze";
import { Footer, type FooterCta } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";

// Title max. 60 tekens. REGIO is (nog) niet ingevuld: daarom zonder "in …". Description: SITE.description (layout).
export const metadata = {
  title: { absolute: "Web, software en AI voor KMO's | W3BVISION" },
  alternates: { canonical: "/" },
};

/** Slot-cta van de homepage, zonder "gratis" (W3BVISION-Instagramstijl). */
const HOME_FOOTER_CTA: FooterCta = {
  lead: "Laten we een website bouwen die",
  emphasis: "voor jou werkt",
  dot: true,
  text: "Heb je al een website? Dan bekijken we je site en zeggen we eerlijk wat beter kan. Nog geen site? Plan een gesprek van 30 minuten. Daarna beslis jij.",
  primary: { label: "Vraag je website-audit aan", href: "/website-audit" },
  secondary: { label: "Plan een kennismaking", href: "/contact" },
  note: "Gemiddeld antwoord binnen 24 uur · geen verplichtingen",
};

export default function Home() {
  return (
    <>
      <Navbar active="Home" tone="light" ctaLabel="Website-audit" />
      <main id="main-content" className="home-page">
        <Hero />
        <WatWeDoen />
        <div id="projecten" className="home-visual legacy-home hero-surface">
          <HeroBackdrop />
          {/* Sectiekop vanaf tablet; op de gsm heeft elke etalage haar eigen label erboven. */}
          <div className="etalage-head">
            <span className="section-eyebrow">DE ETALAGE</span>
            <h2>
              Werk dat voor zich spreekt<span className="accent">.</span>
            </h2>
          </div>
          <div className="legacy-canvas">
            <EtalageCarousel
              tabs={["Website", "Lokale SEO", "Software", "AI-offertes", "Maandrapport"]}
              slides={[
                <Slide1 key={1} />,
                <DataSlide id="project-2" key={2} data={e2 as unknown as EtalageData} />,
                <DataSlide id="project-3" key={3} data={e3 as unknown as EtalageData} />,
                <DataSlide id="project-4" key={4} data={e4 as unknown as EtalageData} />,
                <DataSlide id="project-5" key={5} data={e5 as unknown as EtalageData} />,
              ]}
            />
          </div>
        </div>
        <HomePricing />
        <Werkwijze />
        <Reviews />
        <Faq />
      </main>
      <Footer cta={HOME_FOOTER_CTA} tone="light" />
      <MobileCtaBar />
    </>
  );
}
