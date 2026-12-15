import type { Metadata, Viewport } from "next";
// Zelf gehost, enkel de gewichten uit het brandbook.
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "./globals.css";
import "./styles/services.css";
import "./styles/refinements.css";
import "./styles/footer.css";
import "./styles/page-layout.css";
import "./styles/service-details.css";
import "./styles/portfolio.css";
import "./styles/reviews.css";
import "./styles/mobile.css";
import "./styles/audit.css";
import "./styles/mobile-first.css";
import "./styles/mobile-services.css";
import "./styles/mobile-pricing.css";
import "./styles/mobile-projects.css";
import "./styles/mobile-pages.css";
import "./styles/mobile-system.css";
import "./styles/responsive.css";
import "./styles/buttons.css";
import "./styles/home-accent.css";
import "./styles/bordeaux.css";
import "./styles/motion.css";
import "./styles/buttons-luxe.css";
import "./styles/navigation.css";
import "./styles/choices.css";
import "./styles/devices.css";
import "./styles/contact-flow.css";
import "./styles/price-wizard.css";
import "./styles/excel-vs.css";
import "./styles/module-picker.css";
import "./styles/home-refine.css";
import "./styles/prijzen.css";
import "./styles/home-hero.css";
import "./styles/hero-werk.css";
import "./styles/hero-kaarten.css";
import "./styles/zilver-blauw.css";
import "./styles/consistentie.css";
import "./styles/blog.css";
import "./styles/cookies.css";
import { AccentReveal } from "@/components/motion/AccentReveal";
import { CookieConsent } from "@/components/CookieConsent";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2a3f96" };

// Pagina’s zetten hun eigen title, description en canonical; Open Graph-afbeelding en iconen komen uit app/.
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "Webdesign, SEO en AI | W3BVISION",
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, locale: "nl_BE", type: "website" },
  twitter: { card: "summary_large_image" },
};

/** Bedrijfsgegevens voor zoekmachines (schema.org), op elke pagina. */
const organization = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": ORGANIZATION_ID,
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/brand/w3bvision-logo-primair.svg`,
  image: `${SITE.url}/opengraph-image.png`,
  description: SITE.description,
  email: SITE.email,
  telephone: SITE.phoneHref.replace("tel:", ""),
  address: { "@type": "PostalAddress", addressLocality: SITE.locality, addressCountry: "BE" },
  areaServed: "BE",
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "09:00",
    closes: "18:00",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl-BE" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
          }}
        />
        <a href="#main-content" className="skip-link">
          Naar de inhoud
        </a>
        <MotionProvider>{children}</MotionProvider>
        <AccentReveal />
        <CookieConsent />
      </body>
    </html>
  );
}
