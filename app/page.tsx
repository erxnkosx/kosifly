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
import { Reviews } from "@/components/home/Reviews";
import { WatWeDoen } from "@/components/home/WatWeDoen";
import { Werkwijze } from "@/components/home/Werkwijze";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

// Title max. 60 tekens. REGIO is (nog) niet ingevuld: daarom zonder "in …". Description: SITE.description (layout).
export const metadata = {
  title: { absolute: "Webdesign, SEO en AI voor KMO’s | W3BVISION" },
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Navbar active="Home" />
      <main id="main-content" className="home-page">
        <Hero />
        <WatWeDoen />
        <div id="projecten" className="home-visual legacy-home etalage-licht">
          {/* Sectiekop vanaf tablet; op de gsm staat het label in de carrousel zelf. */}
          <div className="etalage-head">
            <span className="section-eyebrow">DE ETALAGE</span>
            <h2>Werk dat voor zich spreekt.</h2>
          </div>
          <div className="legacy-canvas">
            <EtalageCarousel
              tabs={[
                { label: "Website", kind: "Klantcase" },
                { label: "Lokale SEO", kind: "Klantcase" },
                { label: "Software", kind: "Voorbeeld" },
                { label: "AI-offertes", kind: "Voorbeeld" },
                { label: "Maandrapport", kind: "Voorbeeld" },
              ]}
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
      <Footer />
    </>
  );
}
