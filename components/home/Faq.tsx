import { FaqContact, FaqIntro } from "@/components/FaqIntro";
import { CONTACT_FAQ } from "@/components/contact/ContactDetails";
import { ServiceFaq } from "@/components/services/Interactions";
import design from "@/data/services-design.json";
import { ONDERHOUD } from "@/lib/pricing";

/** Onderhoudspakketten met prijs, uit dezelfde bron als /prijzen ("Basis € 49, Plus € 99 of Partner € 199"). */
const plans = ONDERHOUD.filter((p) => p.price > 0);
const planList = plans
  .map((p, i) => `${i === plans.length - 1 ? "of " : ""}${p.name} (€ ${p.price})`)
  .join(", ")
  .replace(", of ", " of ");

/** Antwoord over werken buiten de regio: dezelfde tekst als op /contact. */
const outsideRegion = CONTACT_FAQ.find((f) => f.q.startsWith("Werken jullie ook buiten"))?.a ?? "";

const items = [
  { q: "Hoelang duurt het voordat mijn website live gaat?", a: design.webdesign.faq[2].a },
  // Zelfde bedragen als de prijssectie hierboven (lib/pricing.ts).
  {
    q: "Wat kost een website bij W3BVISION?",
    // De homepage noemt nergens "gratis" (W3BVISION-Instagramstijl).
    a: design.webdesign.faq[0].a.replace(
      "een gratis kennismakingsgesprek",
      "een kennismakingsgesprek",
    ),
  },
  {
    q: "Wat kost onderhoud per maand?",
    a: `Een onderhoudspakket kost ${planList} per maand, excl. btw. Daarin zitten hosting, updates en back-ups. Alle details staan op de prijzenpagina.`,
  },
  { q: "Is de website daarna volledig van mij?", a: design.webdesign.faq[3].a },
  { q: "Verzorgen jullie ook hosting en onderhoud?", a: design.webdesign.faq[6].a },
  {
    q: "Bouwen jullie meer dan alleen websites?",
    a: "Ja. We bouwen ook web apps en maatwerksoftware en helpen met lokale SEO en automatisaties.",
  },
  // REGIO is (nog) niet ingevuld: daarom "jullie regio" in plaats van een plaatsnaam.
  { q: "Werken jullie ook buiten jullie regio?", a: outsideRegion },
  { q: "Kan ik de website nadien zelf aanpassen?", a: design.webdesign.faq[4].a },
  { q: "Wat als het concept me niet overtuigt?", a: design.webdesign.faq[7].a },
];

/** Veelgestelde vragen; het contactkader staat onder de vragen. */
export function Faq() {
  return (
    <section className="service-section light-section faq-section home-faq">
      <FaqIntro withContact={false} dot />
      <div className="home-faq-list">
        <ServiceFaq items={items} />
        <FaqContact />
      </div>
    </section>
  );
}
