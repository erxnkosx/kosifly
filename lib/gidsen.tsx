import Link from "next/link";
import type { ReactNode } from "react";
import { MAATWERK_FROM, MAATWERK_START, PACKAGES, WEB_APP_RANGE, fmt } from "@/lib/pricing";

/**
 * Kennisgidsen op /gidsen/<slug> (app/gidsen). Elke gids beantwoordt één vraag die KMO’s in Google stellen
 * en eindigt bij de gratis website-audit of een kennismaking. Bedragen komen uit lib/pricing.ts, de werkwijze
 * uit data/services-design.json: pas je daar iets aan, kijk dan ook hier.
 * `updated` is de datum van de laatste inhoudelijke wijziging (ISO), die staat ook in de structured data.
 */
export type GidsSectie = { id: string; title: string; content: ReactNode };
export type Gids = {
  slug: string;
  /** Titel op de pagina (h1). */
  title: string;
  /** Paginatitel in de browser en in Google, zonder "| W3BVISION". */
  seoTitle: string;
  description: string;
  /** Korte inleiding onder de titel. */
  intro: string;
  /** Eén zin op de kaart in het overzicht. */
  teaser: string;
  label: string;
  updated: string;
  service: { slug: string; label: string };
  cta: "audit" | "kennismaking";
  sections: GidsSectie[];
};

const eur = (n: number) => `€ ${fmt(n)}`;
const [starter, pro, groei] = PACKAGES;
const app = MAATWERK_START["Web app"];
const ai = MAATWERK_START.Automatisatie;

