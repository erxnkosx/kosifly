/**
 * Gemeentepagina’s (/regio/<slug>): één pagina per gemeente in ons werkgebied, elk met eigen inhoud (ligging,
 * deelgemeenten, wat lokaal telt, voorbeelden van zoekopdrachten en cases in de buurt). Geen kopieën met enkel een
 * andere plaatsnaam: zulke pagina’s straft Google af. Afstanden zijn hemelsbreed vanaf Puurs-Sint-Amands.
 */
export type Gemeente = {
  slug: string;
  naam: string;
  provincie: string;
  groep: GroepId;
  /** Deelgemeenten (of districten, of gemeenten voor Brussel), zonder de hoofdgemeente zelf. */
  delen: readonly string[];
  /** Hoe `delen` heten op deze plek. */
  delenLabel: "Deelgemeenten" | "Districten" | "Gemeenten";
  /** Hemelsbreed vanaf Puurs-Sint-Amands, in km; 0 voor onze eigen gemeente. */
  km: number;
  /** Ligging en karakter, twee zinnen. */
  intro: string;
  /** Wat lokaal telt om gevonden te worden en klanten te winnen. */
  aanpak: string;
  /** Zoekopdrachten zoals klanten ze typen (voorbeelden, geen cijfers). */
  zoekopdrachten: readonly string[];
  /** Cases om te tonen (slugs uit lib/projects.ts), dichtstbij eerst. */
  cases: readonly string[];
  /** Gemeenten in de buurt (slugs), voor interne links. */
  buren: readonly string[];
  /** Eén vraag die alleen hier speelt. */
  vraag: { q: string; a: string };
};

/** Prijzen uit lib/pricing.ts, bv. "€ 350" of "vanaf € 750", zodat de antwoorden altijd de prijslijst volgen. */
import { AUTOMATIONS, extra, fmt, WEBSITES, type ExtraId } from "@/lib/pricing";

const prijs = (p: { price: number; from?: boolean }) =>
  `${p.from ? "vanaf " : ""}€ ${fmt(p.price)}`;
const extraPrijs = (id: ExtraId) => prijs(extra(id));
const essential = WEBSITES[0];
const automatisatie = AUTOMATIONS[0];

export const GROEPEN = [
  { id: "klein-brabant", naam: "Klein-Brabant" },
  { id: "rupelstreek", naam: "Rupelstreek" },
  { id: "steden", naam: "Steden in de buurt" },
  { id: "ruimer", naam: "Verder in Vlaanderen en Brussel" },
] as const;
export type GroepId = (typeof GROEPEN)[number]["id"];

