import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import {
  AUTOMATIONS,
  ONDERHOUD,
  SOFTWARE,
  SUBSCRIPTION_MONTHS,
  WEBSITES,
  extra,
  fmt,
  lowestPrice,
} from "@/lib/pricing";
import { srcSet } from "@/lib/responsive";

/**
 * Blogartikelen op /blog/<slug> (app/blog). Elk artikel beantwoordt één vraag die KMO’s in Google stellen en
 * eindigt bij de gratis website-audit of een kennismaking. Bedragen komen uit lib/pricing.ts, de werkwijze uit
 * data/services-design.json: pas je daar iets aan, kijk dan ook hier.
 * `date` is de datum van publicatie of de laatste inhoudelijke wijziging (ISO), die staat ook in de structured
 * data. `cover` kiest de omslag (components/blog/BlogCover.tsx). Nieuwste artikel bovenaan: dat wordt uitgelicht.
 */
export type PostSectie = { id: string; title: string; content: ReactNode };
export const CATEGORIEEN = [
  "Webdesign",
  "Lokale SEO",
  "Software op maat",
  "AI & automatisaties",
  "Onderhoud & hosting",
] as const;
export type Categorie = (typeof CATEGORIEEN)[number];
export type Cover = "maps" | "stappen" | "software" | "ai" | "prijs" | "onderhoud";
export type Post = {
  slug: string;
  /** Titel op de pagina (h1). */
  title: string;
  /** Paginatitel in de browser en in Google, zonder "| W3BVISION". */
  seoTitle: string;
  description: string;
  /** Eén of twee zinnen onder de titel en op de kaart in het overzicht. */
  excerpt: string;
  category: Categorie;
  date: string;
  cover: Cover;
  /** Omslagfoto in public/images/blog/<slug>.webp (Pexels-licentie: gratis, ook commercieel). `bron` is de
   *  pagina op Pexels, enkel als naslag. Zonder foto valt de omslag terug op de tekening van `cover`. */
  foto?: { width: number; height: number; bron: string };
  service: { slug: string; label: string };
  cta: "audit" | "kennismaking";
  sections: PostSectie[];
  faq: { q: string; a: string }[];
  tags: string[];
};

const eur = (n: number) => `€ ${fmt(n)}`;
/** "€ 750" of "vanaf € 750". */
const vanaf = (p: { price: number; from?: boolean }) => `${p.from ? "vanaf " : ""}${eur(p.price)}`;
const [essential, business, premium] = WEBSITES;
const [, care, maintenance, growth] = ONDERHOUD;
const [autoStarter, autoBusiness, autoPremium] = AUTOMATIONS;
const [dashboard, portaal] = SOFTWARE;
const spoed = extra("spoed").percent;
const looptijd = `Een abonnement wordt vooraf gefactureerd en heeft een eerste looptijd van ${SUBSCRIPTION_MONTHS} maanden, tenzij we iets anders afspreken.`;

