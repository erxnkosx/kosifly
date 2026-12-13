import type { Metadata } from "next";
import { ContactHero } from "@/components/contact/ContactHero";
import { ContactDetails } from "@/components/contact/ContactDetails";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Contact | Plan een kennismaking | W3BVISION",
  description:
    "Vertel ons wat je wil bereiken en krijg binnen 24 uur antwoord. Plan een kennismaking of bereken eerst je prijs.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <Navbar active="Contact" />
      <main id="main-content">
        <ContactHero />
        <ContactDetails />
      </main>
      <Footer cta={null} />
    </>
  );
}
