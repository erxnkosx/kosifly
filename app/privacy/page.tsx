import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { SITE } from "@/lib/site";
export const metadata: Metadata = {
  title: "Privacyverklaring | W3BVISION",
  description:
    "Welke gegevens W3BVISION bewaart als je ons contacteert, waarvoor we ze gebruiken, hoe lang we ze houden en welke rechten je hebt.",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};
const sections: LegalSection[] = [
  {
    id: "contact",
    title: "1. Wie kan je contacteren?",
    content: (
      <>
        <p>
          Voor vragen over persoonsgegevens kan je W3BVISION bereiken via{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> of{" "}
          <a href={SITE.phoneHref}>{SITE.phone}</a>.
        </p>
        <p>
          De volledige juridische naam, het ondernemingsnummer en het officiële adres van de
          verwerkingsverantwoordelijke worden vóór publicatie van de definitieve verklaring
          toegevoegd.
        </p>
      </>
    ),
  },
  {
    id: "gegevens",
    title: "2. Welke gegevens geef je door?",
    content: (
      <>
        <p>
          Het contact- en offerteformulier vraagt je naam en e-mailadres. Afhankelijk van je
          aanvraag kan je ook je telefoonnummer, bedrijfsnaam, website, gewenste dienst, budget,
          planning en bericht doorgeven.
        </p>
        <p>
          Deel alleen gegevens die nodig zijn voor je aanvraag. Voeg geen gevoelige persoonsgegevens
          toe aan je bericht.
        </p>
      </>
    ),
  },
  {
    id: "doel",
    title: "3. Waarvoor dienen deze gegevens?",
    content: (
      <>
        <p>
          Je gegevens dienen om je vraag te beantwoorden, een kennismaking te plannen of een
          voorstel voor je project te maken. Bij een aanvraag voor een overeenkomst is het beoogde
          uitgangspunt de voorbereiding en uitvoering van die overeenkomst.
        </p>
        <p>
          De definitieve verklaring zal per verwerking het doel en de toepasselijke rechtsgrond
          vermelden. Een contactaanvraag is geen inschrijving op een nieuwsbrief.
        </p>
      </>
    ),
  },
  {
    id: "ontvangers",
    title: "4. Wie ontvangt je gegevens?",
    content: (
      <p>
        Wanneer het formulier is aangesloten, wordt je aanvraag naar de gekozen contactdienst
        doorgestuurd. De definitieve verklaring zal de gebruikte hosting- en contactdienstverleners,
        hun rol en eventuele doorgiften buiten de Europese Economische Ruimte vermelden. Deze
        dienstverleners zijn nog te bevestigen.
      </p>
    ),
  },
  {
    id: "bewaren",
    title: "5. Hoe lang worden gegevens bewaard?",
    content: (
      <p>
        De bewaartermijnen voor aanvragen, klantdossiers en technische logs worden nog vastgelegd.
        De definitieve verklaring vermeldt per doel de bewaartermijn of de criteria waarmee die
        wordt bepaald, en eventuele wettelijke bewaarplichten.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "6. Cookies en externe links",
    content: (
      <>
        <p>
          We gebruiken Google Analytics 4 van Google Ireland Limited om te zien hoe bezoekers de
          site gebruiken: welke pagina’s bezocht worden, hoe lang en via welke weg ze binnenkomen.
          Analytics laadt pas nadat je in de cookiebanner op Accepteren klikt. Weiger je, dan laden
          we niets van Google en worden er geen cookies gezet.
        </p>
        <p>
          Met je toestemming zet Analytics de cookies <code>_ga</code> en <code>_ga_…</code>, die
          standaard twee jaar bewaard worden. Advertentiefuncties en Google Signals staan uit, en
          Google Analytics 4 bewaart geen IP-adressen. Google kan gegevens ook buiten de Europese
          Economische Ruimte verwerken, onder meer in de Verenigde Staten; Google is daarvoor
          aangesloten bij het EU-US Data Privacy Framework.
        </p>
        <p>
          Je keuze onthouden we in de lokale opslag van je browser, zonder cookie. Je kan ze altijd
          wijzigen via Cookie-instellingen onderaan elke pagina. Verder gebruikt de site geen
          advertentie- of andere trackers: lettertypes en afbeeldingen komen van onze eigen server.
        </p>
        <p>
          Links naar websites van klanten openen een andere website. Daar geldt de privacyverklaring
          van die aanbieder.
        </p>
      </>
    ),
  },
  {
    id: "rechten",
    title: "7. Je privacyrechten",
    content: (
      <>
        <p>
          Afhankelijk van de toepasselijke voorwaarden kan je inzage, correctie, verwijdering,
          beperking of overdracht van je gegevens vragen. Je kan bezwaar maken tegen bepaalde
          verwerkingen en eventuele toestemming intrekken. Contacteer ons via{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
        </p>
        <p>
          Je kan ook een klacht indienen bij de{" "}
          <a href="https://www.gegevensbeschermingsautoriteit.be/burger/acties/klacht-indienen">
            Gegevensbeschermingsautoriteit
          </a>
          . Lees meer over je rechten bij de{" "}
          <a href="https://www.edpb.europa.eu/topics/key-gdpr-concepts/data-subject-rights_en">
            European Data Protection Board
          </a>
          .
        </p>
      </>
    ),
  },
];
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      intro="Helder over je gegevens en hoe je ons daarover bereikt."
      sections={sections}
    />
  );
}