export const GEMEENTEN: readonly Gemeente[] = [
  {
    slug: "puurs-sint-amands",
    naam: "Puurs-Sint-Amands",
    provincie: "Antwerpen",
    groep: "klein-brabant",
    delen: ["Puurs", "Breendonk", "Liezele", "Lippelo", "Oppuurs", "Ruisbroek", "Sint-Amands"],
    delenLabel: "Deelgemeenten",
    km: 0,
    intro:
      "Puurs-Sint-Amands is onze thuisbasis. De gemeente ontstond in 2019 uit de fusie van Puurs en Sint-Amands en telt zeven dorpen, van Breendonk tot Sint-Amands aan de Schelde.",
    aanpak:
      "Hier kennen we de markt van dichtbij: ambachtslui, handelaars en dienstverleners die vooral klanten uit de eigen en de omliggende dorpen bedienen. Wie in Liezele of Oppuurs zoekt, typt vaak de naam van zijn dorp en niet die van de fusiegemeente. Daarom zorgen we dat je website en je Google-profiel alle dorpen vermelden waar je werkt, zodat je ook op die zoekopdrachten verschijnt.",
    zoekopdrachten: ["bloemist puurs", "schrijnwerker sint-amands", "kapper breendonk"],
    cases: ["bloem-en-belofte", "taxi-bornem", "vteck"],
    buren: ["bornem", "willebroek", "boom", "niel"],
    vraag: {
      q: "Kunnen we elkaar ook in het echt ontmoeten?",
      a: "Je spreekt altijd met de persoon die je project zelf bouwt. De kennismaking doen we telefonisch of online; daarna spreken we samen af hoe we verder overleggen.",
    },
  },
  {
    slug: "bornem",
    naam: "Bornem",
    provincie: "Antwerpen",
    groep: "klein-brabant",
    delen: ["Hingene", "Mariekerke", "Weert"],
    delenLabel: "Deelgemeenten",
    km: 4,
    intro:
      "Bornem ligt in het hart van Klein-Brabant, tussen de Schelde en de Oude Schelde. Hingene, Mariekerke en Weert horen bij de gemeente, elk met hun eigen karakter.",
    aanpak:
      "Twee van onze cases zijn Bornemse bedrijven. Voor Taxi Bornem bouwden we een site waar klanten online een rit aanvragen, voor Vteck een website met een visualiser waarmee je je veranda op een foto van je eigen woning ziet. Wat we daar leerden: in een gemeente als Bornem win je klanten met een site die snel laadt op de gsm, meteen toont wat je doet en in één tik een aanvraag of telefoontje mogelijk maakt.",
    zoekopdrachten: ["taxi bornem", "veranda bornem", "loodgieter hingene"],
    cases: ["taxi-bornem", "vteck", "bloem-en-belofte"],
    buren: ["puurs-sint-amands", "willebroek", "dendermonde", "sint-niklaas"],
    vraag: {
      q: "Hebben jullie al voor bedrijven in Bornem gewerkt?",
      a: "Ja. Taxi Bornem en Vteck zijn allebei uit Bornem. Je vindt hun cases hieronder op deze pagina, met wat we bouwden en waarom.",
    },
  },
  {
    slug: "willebroek",
    naam: "Willebroek",
    provincie: "Antwerpen",
    groep: "klein-brabant",
    delen: ["Blaasveld", "Heindonk", "Tisselt"],
    delenLabel: "Deelgemeenten",
    km: 5,
    intro:
      "Willebroek ligt aan het zeekanaal Brussel-Schelde, met Blaasveld, Heindonk en Tisselt als deelgemeenten. De ligging tussen Antwerpen, Mechelen en Brussel maakt het een logische plek voor bedrijven die in de hele regio werken.",
    aanpak:
      "Veel bedrijven in Willebroek werken niet alleen voor de eigen gemeente, maar ook voor klanten in Mechelen, Boom of Puurs-Sint-Amands. Dan volstaat één homepage niet: je hebt een site nodig die per dienst duidelijk zegt in welke gemeenten je werkt, en een Google-profiel met het juiste werkgebied. Zo verschijn je ook bij klanten die een paar kilometer verder zoeken.",
    zoekopdrachten: ["elektricien willebroek", "boekhouder blaasveld", "dakwerken tisselt"],
    cases: ["taxi-bornem", "vteck", "bloem-en-belofte"],
    buren: ["puurs-sint-amands", "boom", "mechelen", "bornem"],
    vraag: {
      q: "Ik werk in heel de regio. Kan ik dan ook in de omliggende gemeenten gevonden worden?",
      a: `Ja. Daarvoor maken we een eigen pagina per gemeente met een unieke tekst, en zorgen we dat je Google-profiel het juiste werkgebied toont. Dat doen we met SEO setup (${extraPrijs("seo-setup")}) of, voor meer gemeenten, uitgebreide SEO (${extraPrijs("seo-plus")}).`,
    },
  },
  {
    slug: "boom",
    naam: "Boom",
    provincie: "Antwerpen",
    groep: "rupelstreek",
    delen: [],
    delenLabel: "Deelgemeenten",
    km: 6,
    intro:
      "Boom ligt aan de Rupel en is bekend van de steenbakkerijen van weleer en van recreatiedomein De Schorre. Het is het centrum van de Rupelstreek, met winkels, horeca en heel wat dienstverleners.",
    aanpak:
      "Wie in Boom een zaak heeft, krijgt naast inwoners ook bezoekers van buiten de gemeente. Die kennen je niet en beslissen op basis van wat ze in Google zien: foto’s, openingsuren, reviews en een website die op de gsm meteen werkt. Een volledig en actief Google-profiel is hier vaak de snelste winst.",
    zoekopdrachten: ["restaurant boom", "kapper boom", "fietsenmaker rupelstreek"],
    cases: ["taxi-bornem", "bloem-en-belofte", "vteck"],
    buren: ["niel", "rumst", "willebroek", "hemiksem"],
    vraag: {
      q: "Helpen jullie ook met reviews en het Google-profiel?",
      a: `Ja. Je Google-profiel richten we volledig in met SEO setup (${extraPrijs("seo-setup")}). Voor reviews kan een automatisatie helpen: na elke klus krijgt je klant vanzelf een vraag om een review, met een directe link. Dat is één workflow, zoals in ${automatisatie.name} (${prijs(automatisatie)}).`,
    },
  },
  {
    slug: "rumst",
    naam: "Rumst",
    provincie: "Antwerpen",
    groep: "rupelstreek",
    delen: ["Reet", "Terhagen"],
    delenLabel: "Deelgemeenten",
    km: 9,
    intro:
      "Rumst ligt waar de Nete en de Dijle samenvloeien tot de Rupel. De gemeente bestaat uit drie dorpen: Rumst, Reet en Terhagen.",
    aanpak:
      "Een gemeente van drie dorpen betekent drie namen waarop klanten zoeken. Wie in Reet woont, typt eerder 'schilder reet' dan 'schilder rumst'. Een goede lokale aanpak zorgt dat je op alle drie verschijnt, zonder drie bijna gelijke pagina’s te maken die Google als opvulling ziet.",
    zoekopdrachten: ["schilder reet", "tuinaannemer rumst", "kinesist terhagen"],
    cases: ["taxi-bornem", "vteck", "bloem-en-belofte"],
    buren: ["boom", "mechelen", "niel", "lier"],
    vraag: {
      q: "Moet ik voor elk dorp een aparte pagina hebben?",
      a: "Niet altijd. Vaak werkt één sterke pagina die duidelijk de dorpen vermeldt waar je werkt beter dan drie dunne kopieën. We kijken samen wat bij jouw zaak past.",
    },
  },
  {
    slug: "niel",
    naam: "Niel",
    provincie: "Antwerpen",
    groep: "rupelstreek",
    delen: [],
    delenLabel: "Deelgemeenten",
    km: 5,
    intro:
      "Niel ligt aan de Rupel, tussen Boom en Schelle, en draagt net als de rest van de Rupelstreek een lange steenbakkerijgeschiedenis.",
    aanpak:
      "Wie in Niel iets zoekt, krijgt in Google ook resultaten uit Boom en Antwerpen. Een kleine zaak wint daar met een volledig Google-profiel, echte reviews en een website die duidelijk zegt dat je in Niel en omgeving werkt. Dat is geen groot budget, wel een paar dingen die goed moeten staan.",
    zoekopdrachten: ["bakker niel", "loodgieter niel", "fysiotherapeut rupelstreek"],
    cases: ["taxi-bornem", "bloem-en-belofte", "vteck"],
    buren: ["boom", "hemiksem", "puurs-sint-amands", "rumst"],
    vraag: {
      q: "Is een website wel nodig voor een kleine zaak in Niel?",
      a: `Een goed Google-profiel brengt al veel, maar een eigen website maakt het af: daar zien klanten wat je doet en wat het kost, en daar vragen ze een offerte aan. ${essential.name} (${prijs(essential)}) is gemaakt voor kleine zaken die vooral dat nodig hebben.`,
    },
  },
  {
    slug: "hemiksem",
    naam: "Hemiksem",
    provincie: "Antwerpen",
    groep: "rupelstreek",
    delen: [],
    delenLabel: "Deelgemeenten",
    km: 9,
    intro:
      "Hemiksem ligt aan de Schelde, net ten zuiden van Antwerpen, en is bekend van de Sint-Bernardusabdij.",
    aanpak:
      "Zo dicht bij Antwerpen concurreer je online met heel wat zaken uit de stad. Het voordeel van een lokale zaak is nabijheid: Google toont in Maps vooral zaken dicht bij wie zoekt. Met een goed profiel en een site die Hemiksem, Schelle en Aartselaar als werkgebied vermeldt, pak je de klanten in je eigen buurt.",
    zoekopdrachten: ["kapper hemiksem", "aannemer hemiksem", "dierenarts schelle"],
    cases: ["taxi-bornem", "vteck", "bloem-en-belofte"],
    buren: ["niel", "antwerpen", "boom", "rumst"],
    vraag: {
      q: "Kan ik tegen grote zaken uit Antwerpen op?",
      a: "Voor wie in je buurt zoekt wel. Google weegt afstand mee, dus een lokale zaak met een goed profiel en goede reviews staat vaak boven een grotere zaak verderop. Garanties op een plaats geven we niet.",
    },
  },
  {
    slug: "mechelen",
    naam: "Mechelen",
    provincie: "Antwerpen",
    groep: "steden",
    delen: ["Heffen", "Hombeek", "Leest", "Muizen", "Walem"],
    delenLabel: "Deelgemeenten",
    km: 14,
    intro:
      "Mechelen ligt aan de Dijle, halfweg tussen Antwerpen en Brussel, en heeft met de Sint-Romboutstoren een van de bekendste torens van Vlaanderen. Heffen, Hombeek, Leest, Muizen en Walem horen bij de stad.",
    aanpak:
      "Mechelen heeft een druk handelscentrum en veel dienstverleners. In Google betekent dat meer concurrentie: wie 'kapper mechelen' zoekt, ziet in Maps eerst drie zaken en pas daaronder de rest. Daarom werken we met wat echt het verschil maakt: een snelle site met duidelijke diensten en prijzen, een volledig profiel en reviews die blijven binnenkomen.",
    zoekopdrachten: ["kapper mechelen", "boekhouder mechelen", "elektricien muizen"],
    cases: ["vteck", "taxi-bornem", "bloem-en-belofte"],
    buren: ["willebroek", "rumst", "lier", "antwerpen"],
    vraag: {
      q: "Hoe kom ik in Mechelen in de top drie van Google Maps?",
      a: "Niemand kan dat beloven, want niemand bepaalt de volgorde in Google. Wat wel werkt: een volledig profiel, de juiste categorie, regelmatig nieuwe reviews en een website die bevestigt wat je profiel zegt.",
    },
  },
  {
    slug: "antwerpen",
    naam: "Antwerpen",
    provincie: "Antwerpen",
    groep: "steden",
    delen: [
      "Berchem",
      "Berendrecht-Zandvliet-Lillo",
      "Borgerhout",
      "Deurne",
      "Ekeren",
      "Hoboken",
      "Merksem",
      "Wilrijk",
    ],
    delenLabel: "Districten",
    km: 18,
    intro:
      "Antwerpen is de grootste stad van Vlaanderen, met naast het district Antwerpen nog acht districten, van Berendrecht-Zandvliet-Lillo tot Hoboken.",
    aanpak:
      "In Antwerpen concurreer je online met honderden zaken. Google toont in Maps vooral zaken dicht bij wie zoekt, dus een kapper in Deurne wint niet op 'kapper antwerpen' voor de hele stad, maar wel bij wie in Deurne of Borgerhout zoekt. We richten je site en je profiel daarom op je eigen district en de buurt eromheen, waar je echt kunt winnen.",
    zoekopdrachten: ["kapper deurne", "webshop antwerpen", "kinesist berchem"],
    cases: ["vteck", "bloem-en-belofte", "taxi-bornem"],
    buren: ["hemiksem", "mechelen", "lier", "sint-niklaas"],
    vraag: {
      q: "Is lokale SEO zinvol in een grote stad als Antwerpen?",
      a: "Ja, juist daar. In een stad zoeken mensen nog vaker 'in de buurt'. Door je te richten op je district en de straten rond je zaak, verschijn je bij de klanten die het dichtst bij jou zitten.",
    },
  },
  {
    slug: "sint-niklaas",
    naam: "Sint-Niklaas",
    provincie: "Oost-Vlaanderen",
    groep: "steden",
    delen: ["Belsele", "Nieuwkerken-Waas", "Sinaai"],
    delenLabel: "Deelgemeenten",
    km: 14,
    intro:
      "Sint-Niklaas is de hoofdstad van het Waasland en heeft de grootste markt van België. Belsele, Nieuwkerken-Waas en Sinaai horen bij de stad.",
    aanpak:
      "Als winkelstad trekt Sint-Niklaas klanten uit heel het Waasland, van Temse tot Stekene. Wie alleen op 'Sint-Niklaas' mikt, laat die klanten liggen. We zorgen dat je website en profiel tonen voor welke gemeenten je werkt of levert, zodat je ook buiten de stad zelf gevonden wordt.",
    zoekopdrachten: ["juwelier sint-niklaas", "dakwerker belsele", "fotograaf waasland"],
    cases: ["taxi-bornem", "vteck", "bloem-en-belofte"],
    buren: ["bornem", "dendermonde", "antwerpen", "puurs-sint-amands"],
    vraag: {
      q: "Ik lever of werk in heel het Waasland. Hoe pak je dat aan?",
      a: `Met een eigen pagina per gemeente, met een unieke tekst, en een Google-profiel met de gemeenten waar je echt komt. Zo verschijn je ook in Temse, Beveren of Stekene. Dat doen we met uitgebreide SEO, ${extraPrijs("seo-plus")}.`,
    },
  },
  {
    slug: "dendermonde",
    naam: "Dendermonde",
    provincie: "Oost-Vlaanderen",
    groep: "steden",
    delen: [
      "Appels",
      "Baasrode",
      "Grembergen",
      "Mespelare",
      "Oudegem",
      "Schoonaarde",
      "Sint-Gillis-bij-Dendermonde",
    ],
    delenLabel: "Deelgemeenten",
    km: 14,
    intro:
      "Dendermonde ligt waar de Dender in de Schelde uitmondt en is wereldberoemd om de Ros Beiaardommegang. De stad telt zeven deelgemeenten, aan beide kanten van de Schelde.",
    aanpak:
      "Met zoveel deelgemeenten zoeken klanten vaak op hun eigen dorp: Baasrode, Grembergen of Sint-Gillis. Een site die alleen 'Dendermonde' noemt, mist die zoekopdrachten. We bouwen je pagina’s zo dat ze duidelijk zeggen waar je werkt, en we houden je profiel actief zodat je in Maps zichtbaar blijft.",
    zoekopdrachten: ["schrijnwerker dendermonde", "kapper grembergen", "loodgieter baasrode"],
    cases: ["taxi-bornem", "vteck", "bloem-en-belofte"],
    buren: ["bornem", "sint-niklaas", "aalst", "puurs-sint-amands"],
    vraag: {
      q: "Mijn klanten komen uit Dendermonde en de deelgemeenten. Moet mijn site dat vermelden?",
      a: "Ja, waar het klopt. Noem op je site en in je Google-profiel de dorpen waar je echt werkt. Dat helpt Google én je bezoeker, die meteen ziet dat je ook bij hem langskomt.",
    },
  },
  {
    slug: "lier",
    naam: "Lier",
    provincie: "Antwerpen",
    groep: "ruimer",
    delen: ["Koningshooikt"],
    delenLabel: "Deelgemeenten",
    km: 21,
    intro:
      "Lier ligt aan de Nete, tussen Antwerpen en Mechelen, en is bekend van de Zimmertoren en het begijnhof. Koningshooikt hoort bij de stad.",
    aanpak:
      "Lier is een stad van handelaars en vrije beroepen, waar klanten vaak onderweg op hun gsm zoeken. Een site die op de gsm in één tik belt, de route toont of een afspraak boekt, maakt daar het verschil. Die mobiele ervaring is het startpunt van elke site die we bouwen.",
    zoekopdrachten: ["tandarts lier", "kapper koningshooikt", "interieur lier"],
    cases: ["vteck", "bloem-en-belofte", "taxi-bornem"],
    buren: ["mechelen", "antwerpen", "rumst"],
    vraag: {
      q: "Kan ik klanten online een afspraak laten maken?",
      a: `Ja. We koppelen je site aan een online agenda, als extra API-integratie (${extraPrijs("koppeling")}). Zo boekt een klant meteen, ook buiten je openingsuren.`,
    },
  },
  {
    slug: "aalst",
    naam: "Aalst",
    provincie: "Oost-Vlaanderen",
    groep: "ruimer",
    delen: [
      "Baardegem",
      "Erembodegem",
      "Gijzegem",
      "Herdersem",
      "Hofstade",
      "Meldert",
      "Moorsel",
      "Nieuwerkerken",
    ],
    delenLabel: "Deelgemeenten",
    km: 23,
    intro:
      "Aalst ligt aan de Dender, tussen Gent en Brussel, en is de grootste stad van de Denderstreek, met acht deelgemeenten van Baardegem tot Nieuwerkerken.",
    aanpak:
      "Door de ligging aan de E40 werken veel bedrijven uit Aalst voor klanten tussen Gent en Brussel. Wie overal tegelijk gevonden wil worden, wordt nergens echt gevonden. We kiezen samen de gemeenten waar je de meeste klanten haalt en bouwen je site en profiel daarrond.",
    zoekopdrachten: ["aannemer aalst", "kapper erembodegem", "boekhouder moorsel"],
    cases: ["vteck", "taxi-bornem", "futsalytix"],
    buren: ["dendermonde", "gent", "brussel"],
    vraag: {
      q: "Werken jullie ook voor bedrijven in de Denderstreek?",
      a: "Ja. De kennismaking en de opvolging doen we telefonisch of online, zoals voor al onze klanten buiten Klein-Brabant. Je hebt één vast aanspreekpunt van begin tot oplevering.",
    },
  },
  {
    slug: "gent",
    naam: "Gent",
    provincie: "Oost-Vlaanderen",
    groep: "ruimer",
    delen: [
      "Afsnee",
      "Desteldonk",
      "Drongen",
      "Gentbrugge",
      "Ledeberg",
      "Mariakerke",
      "Mendonk",
      "Oostakker",
      "Sint-Amandsberg",
      "Sint-Denijs-Westrem",
      "Sint-Kruis-Winkel",
      "Wondelgem",
      "Zwijnaarde",
    ],
    delenLabel: "Deelgemeenten",
    km: 40,
    intro:
      "Gent is een van de grootste studentensteden van Vlaanderen en heeft een van de drukste binnensteden van het land. Rond de stad liggen dertien deelgemeenten, van Drongen tot Oostakker.",
    aanpak:
      "In Gent kiezen klanten tussen tientallen zaken binnen fietsafstand, en ze vergelijken op hun gsm. Een snelle site met duidelijke prijzen, echte foto’s en een makkelijke manier om te boeken of te bestellen maakt dan het verschil. Wie zijn zaak niet in de binnenstad heeft, richt zich best op zijn eigen wijk of deelgemeente.",
    zoekopdrachten: ["kapper gentbrugge", "koffiebar gent", "fietsherstelling sint-amandsberg"],
    cases: ["vteck", "futsalytix", "taxi-bornem"],
    buren: ["aalst", "dendermonde", "sint-niklaas"],
    vraag: {
      q: "Gent ligt een eind van Puurs. Is dat een probleem?",
      a: "Nee. We werken met heel wat bedrijven via online gesprekken. Je hebt één vast aanspreekpunt, een vaste prijs en een duidelijke planning, waar je bedrijf ook staat.",
    },
  },
  {
    slug: "brussel",
    naam: "Brussel",
    provincie: "Brussels Hoofdstedelijk Gewest",
    groep: "ruimer",
    delen: [
      "Anderlecht",
      "Elsene",
      "Etterbeek",
      "Evere",
      "Ganshoren",
      "Jette",
      "Koekelberg",
      "Oudergem",
      "Schaarbeek",
      "Sint-Agatha-Berchem",
      "Sint-Gillis",
      "Sint-Jans-Molenbeek",
      "Sint-Joost-ten-Node",
      "Sint-Lambrechts-Woluwe",
      "Sint-Pieters-Woluwe",
      "Ukkel",
      "Vorst",
      "Watermaal-Bosvoorde",
    ],
    delenLabel: "Gemeenten",
    km: 26,
    intro:
      "Het Brussels Hoofdstedelijk Gewest telt negentien gemeenten, met Brussel-Stad in het midden, en is officieel tweetalig.",
    aanpak:
      "Een Brusselse klant zoekt in het Frans, het Nederlands en vaak ook in het Engels. Een site in één taal laat dus klanten liggen. We bouwen meertalige websites, zoals die van Futsalytix in het Nederlands, Frans en Engels, en zorgen dat elke taal apart gevonden wordt in Google.",
    zoekopdrachten: ["webdesign bruxelles", "boekhouder schaarbeek", "coiffeur ixelles"],
    cases: ["futsalytix", "taxi-bornem", "vteck"],
    buren: ["aalst", "mechelen", "willebroek"],
    vraag: {
      q: "Kunnen jullie mijn website ook in het Frans en Engels maken?",
      a: "Dat kan. Elke taal krijgt eigen pagina’s, zodat Google ze apart kan tonen aan wie in die taal zoekt. Een meertalige site staat niet in onze vaste pakketten: wat het kost, bekijken we samen in de kennismaking.",
    },
  },
];

export const gemeente = (slug: string) => GEMEENTEN.find((g) => g.slug === slug);