export const GIDSEN: Gids[] = [
  {
    slug: "bovenaan-in-google-maps",
    title: "Hoe kom je bovenaan in Google Maps?",
    seoTitle: "Bovenaan in Google Maps: zo pak je het aan",
    description:
      "Hoe Google de volgorde in Maps bepaalt en wat je als lokale KMO zelf kan doen: je bedrijfsprofiel, reviews, je website en wat je beter laat.",
    intro:
      "Wie ‘loodgieter Mechelen’ of ‘kapper in de buurt’ zoekt, kijkt eerst naar de kaart. Zo bepaalt Google wie daar bovenaan staat, en dit kan je er zelf aan doen.",
    teaser: "Je bedrijfsprofiel, reviews en je website: wat telt voor Google en wat je beter laat.",
    label: "Lokale SEO",
    updated: "2026-12-14",
    service: { slug: "lokale-seo", label: "Lokale SEO" },
    cta: "audit",
    sections: [
      {
        id: "hoe-google-kiest",
        title: "Hoe Google de volgorde bepaalt",
        content: (
          <>
            <p>Google zegt het zelf: de lokale resultaten hangen vooral af van drie dingen.</p>
            <ul>
              <li>
                <strong>Relevantie:</strong> past je profiel bij wat iemand zoekt? Een profiel dat
                duidelijk zegt wat je doet, wint van een profiel met alleen een naam en een adres.
              </li>
              <li>
                <strong>Afstand:</strong> hoe ver ben je van de zoeker, of van de plaats in de
                zoekopdracht? Daar kan je weinig aan veranderen.
              </li>
              <li>
                <strong>Bekendheid:</strong> hoe bekend is je zaak, online en offline? Reviews,
                links naar je site en vermeldingen op andere sites tellen hier mee.
              </li>
            </ul>
            <p>
              Een plek bovenaan kan je niet kopen: betaalde advertenties staan apart en zijn
              gemarkeerd. Wie je een gegarandeerde top drie belooft, belooft iets wat niemand in
              handen heeft.
            </p>
          </>
        ),
      },
      {
        id: "bedrijfsprofiel",
        title: "Stap 1: vul je Google Bedrijfsprofiel volledig in",
        content: (
          <>
            <p>
              Je Google Bedrijfsprofiel is wat mensen zien in Maps en rechts naast de
              zoekresultaten. Het is gratis, en het is het eerste wat je in orde brengt.
            </p>
            <ul>
              <li>
                <strong>Claim en bevestig je profiel</strong> via Google, zodat jij het beheert en
                niet iemand anders.
              </li>
              <li>
                <strong>Kies de juiste hoofdcategorie.</strong> ‘Elektricien’ is beter dan
                ‘Bedrijf’. Voeg daarna enkel extra categorieën toe die echt kloppen.
              </li>
              <li>
                <strong>Vul alles in:</strong> openingsuren (ook op feestdagen), je diensten, je
                werkgebied als je bij klanten langsgaat, een korte beschrijving en een link naar je
                site.
              </li>
              <li>
                <strong>Zet echte foto’s online</strong> van je zaak, je team en je werk. Een
                profiel met recente foto’s ziet er levend uit.
              </li>
              <li>
                <strong>Houd het actief:</strong> beantwoord vragen, plaats af en toe een update en
                pas je uren aan bij vakantie.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "naam-adres-telefoon",
        title: "Stap 2: overal dezelfde naam, hetzelfde adres en nummer",
        content: (
          <>
            <p>
              Google vergelijkt je gegevens op je profiel, je website en andere sites zoals
              bedrijvengidsen en sociale media. Staat er op de ene plek ‘Bvba Janssens’ met een oud
              adres en op de andere ‘Janssens Dakwerken’, dan twijfelt Google of het om dezelfde
              zaak gaat.
            </p>
            <p>
              Schrijf je naam, adres en telefoonnummer dus overal exact hetzelfde. Verhuisd of van
              nummer veranderd? Pas het dan ook aan in de gidsen waar je vermeld staat.
            </p>
          </>
        ),
      },
      {
        id: "reviews",
        title: "Stap 3: verzamel reviews, elke week een paar",
        content: (
          <>
            <p>
              Reviews helpen op twee manieren: Google ziet dat je zaak bekend is, en wie twijfelt
              tussen jou en een concurrent, leest ze. Een vaste gewoonte werkt beter dan één grote
              actie:
            </p>
            <ul>
              <li>Vraag het meteen na een geslaagde klus of aankoop, als de klant tevreden is.</li>
              <li>
                Maak het makkelijk: stuur de directe reviewlink uit je profiel mee in je mail of per
                sms.
              </li>
              <li>
                Beantwoord elke review, ook de negatieve. Rustig en concreet antwoorden op kritiek
                maakt vaak meer indruk dan tien keer vijf sterren.
              </li>
            </ul>
            <p>
              Wat je niet doet: reviews kopen, zelf schrijven of klanten belonen voor een review.
              Google verbiedt dat, verwijdert zulke reviews en kan je profiel beperken.
            </p>
          </>
        ),
      },
      {
        id: "website",
        title: "Stap 4: maak van je website de basis",
        content: (
          <>
            <p>
              Je profiel linkt naar je site, en Google gebruikt die om te begrijpen wat je doet en
              waar. Een sterke site voor lokale vindbaarheid heeft:
            </p>
            <ul>
              <li>
                <strong>Een pagina per dienst</strong>, met de woorden die klanten zelf gebruiken.
              </li>
              <li>
                <strong>Een pagina per gemeente waar je echt werkt</strong>, met inhoud over die
                plaats en je werk daar. Tien kopieën met enkel een andere plaatsnaam helpen niet.
              </li>
              <li>
                <strong>Snelheid op de gsm.</strong> Wie in Maps zoekt, zit meestal op zijn
                telefoon.
              </li>
              <li>
                <strong>Je gegevens in de code</strong> (structured data), zodat Google je naam,
                adres, uren en diensten foutloos leest.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "wat-niet",
        title: "Wat je beter laat",
        content: (
          <ul>
            <li>
              <strong>Zoekwoorden in je bedrijfsnaam</strong> (‘Janssens Dakwerken Goedkoop
              Mechelen’). Dat mag niet volgens de regels van Google en kan je profiel kosten.
            </li>
            <li>
              <strong>Een adres waar je niet echt zit</strong>, zoals een postbus of een virtueel
              kantoor, om in een andere stad te verschijnen.
            </li>
            <li>
              <strong>Meerdere profielen voor dezelfde zaak.</strong> Eén zaak, één profiel; enkel
              echte vestigingen krijgen elk hun eigen profiel.
            </li>
          </ul>
        ),
      },
      {
        id: "hoe-lang",
        title: "Hoe lang duurt het?",
        content: (
          <>
            <p>
              Een volledig profiel en de eerste reviews merk je soms al na enkele weken. Meestal zie
              je na zes tot twaalf weken duidelijk verschil, en daarna bouwt het verder op zolang je
              actief blijft. Hoe sterk je concurrenten in je regio zijn, speelt mee.
            </p>
            <p>
              Wil je weten waar je vandaag staat? In een{" "}
              <Link href="/website-audit">gratis website-audit</Link> bekijken we je site én je
              Google-profiel, en krijg je de belangrijkste verbeterpunten op een rij.
            </p>
          </>
        ),
      },
    ],
  },
  {
    slug: "website-laten-maken-stappenplan",
    title: "Website laten maken: het stappenplan",
    seoTitle: "Website laten maken: stappenplan voor KMO’s",
    description:
      "Een website laten maken in acht stappen: van doel en budget tot een bureau kiezen, teksten aanleveren en de checklist voor je livegang.",
    intro:
      "Een nieuwe website is een project van enkele weken, en een goede voorbereiding scheelt tijd en geld. Dit zijn de stappen, met de vragen die je beter vooraf stelt.",
    teaser: "Van doel en budget tot de checklist voor je livegang, in acht stappen.",
    label: "Webdesign",
    updated: "2026-12-14",
    service: { slug: "webdesign", label: "Webdesign" },
    cta: "audit",
    sections: [
      {
        id: "doel",
        title: "1. Bepaal wat je site moet opleveren",
        content: (
          <>
            <p>
              ‘Een mooie site’ is geen doel. Kies wat de site concreet moet doen: meer
              offerteaanvragen, minder telefoontjes met dezelfde vragen, online boekingen, of
              personeel vinden. Dat doel bepaalt welke pagina’s je nodig hebt en wat er bovenaan
              elke pagina staat.
            </p>
            <p>
              Schrijf ook op wie je klanten zijn en wat ze willen weten voor ze je contacteren. Die
              vragen worden later je teksten.
            </p>
          </>
        ),
      },
      {
        id: "inhoud",
        title: "2. Maak een lijst van pagina’s en functies",
        content: (
          <>
            <p>Een typische KMO-site heeft:</p>
            <ul>
              <li>een homepage die in één oogopslag zegt wat je doet en voor wie;</li>
              <li>een pagina per dienst of product;</li>
              <li>voorbeelden van je werk of klantverhalen;</li>
              <li>een pagina over je zaak en je team;</li>
              <li>een contactpagina met formulier, adres en openingsuren.</li>
            </ul>
            <p>
              Heb je meer nodig, zoals een boekingsmodule, een offerteformulier, meerdere talen of
              een webshop? Zet het nu al op de lijst: het bepaalt de prijs en de planning.
            </p>
          </>
        ),
      },
      {
        id: "budget",
        title: "3. Leg een budget vast",
        content: (
          <>
            <p>
              De prijs hangt af van het aantal pagina’s, wie de teksten schrijft en welke functies
              je nodig hebt. Ter vergelijking, bij W3BVISION:
            </p>
            <ul>
              <li>
                <strong>Starter</strong> vanaf {eur(starter.price)}: een compacte site, live in{" "}
                {starter.weeks} tot {starter.weeksMax} weken;
              </li>
              <li>
                <strong>Professioneel</strong> vanaf {eur(pro.price)}: meer pagina’s, en we
                schrijven mee aan je teksten;
              </li>
              <li>
                <strong>Groei</strong> vanaf {eur(groei.price)}: de volledige site, met de teksten
                door ons geschreven.
              </li>
            </ul>
            <p>
              Alle bedragen zijn exclusief btw. Reken ook op een vast bedrag per maand voor hosting
              en onderhoud. Met de <Link href="/prijzen#prijsberekenaar">prijsberekenaar</Link> zie
              je meteen wat jouw site kost.
            </p>
          </>
        ),
      },
      {
        id: "bureau-kiezen",
        title: "4. Kies een bureau: stel deze vragen",
        content: (
          <>
            <p>Een portfolio zegt veel, maar deze antwoorden zeggen meer:</p>
            <ul>
              <li>
                <strong>Is de site na de oplevering volledig van mij,</strong> met mijn domein en
                mijn inhoud? Of zit ik vast aan het bureau?
              </li>
              <li>
                <strong>Krijg ik vooraf een vaste prijs,</strong> en wat valt erbuiten?
              </li>
              <li>
                <strong>Wie schrijft de teksten?</strong> Goede teksten maken meer verschil dan het
                ontwerp.
              </li>
              <li>
                <strong>Hoeveel feedbackrondes</strong> zitten erin, en hoe lang duurt het?
              </li>
              <li>
                <strong>Wat gebeurt er na de livegang?</strong> Wie doet updates en back-ups, en wat
                kost dat per maand?
              </li>
              <li>
                <strong>Kan ik zelf teksten en foto’s aanpassen?</strong>
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "materiaal",
        title: "5. Verzamel je teksten, foto’s en logo",
        content: (
          <>
            <p>
              De meeste projecten lopen vertraging op omdat het materiaal niet klaar is. Begin er
              dus vroeg aan:
            </p>
            <ul>
              <li>je logo, liefst als vectorbestand (SVG, AI of PDF);</li>
              <li>
                echte foto’s van je zaak, je team en je werk; een fotograaf voor een halve dag loont
                vaak meer dan stockfoto’s;
              </li>
              <li>de antwoorden op de vragen die klanten je het vaakst stellen;</li>
              <li>reviews of korte reacties van klanten die je mag gebruiken.</li>
            </ul>
          </>
        ),
      },
      {
        id: "ontwerp",
        title: "6. Ontwerp, feedback en bouw",
        content: (
          <>
            <p>
              Je krijgt eerst de structuur en het ontwerp te zien, op desktop en op gsm. Bundel je
              feedback in één ronde en laat één persoon beslissen: tien meningen na elkaar maken een
              project traag en de site niet beter.
            </p>
            <p>
              Kijk vooral naar de gsm-versie. Bij de meeste KMO’s komt het grootste deel van de
              bezoekers via de telefoon.
            </p>
          </>
        ),
      },
      {
        id: "livegang",
        title: "7. De checklist voor je livegang",
        content: (
          <ul>
            <li>
              <strong>Doorverwijzingen:</strong> vervang je een oude site, stuur de oude adressen
              dan door naar de nieuwe pagina’s. Zo verlies je je plek in Google niet.
            </li>
            <li>
              <strong>Formulieren testen:</strong> komt een aanvraag echt aan, en krijgt de klant
              een bevestiging?
            </li>
            <li>
              <strong>Google Search Console</strong> instellen en de sitemap indienen.
            </li>
            <li>
              <strong>Je Google Bedrijfsprofiel</strong> laten linken naar de nieuwe site.
            </li>
            <li>
              <strong>Privacyverklaring en cookies</strong> in orde, en een SSL-certificaat (het
              slotje in de adresbalk).
            </li>
            <li>
              <strong>Snelheid meten</strong> op een gsm, niet alleen op je computer.
            </li>
          </ul>
        ),
      },
      {
        id: "na-livegang",
        title: "8. Na de livegang",
        content: (
          <>
            <p>
              Een site is nooit af. Houd hem veilig met updates en back-ups, zet nieuwe projecten en
              reviews online en kijk elke maand hoeveel aanvragen hij oplevert. Zo zie je wat werkt
              en wat beter kan.
            </p>
            <p>
              Heb je al een site en twijfel je of een nieuwe nodig is? Vraag eerst een{" "}
              <Link href="/website-audit">gratis website-audit</Link>: soms volstaan enkele gerichte
              aanpassingen.
            </p>
          </>
        ),
      },
    ],
  },
  {
    slug: "wanneer-loont-software-op-maat",
    title: "Wanneer loont software op maat?",
    seoTitle: "Software op maat: wanneer loont het voor je KMO?",
    description:
      "Zes signalen dat je KMO baat heeft bij software op maat, wanneer een standaardpakket volstaat en hoe je klein en zonder risico begint.",
    intro:
      "Excel-lijsten, drie programma’s die niet met elkaar praten en dezelfde gegevens twee keer intikken: herkenbaar? Zo weet je of software op maat de moeite waard is, en wanneer niet.",
    teaser: "Zes signalen dat maatwerk loont, en wanneer een standaardpakket volstaat.",
    label: "Software op maat",
    updated: "2026-12-14",
    service: { slug: "web-apps", label: "Web apps & maatwerk" },
    cta: "kennismaking",
    sections: [
      {
        id: "signalen",
        title: "Zes signalen dat maatwerk loont",
        content: (
          <ol>
            <li>
              <strong>Je bedrijf draait op Excel-bestanden</strong> die maar één persoon echt
              begrijpt, en er bestaan drie versies van dezelfde lijst.
            </li>
            <li>
              <strong>Je tikt dezelfde gegevens meerdere keren in:</strong> een aanvraag uit je mail
              in je planning, daarna in je offerte en daarna in je boekhouding.
            </li>
            <li>
              <strong>Je werkt rond je software heen</strong> omdat het pakket niet doet wat jouw
              manier van werken vraagt.
            </li>
            <li>
              <strong>Je betaalt licenties per gebruiker</strong> voor een groot pakket waarvan je
              maar een klein deel gebruikt.
            </li>
            <li>
              <strong>Klanten of medewerkers bellen voor informatie</strong> die ze zelf zouden
              kunnen opzoeken: de stand van een bestelling, een planning of een document.
            </li>
            <li>
              <strong>Groeien loopt vast:</strong> elke nieuwe klant of medewerker betekent meer
              handwerk, niet meer omzet.
            </li>
          </ol>
        ),
      },
      {
        id: "niet-doen",
        title: "Wanneer je beter geen maatwerk laat bouwen",
        content: (
          <>
            <p>
              Voor veel taken bestaat al goede software. Boekhouding, loonadministratie en een
              gewone webshop laat je beter over aan een standaardpakket: dat is goedkoper en wordt
              door anderen onderhouden.
            </p>
            <p>
              Maatwerk loont waar jouw werkwijze anders is dan die van anderen, en waar dat verschil
              je tijd of klanten kost. Vaak is het slimste antwoord een combinatie: je bestaande
              pakketten blijven, en een kleine toepassing op maat verbindt ze en vult het gat.
            </p>
          </>
        ),
      },
      {
        id: "rekenvoorbeeld",
        title: "Een eenvoudig rekenvoorbeeld",
        content: (
          <>
            <p>
              Stel: drie medewerkers verliezen elk vier uur per week aan overtikken, zoeken en
              nabellen. Dat is twaalf uur per week, of zo’n 550 uur per jaar bij 46 werkweken. Aan €
              40 per uur kost dat handwerk ongeveer € 22.000 per jaar.
            </p>
            <p>
              Vul je eigen cijfers in: het aantal mensen, de uren en wat een uur je kost. Ligt het
              resultaat duidelijk boven de prijs van de software, dan is het de moeite waard om het
              eens te bekijken.
            </p>
          </>
        ),
      },
      {
        id: "klein-beginnen",
        title: "Begin klein, met een prototype",
        content: (
          <>
            <p>
              Het grootste risico bij maatwerk is software bouwen die niemand gebruikt. Daarom begin
              je niet met programmeren, maar met een analyse en een klikbaar prototype: je klikt
              door de belangrijkste schermen, nog voor er code geschreven is.
            </p>
            <p>
              Bij W3BVISION kost die start {eur(app.from)} tot {eur(app.to)}, en na week vier heb je
              een klikbaar prototype. Bouw je verder, dan wordt dat bedrag volledig verrekend. Een
              typisch project kost daarna tussen {eur(WEB_APP_RANGE.from)} en{" "}
              {eur(WEB_APP_RANGE.to)}, met een vaste prijs vooraf en de broncode op jouw naam.
            </p>
          </>
        ),
      },
      {
        id: "vragen",
        title: "Vragen voor je begint",
        content: (
          <ul>
            <li>Welke taak kost ons vandaag de meeste tijd, en hoeveel per week?</li>
            <li>Wie gaat de software dagelijks gebruiken, en wat hebben zij nodig?</li>
            <li>Met welke programma’s moet het praten?</li>
            <li>Wat is het kleinste stuk dat al verschil maakt?</li>
            <li>Wie is eigenaar van de software en de broncode als het klaar is?</li>
          </ul>
        ),
      },
    ],
  },
  {
    slug: "ai-voor-kmo-waar-begin-je",
    title: "AI voor je KMO: waar begin je?",
    seoTitle: "AI voor KMO’s: waar begin je en wat levert het op?",
    description:
      "Wat AI vandaag goed kan voor een KMO, wat (nog) niet, waar de winst zit en hoe je in vier stappen veilig begint met een eerste automatisatie.",
    intro:
      "Iedereen praat over AI, maar wat heb je er als KMO concreet aan? Een nuchtere gids: waar AI je vandaag tijd bespaart, waar je beter voorzichtig bent en hoe je begint.",
    teaser: "Wat AI vandaag goed kan, wat niet, en hoe je veilig begint.",
    label: "AI & automatisaties",
    updated: "2026-12-14",
    service: { slug: "ai-automatisaties", label: "AI & automatisaties" },
    cta: "kennismaking",
    sections: [
      {
        id: "wat-het-kan",
        title: "Wat AI vandaag goed kan",
        content: (
          <>
            <p>AI is sterk in taken met veel tekst en een vast patroon:</p>
            <ul>
              <li>
                <strong>Aanvragen verwerken:</strong> een mail of formulier lezen, de belangrijkste
                gegevens eruit halen en in je planning of CRM zetten.
              </li>
              <li>
                <strong>Offertes en antwoorden voorbereiden</strong> op basis van je prijzen en
                eerdere offertes, zodat jij enkel nog nakijkt en verstuurt.
              </li>
              <li>
                <strong>Vragen van klanten beantwoorden</strong> over je diensten, uren en prijzen,
                ook ’s avonds en in het weekend.
              </li>
              <li>
                <strong>Opvolgen:</strong> een herinnering sturen als een offerte openstaat of een
                afspraak nadert.
              </li>
              <li>
                <strong>Samenvatten en ordenen:</strong> lange documenten, notities of mails in een
                paar regels.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "wat-niet",
        title: "Waar je voorzichtig bent",
        content: (
          <>
            <p>
              AI kan zich vergissen en klinkt daarbij even overtuigd. Laat het dus geen beslissingen
              nemen die geld of klanten kosten zonder dat iemand meekijkt, zoals een prijs
              bevestigen of een klacht afhandelen.
            </p>
            <p>
              Een goede chatbot of assistent werkt enkel met jouw informatie en verwijst door naar
              een mens als hij het antwoord niet zeker weet. Zo blijft het betrouwbaar.
            </p>
          </>
        ),
      },
      {
        id: "waar-de-winst-zit",
        title: "Waar de winst zit",
        content: (
          <>
            <p>
              De grootste winst zit zelden in iets spectaculairs, maar in werk dat elke dag
              terugkomt. Een vuistregel: kost een taak meerdere uren per week, verloopt ze telkens
              op dezelfde manier en is ze saai? Dan is het een goede kandidaat.
            </p>
            <p>
              Vaak heb je daarvoor niet eens AI nodig: een gewone automatisatie die twee programma’s
              koppelt, doet al veel. AI komt erbij waar tekst gelezen of geschreven moet worden.
            </p>
          </>
        ),
      },
      {
        id: "vier-stappen",
        title: "Zo begin je, in vier stappen",
        content: (
          <ol>
            <li>
              <strong>Kies één proces,</strong> bijvoorbeeld van aanvraag tot offerte. Niet alles
              tegelijk.
            </li>
            <li>
              <strong>Meet wat het vandaag kost:</strong> hoeveel aanvragen per week, en hoeveel
              minuten per aanvraag.
            </li>
            <li>
              <strong>Bouw een eerste versie en test die naast je huidige werkwijze.</strong> Zo
              loopt er niets mis met echte klanten, en zie je zwart op wit wat het oplevert.
            </li>
            <li>
              <strong>Schakel pas over als het werkt,</strong> en breid daarna stap voor stap uit.
            </li>
          </ol>
        ),
      },
      {
        id: "privacy",
        title: "En je gegevens?",
        content: (
          <>
            <p>
              Werk je met gegevens van klanten, dan geldt de GDPR. Vraag dus waar de gegevens
              verwerkt worden, of ze gebruikt worden om AI-modellen te trainen, en of er een
              verwerkersovereenkomst is. Deel niet meer gegevens dan de taak nodig heeft.
            </p>
          </>
        ),
      },
      {
        id: "kost",
        title: "Wat kost het?",
        content: (
          <p>
            Bij W3BVISION start je met een procesanalyse van {eur(ai.from)}: daarin zoeken we waar
            de meeste tijd zit en berekenen we wat automatiseren oplevert. Een automatisatie kost
            daarna vanaf {eur(MAATWERK_FROM.Automatisatie)}, exclusief btw, met een vaste prijs
            vooraf. In een <Link href="/contact">kennismaking van 30 minuten</Link> weet je of het
            voor jouw zaak de moeite loont.
          </p>
        ),
      },
    ],
  },
];

export const gids = (slug: string) => GIDSEN.find((g) => g.slug === slug);