export const POSTS: Post[] = [
  {
    slug: "wat-kost-een-website-laten-maken",
    title: "Wat kost een website laten maken?",
    seoTitle: "Wat kost een website laten maken? Eerlijke prijzen",
    description:
      "Wat een website voor een KMO kost: de prijzen per pakket, wat de prijs bepaalt, de kosten per maand en de extra’s, met echte bedragen.",
    excerpt:
      "Van een paar honderd euro tot tienduizenden: de prijzen lopen ver uiteen. Wat bepaalt de prijs, wat kost een KMO-site echt, en waar let je op in een offerte?",
    category: "Webdesign",
    date: "2026-12-14",
    cover: "prijs",
    foto: { width: 2400, height: 1600, bron: "https://www.pexels.com/photo/8296979/" },
    faq: [
      {
        q: "Wat kost een eenvoudige website bij W3BVISION?",
        a: `Een one-page site (${essential.name}) kost ${eur(essential.price)} exclusief btw, met tot 5 inhoudelijke secties, een contactformulier en ${essential.rounds} feedbackrondes.`,
      },
      {
        q: "Zijn er ook kosten per maand?",
        a: `Ja: hosting en onderhoud. Bij W3BVISION is dat ${eur(care.price)}, ${eur(maintenance.price)} of ${eur(growth.price)} per maand, afhankelijk van wat erin zit. ${looptijd}`,
      },
      {
        q: "Hoe weet ik vooraf wat mijn site kost?",
        a: "Met de prijsberekenaar op de prijzenpagina zie je meteen wat je keuzes kosten. Na een gratis kennismaking leggen we alles vast in een voorstel, zonder verrassingen achteraf.",
      },
    ],
    tags: ["prijs website", "website laten maken", "webdesign", "offerte"],
    service: { slug: "webdesign", label: "Webdesign" },
    cta: "audit",
    sections: [
      {
        id: "waarom-verschil",
        title: "Waarom de prijzen zo ver uiteenlopen",
        content: (
          <>
            <p>
              Vraag drie offertes aan en je krijgt drie heel verschillende bedragen. Dat komt omdat
              ‘een website’ veel kan betekenen: een sjabloon dat je zelf invult, een site op maat
              met teksten die verkopen, of een platform met boekingen en koppelingen.
            </p>
            <p>De prijs hangt vooral af van vier dingen:</p>
            <ul>
              <li>
                <strong>Het aantal pagina’s</strong> en hoeveel verschillende soorten pagina’s er
                zijn.
              </li>
              <li>
                <strong>Wie de teksten schrijft.</strong> Goede teksten kosten tijd, maar maken het
                verschil tussen bezoekers en aanvragen.
              </li>
              <li>
                <strong>Ontwerp op maat of een sjabloon.</strong>
              </li>
              <li>
                <strong>Functies</strong> zoals boekingen, een offerteformulier, meerdere talen of
                een webshop.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "prijzen",
        title: "Wat een KMO-site kost bij W3BVISION",
        content: (
          <>
            <p>Ter vergelijking, onze vaste prijzen, exclusief btw:</p>
            <ul>
              <li>
                <strong>
                  {essential.name}, {eur(essential.price)}:
                </strong>{" "}
                een one-page site met tot 5 secties en een contactformulier.
              </li>
              <li>
                <strong>
                  {business.name}, {eur(business.price)}:
                </strong>{" "}
                tot {business.pages} pagina’s, met contact- en offerteformulieren en
                conversietracking.
              </li>
              <li>
                <strong>
                  {premium.name}, {eur(premium.price)}:
                </strong>{" "}
                tot {premium.pages} pagina’s, met een CMS, geavanceerde formulieren, animaties en
                basis API-integraties.
              </li>
            </ul>
            <p>
              Een webshop start bij {eur(lowestPrice("webshop"))}. In elk pakket zitten een ontwerp
              op maat, een site die op elk scherm werkt, de SEO-basis, analytics en een snelle
              laadtijd. De teksten lever je zelf aan, of je laat ze schrijven voor{" "}
              {eur(extra("copywriting").price)} per pagina.
            </p>
          </>
        ),
      },
      {
        id: "extras",
        title: "Extra’s die de prijs bepalen",
        content: (
          <ul>
            <li>Een extra pagina: {eur(extra("pagina").price)}.</li>
            <li>Een extra feedbackronde: {eur(extra("feedback").price)}.</li>
            <li>Teksten laten schrijven: {eur(extra("copywriting").price)} per pagina.</li>
            <li>
              Gevonden worden in meer gemeenten: SEO setup voor {eur(extra("seo-setup").price)} of
              uitgebreide SEO {vanaf(extra("seo-plus"))}.
            </li>
            <li>
              Een koppeling met je CRM of een andere tool: {vanaf(extra("koppeling"))} per
              integratie.
            </li>
            <li>Een migratie van je huidige website: {vanaf(extra("migratie"))}.</li>
            <li>Extra development: {eur(extra("development").price)} per uur.</li>
            <li>Een spoedoplevering: {spoed} % bovenop de projectprijs.</li>
            <li>
              Een AI-chatbot op je site is een apart project, dat start bij{" "}
              {eur(lowestPrice("chatbot"))}. Het verbruik van de AI betaal je rechtstreeks aan de
              AI-provider.
            </li>
          </ul>
        ),
      },
      {
        id: "per-maand",
        title: "Vergeet de kosten per maand niet",
        content: (
          <>
            <p>
              Een website heeft hosting, updates en back-ups nodig. Sommige bureaus rekenen dat
              apart aan, andere stoppen het in een abonnement. Vraag het altijd na. Bij W3BVISION
              kost onderhoud en hosting {eur(care.price)} ({care.name}), {eur(maintenance.price)} (
              {maintenance.name}) of {eur(growth.price)} ({growth.name}) per maand. {looptijd}
            </p>
            <p>
              Een domeinnaam komt er nog bij, maar die kost meestal maar enkele euro’s per jaar.
            </p>
          </>
        ),
      },
      {
        id: "goedkoop",
        title: "Is een goedkope site een slecht idee?",
        content: (
          <>
            <p>
              Niet altijd. Een eenvoudige site met je gegevens en diensten kan volstaan als je
              vooral via mond-tot-mondreclame werkt. Maar let op deze valkuilen:
            </p>
            <ul>
              <li>
                De site blijft eigendom van het bureau, en je kan niet weg zonder alles kwijt te
                zijn.
              </li>
              <li>Je betaalt een laag bedrag vooraf, maar een hoog abonnement zonder einde.</li>
              <li>Er staan geen teksten in die vertellen waarom een klant voor jou kiest.</li>
              <li>De site is traag op de gsm, waardoor bezoekers afhaken.</li>
            </ul>
          </>
        ),
      },
      {
        id: "offerte",
        title: "Zo vergelijk je offertes",
        content: (
          <>
            <p>Leg offertes naast elkaar en vraag bij elke offerte:</p>
            <ul>
              <li>Is dit een vaste prijs, en wat valt erbuiten?</li>
              <li>Hoeveel pagina’s en feedbackrondes zitten erin?</li>
              <li>Wie schrijft de teksten?</li>
              <li>Wat kost de site per maand na de livegang?</li>
              <li>Is de site, het domein en de inhoud daarna van mij?</li>
            </ul>
            <p>
              Benieuwd wat jouw site kost? Met de{" "}
              <Link href="/prijzen#prijsberekenaar">prijsberekenaar</Link> zie je het meteen. Heb je
              al een site? Vraag dan eerst een{" "}
              <Link href="/website-audit">gratis website-audit</Link>.
            </p>
          </>
        ),
      },
    ],
  },
  {
    slug: "bovenaan-in-google-maps",
    title: "Hoe kom je bovenaan in Google Maps?",
    seoTitle: "Bovenaan in Google Maps: zo pak je het aan",
    description:
      "Hoe Google de volgorde in Maps bepaalt en wat je als lokale KMO zelf kan doen: je bedrijfsprofiel, reviews, je website en wat je beter laat.",
    excerpt:
      "Wie ‘loodgieter Mechelen’ of ‘kapper in de buurt’ zoekt, kijkt eerst naar de kaart. Zo bepaalt Google wie daar bovenaan staat, en dit kan je er zelf aan doen.",
    category: "Lokale SEO",
    date: "2026-12-14",
    service: { slug: "lokale-seo", label: "Lokale SEO" },
    cta: "audit",
    cover: "maps",
    foto: { width: 2400, height: 1600, bron: "https://www.pexels.com/photo/5448160/" },
    faq: [
      {
        q: "Kost een Google Bedrijfsprofiel iets?",
        a: "Nee. Een Google Bedrijfsprofiel aanmaken en beheren is gratis. Je betaalt enkel als je zelf advertenties wil tonen.",
      },
      {
        q: "Kan ik in Google Maps staan zonder winkel of kantoor?",
        a: "Ja. Ga je bij klanten langs, dan stel je een werkgebied in en verberg je je adres. Je verschijnt dan in de gemeenten waar je echt werkt.",
      },
      {
        q: "Helpen reviews echt om hoger te staan?",
        a: "Reviews tellen mee voor de bekendheid van je zaak, en ze overtuigen wie twijfelt. Een regelmatige stroom echte reviews werkt beter dan veel reviews in één keer.",
      },
    ],
    tags: ["Google Maps", "Google Bedrijfsprofiel", "reviews", "lokale SEO"],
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
    excerpt:
      "Een nieuwe website is een project van enkele weken, en een goede voorbereiding scheelt tijd en geld. Dit zijn de stappen, met de vragen die je beter vooraf stelt.",
    category: "Webdesign",
    date: "2026-12-14",
    service: { slug: "webdesign", label: "Webdesign" },
    cta: "audit",
    cover: "stappen",
    foto: { width: 2400, height: 1600, bron: "https://www.pexels.com/photo/196645/" },
    faq: [
      {
        q: "Hoe lang duurt het om een website te laten maken?",
        a: `Dat hangt af van de omvang van je site en hoe snel je feedback en materiaal klaar zijn. Bij W3BVISION leggen we de planning en de opleverdatum per project vast, nog voor we beginnen. Moet het sneller, dan kan het met een spoedoplevering (+${spoed} %).`,
      },
      {
        q: "Moet ik zelf de teksten schrijven?",
        a: `Dat hoeft niet. Je kan ze zelf aanleveren, want niemand kent je zaak beter, of ze laten schrijven: copywriting kost ${eur(extra("copywriting").price)} per pagina.`,
      },
      {
        q: "Is de website daarna van mij?",
        a: "Bij W3BVISION wel: na de oplevering zijn je website, je domein en je inhoud volledig van jou.",
      },
    ],
    tags: ["website laten maken", "stappenplan", "webdesign", "livegang"],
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
              Heb je meer nodig, zoals een offerteformulier, een koppeling met je CRM of een
              webshop? Zet het nu al op de lijst: het bepaalt de prijs en de planning.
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
              De prijs hangt af van het aantal pagina’s en welke functies je nodig hebt. Ter
              vergelijking, bij W3BVISION:
            </p>
            <ul>
              <li>
                <strong>{essential.name}</strong> {eur(essential.price)}: een one-page site met tot
                5 secties;
              </li>
              <li>
                <strong>{business.name}</strong> {eur(business.price)}: tot {business.pages}{" "}
                pagina’s, met contact- en offerteformulieren;
              </li>
              <li>
                <strong>{premium.name}</strong> {eur(premium.price)}: tot {premium.pages} pagina’s,
                met een CMS, animaties en geavanceerde formulieren.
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
    excerpt:
      "Excel-lijsten, drie programma’s die niet met elkaar praten en dezelfde gegevens twee keer intikken: herkenbaar? Zo weet je of software op maat de moeite waard is, en wanneer niet.",
    category: "Software op maat",
    date: "2026-12-14",
    service: { slug: "web-apps", label: "Web apps & maatwerk" },
    cta: "kennismaking",
    cover: "software",
    foto: { width: 2400, height: 1600, bron: "https://www.pexels.com/photo/6474459/" },
    faq: [
      {
        q: "Is maatwerk niet altijd duurder dan een pakket?",
        a: "Bij de start soms wel. Maar je betaalt geen licenties voor functies die je niet gebruikt en je werkt niet langer rond je software heen. Op termijn is maatwerk vaak voordeliger.",
      },
      {
        q: "Hoe lang duurt het bouwen van software op maat?",
        a: "Dat hangt af van de omvang: een dashboard staat er sneller dan een volledig platform. De planning leggen we per project vast, en je klikt eerst door een prototype, nog voor er code geschreven is.",
      },
      {
        q: "Wie is eigenaar van de software?",
        a: "Bij W3BVISION jij: na de oplevering zijn de software en de broncode van jou.",
      },
    ],
    tags: ["software op maat", "web app", "Excel", "digitaliseren"],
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
              40 per uur kost dat handwerk ongeveer € 22.000 per jaar.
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
              Bij W3BVISION kost software op maat vanaf {eur(dashboard.price)} voor een dashboard en
              vanaf {eur(portaal.price)} voor een klantenportaal, exclusief btw. Na de analyse krijg
              je de definitieve prijs, en de broncode staat op jouw naam. Voor complexe
              softwareprojecten werken we met offertes op maat.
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
    excerpt:
      "Iedereen praat over AI, maar wat heb je er als KMO concreet aan? Een nuchtere gids: waar AI je vandaag tijd bespaart, waar je beter voorzichtig bent en hoe je begint.",
    category: "AI & automatisaties",
    date: "2026-12-14",
    service: { slug: "ai-automatisaties", label: "AI & automatisaties" },
    cta: "kennismaking",
    cover: "ai",
    foto: { width: 2400, height: 1600, bron: "https://www.pexels.com/photo/4491912/" },
    faq: [
      {
        q: "Heb ik technische kennis nodig om AI te gebruiken?",
        a: "Nee. Wij bouwen de automatisaties, en met AI-onderhoud houden we ze ook in het oog. Jij krijgt een korte training en ziet in één overzicht wat er automatisch gebeurt.",
      },
      {
        q: "Is een AI-chatbot betrouwbaar?",
        a: "Een chatbot is zo goed als de informatie die hij krijgt. Laat hem enkel met jouw informatie werken en doorverwijzen naar een mens als hij het antwoord niet zeker weet.",
      },
      {
        q: "Welke taak automatiseer ik best eerst?",
        a: "Een taak die elke week meerdere uren kost en telkens op dezelfde manier verloopt, zoals aanvragen verwerken of offertes opvolgen.",
      },
    ],
    tags: ["AI", "automatisatie", "chatbot", "offertes"],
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
          <>
            <p>
              Bij W3BVISION kost een automatisatie {eur(autoStarter.price)} ({autoStarter.name},{" "}
              {autoStarter.workflows} workflow), {eur(autoBusiness.price)} ({autoBusiness.name}, tot{" "}
              {autoBusiness.workflows} workflows) of {eur(autoPremium.price)} ({autoPremium.name},
              tot {autoPremium.workflows} workflows), exclusief btw. Een AI-chatbot voor je website
              start bij {eur(lowestPrice("chatbot"))}.
            </p>
            <p>
              Het verbruik van de AI zelf zit niet in die prijzen. Je opent een eigen account bij de
              AI-provider, die het verbruik rechtstreeks aan jou factureert. Zo zie je zelf wat het
              kost. Regel je dat liever niet zelf? Dan beheren wij het gebruik, met een afgesproken
              budget en limieten. In een <Link href="/contact">kennismaking van 30 minuten</Link>{" "}
              weet je of het voor jouw zaak de moeite loont.
            </p>
          </>
        ),
      },
    ],
  },
  {
    slug: "website-onderhoud-wat-zit-erin",
    title: "Website-onderhoud: wat zit erin en heb je het nodig?",
    seoTitle: "Website-onderhoud: wat zit erin en heb je het nodig?",
    description:
      "Wat website-onderhoud inhoudt, waarom een site zonder onderhoud risico loopt en waar je op let bij een onderhoudspakket, met echte prijzen.",
    excerpt:
      "Een website is nooit helemaal af. Wat houdt onderhoud in, wat gebeurt er als je het overslaat, en waar let je op bij een onderhoudspakket?",
    category: "Onderhoud & hosting",
    date: "2026-12-14",
    cover: "onderhoud",
    foto: { width: 2400, height: 1589, bron: "https://www.pexels.com/photo/574080/" },
    faq: [
      {
        q: "Wat kost website-onderhoud bij W3BVISION?",
        a: `Eén vast bedrag per maand: ${eur(care.price)} (${care.name}), ${eur(maintenance.price)} (${maintenance.name}) of ${eur(growth.price)} (${growth.name}), exclusief btw. ${looptijd}`,
      },
      {
        q: "Kan ik overstappen met een site die niet door jullie gebouwd is?",
        a: "Ja. We starten met een gratis check en zeggen eerlijk of overstappen de moeite waard is. Daarna ben je in vijf werkdagen overgestapt, zonder dat je site offline gaat.",
      },
      {
        q: "Zijn kleine aanpassingen inbegrepen?",
        a: `Vanaf ${maintenance.name} wel: 1 uur per maand bij ${maintenance.name}, 3 uur bij ${growth.name}. Grotere aanpassingen bespreken we vooraf.`,
      },
    ],
    tags: ["website onderhoud", "hosting", "back-ups", "beveiliging"],
    service: { slug: "onderhoud-hosting", label: "Onderhoud & hosting" },
    cta: "audit",
    sections: [
      {
        id: "wat-is-het",
        title: "Wat is website-onderhoud?",
        content: (
          <>
            <p>
              Onderhoud is alles wat nodig is om je site snel, veilig en up-to-date te houden nadat
              hij live staat. Meestal gaat het om:
            </p>
            <ul>
              <li>
                <strong>Hosting:</strong> de server waarop je site draait, met een SSL-certificaat
                (het slotje in de adresbalk).
              </li>
              <li>
                <strong>Updates</strong> van de software, plugins en onderdelen waarop je site
                gebouwd is.
              </li>
              <li>
                <strong>Back-ups,</strong> liefst elke dag en op een andere plek dan je site zelf.
              </li>
              <li>
                <strong>Monitoring:</strong> een melding als je site plat ligt of trager wordt.
              </li>
              <li>
                <strong>Kleine aanpassingen</strong> zoals een nieuwe foto, tekst of openingsuren.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "zonder-onderhoud",
        title: "Wat gebeurt er als je het overslaat?",
        content: (
          <>
            <p>Een site zonder onderhoud werkt vaak nog een tijd gewoon. Tot er iets misgaat:</p>
            <ul>
              <li>
                <strong>Lekken in verouderde software</strong> worden misbruikt om spam te versturen
                of je bezoekers door te sturen naar andere sites.
              </li>
              <li>
                <strong>Na een fout of een hack is er geen recente back-up,</strong> en moet je site
                deels opnieuw gemaakt worden.
              </li>
              <li>
                <strong>Formulieren werken niet meer</strong> zonder dat iemand het merkt, en
                aanvragen gaan verloren.
              </li>
              <li>
                <strong>De site wordt trager,</strong> waardoor bezoekers afhaken en je in Google
                zakt.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "zelf-of-laten-doen",
        title: "Zelf doen of laten doen?",
        content: (
          <>
            <p>
              Heb je tijd en wat technische kennis, dan kan je veel zelf: updates installeren,
              back-ups controleren en je formulieren af en toe testen. Doe het dan wel vast,
              bijvoorbeeld elke eerste maandag van de maand.
            </p>
            <p>
              Laat je het liever over aan iemand anders, kies dan een vast pakket per maand. Dan
              weet je wat het kost en word je gewaarschuwd als er iets misloopt.
            </p>
          </>
        ),
      },
      {
        id: "pakket-kiezen",
        title: "Waar let je op bij een onderhoudspakket?",
        content: (
          <ul>
            <li>Hoe vaak worden er back-ups gemaakt, en waar worden ze bewaard?</li>
            <li>Wie houdt in het oog of je site online is, en hoe snel wordt er gereageerd?</li>
            <li>Zitten kleine aanpassingen erin, en hoeveel?</li>
            <li>Hoe lang loopt het contract, en hoe zeg je het op?</li>
            <li>Krijg je een volledige kopie van je site als je stopt?</li>
          </ul>
        ),
      },
      {
        id: "prijs",
        title: "Wat kost het?",
        content: (
          <>
            <p>
              Bij W3BVISION betaal je één vast bedrag per maand, exclusief btw:{" "}
              <strong>{care.name}</strong> {eur(care.price)}, <strong>{maintenance.name}</strong>{" "}
              {eur(maintenance.price)} of <strong>{growth.name}</strong> {eur(growth.price)}. In elk
              pakket zitten hosting met SSL, back-ups en monitoring. Vanaf {maintenance.name} komen
              daar updates, beveiligingscontroles en 1 uur kleine aanpassingen per maand bij.{" "}
              {growth.name} geeft 3 uur aanpassingen, prioritaire ondersteuning en een maandrapport.{" "}
              {looptijd}
            </p>
            <p>
              Twijfel je of je huidige site nog in orde is? In een{" "}
              <Link href="/website-audit">gratis website-audit</Link> bekijken we snelheid,
              beveiliging en vindbaarheid.
            </p>
          </>
        ),
      },
    ],
  },
];

export const post = (slug: string) => POSTS.find((p) => p.slug === slug);

/** Alle tekst in een stuk JSX, om de woorden te tellen voor de leestijd. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** Leestijd in minuten (± 200 woorden per minuut), met de veelgestelde vragen erbij. */
export function leestijd(p: Post) {
  const text = [
    p.excerpt,
    ...p.sections.map((s) => s.title + " " + textOf(s.content)),
    ...p.faq.map((f) => f.q + " " + f.a),
  ].join(" ");
  return Math.max(2, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}

/** "14 december 2026". */
export const datumLabel = (iso: string) =>
  new Date(iso + "T12:00:00").toLocaleDateString("nl-BE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export type CoverFoto = { src: string; srcSet?: string; width: number; height: number };
/** De omslagfoto van een artikel met zijn kleinere versies (lib/responsive.ts), of undefined zonder foto. */
export function coverFoto(p: Post): CoverFoto | undefined {
  if (!p.foto) return undefined;
  const src = `/images/blog/${p.slug}.webp`;
  return { src, srcSet: srcSet(src), width: p.foto.width, height: p.foto.height };
}
