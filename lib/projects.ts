export type Project = {
  slug: string;
  name: string;
  /**
   * "compact": case met alleen wat in het opgeleverde ontwerp zichtbaar is (geen resultaten of cijfers).
   * De casepagina toont dan "Het project" en "In beeld" in plaats van vraag, aanpak en resultaat.
   */
  kind?: "compact";
  /** Korte plaatsnaam op de projectkaart; zonder plaats toont de kaart de sector. */
  place?: string;
  region?: string;
  sector: string;
  title: string;
  /** Titel bovenaan de casepagina: eerste regel, accentwoord en de rest. */
  headline: { lead: string; accent: string; rest: string };
  summary: string;
  intro: string;
  tags: string[];
  categories: string[];
  note: string;
  /** Hoofdknop bovenaan de casepagina: de live site (nieuw tabblad) of een pagina van W3BVISION. */
  link: { href: string; label: string; external?: boolean };
  /** Vijfde gegeven naast klant, sector, regio en diensten. */
  highlight: { label: string; value: string };
  question: string;
  /** Woorden uit `question` die het accent (onderlijning) krijgen. */
  questionAccent: string;
  situation: string;
  approach: string;
  steps: { label: string; title: string; description: string; points: string[] }[];
  /** `note`: kleine regel onder het label, bv. wanneer een meting nog volgt. Zonder metingen: geen resultaatsectie. */
  metrics?: { value: string; label: string; note?: string }[];
  /** Slotzin van W3BVISION onder het resultaat. */
  conclusion?: string;
  /**
   * Gerichte case over één onderdeel van het project (bv. een AI-functie), op /projecten/{slug}/{feature.slug}.
   * Onder de filter `feature.category` linkt de projectkaart naar deze case in plaats van naar de volledige.
   */
  feature?: ProjectFeature;
};

/** Gerichte case: dezelfde opbouw als een compacte case, met eigen tekst, stappen en beelden. */
export type ProjectFeature = Pick<
  Project,
  | "title"
  | "headline"
  | "summary"
  | "intro"
  | "tags"
  | "highlight"
  | "question"
  | "questionAccent"
  | "situation"
  | "approach"
  | "steps"
> & {
  slug: string;
  /** Naam van het onderdeel, bv. "3D-visualiser". */
  name: string;
  /** Filter op /projecten waaronder de kaart naar deze case linkt. */
  category: string;
  /** Titel boven de stappen. */
  stepsHeading: { lead: string; accent: string; rest: string };
};

export type ProjectSummary = Pick<
  Project,
  "slug" | "name" | "place" | "sector" | "title" | "summary" | "tags" | "categories" | "note"
> & { feature?: { category: string; href: string } };

/** Pad naar de case: de gerichte case van een onderdeel, of de volledige case. */
export const caseHref = (slug: string, feature?: { slug: string }) =>
  feature ? `/projecten/${slug}/${feature.slug}` : `/projecten/${slug}`;

/** Copy and service attribution from the published case designs in Figma. */
export const projects: readonly Project[] = [
  {
    slug: "taxi-bornem",
    name: "Taxi Bornem",
    place: "Bornem",
    region: "Bornem en omgeving",
    sector: "Personenvervoer",
    title: "Van telefoontjes naar online ritaanvragen.",
    headline: { lead: "Van telefoontjes naar", accent: "online", rest: " ritaanvragen." },
    summary:
      "Een snelle site op maat waar klanten in een paar tikken een rit aanvragen, dag en nacht, met lokale SEO die hen vindbaar maakt in de regio.",
    intro:
      "Een snelle site op maat voor een taxidienst uit Bornem, waar klanten dag en nacht zelf een rit aanvragen.",
    tags: ["Webdesign", "Lokale SEO", "Boekingsmodule"],
    categories: ["webdesign", "lokale-seo"],
    note: "Personenvervoer · 4,9 / 5 op Google",
    link: { href: "https://taxibornem.be", label: "Bezoek de live site", external: true },
    highlight: { label: "Status", value: "Live" },
    question: "Een betrouwbare taxidienst die online meer ritten wilde binnenhalen.",
    questionAccent: "meer ritten",
    situation:
      "Taxi Bornem rijdt dag en nacht in Bornem en omgeving. Nieuwe klanten vonden hun weg vooral via de telefoon en mond-tot-mondreclame, terwijl steeds meer mensen online een taxi zoeken.",
    approach:
      "We vertrokken vanuit de klant van de klant: wie zoekt een taxi, wanneer en op welk toestel? Daarop bouwden we een snelle, mobiele site met een boekingsformulier, WhatsApp op elke pagina en een sterke lokale aanwezigheid in Google.",
    steps: [
      {
        label: "01 · BOEKEN",
        title: "Een rit boeken in drie tikken.",
        description:
          "Ophaaladres, bestemming en uur: in drie stappen is een rit aangevraagd, zonder te bellen. De klant krijgt meteen een bevestiging.",
        points: ["Werkt op elk toestel", "Bevestiging voor de klant", "Ook 's nachts"],
      },
      {
        label: "02 · OPVOLGING",
        title: "Elke aanvraag netjes in de mailbox.",
        description:
          "Aanvragen komen opgemaakt binnen bij Taxi Bornem, met alle gegevens op een rij. Niemand moet nog iets overtypen.",
        points: [
          "Een overzichtelijke mail per rit",
          "Ontvangstbevestiging voor de klant",
          "WhatsApp voor snelle vragen",
        ],
      },
      {
        label: "03 · VINDBAARHEID",
        title: "Gevonden door wie in de regio zoekt.",
        description:
          "Een volledig Google-profiel, reviews in de kijker en een site die Google begrijpt. Zo vindt wie een taxi zoekt meteen de juiste info.",
        points: [
          "Google Bedrijfsprofiel op punt",
          "4,9 sterren uit 50+ reviews",
          "Snelle, mobiele site",
        ],
      },
    ],
    metrics: [
      { value: "4,9 / 5", label: "Google-score · 50+ reviews" },
      { value: "24/7", label: "online een rit aanvragen" },
      { value: "—", label: "aanvragen per maand", note: "Metingen volgen" },
    ],
    conclusion: "Een snelle, heldere website met een duidelijke weg naar een ritaanvraag.",
  },

  {
    slug: "vteck",
    name: "Vteck",
    kind: "compact",
    place: "Bornem",
    region: "Bornem en omgeving",
    sector: "Veranda's & carports",
    title: "Aluminium veranda's, online net zo strak als in het echt.",
    headline: { lead: "Buitenleven,", accent: "strak", rest: " in beeld." },
    summary:
      "Een nieuwe website voor Vteck uit Bornem: veranda's, terrasoverkappingen en carports op maat, met een 3D-visualiser en een duidelijke weg naar een gratis offerte.",
    intro:
      "Een nieuwe website voor Vteck, dat in Bornem aluminium veranda's, terrasoverkappingen en carports ontwerpt, produceert en plaatst. Met een visualiser waarmee je je veranda op een foto van je eigen woning ziet.",
    tags: ["Webdesign", "3D-visualiser", "Offerteaanvraag"],
    categories: ["webdesign", "ai-automatisaties"],
    note: "Veranda's & carports · Bornem",
    link: { href: "/contact?dienst=Webdesign", label: "Bespreek jouw project" },
    highlight: { label: "Status", value: "Live" },
    question: "Een vakman in aluminium die zijn maatwerk ook online wilde tonen.",
    questionAccent: "maatwerk",
    situation:
      "Vteck ontwerpt, produceert en plaatst veranda's, terrasoverkappingen en carports volledig op maat, vanuit een eigen atelier in Bornem. Klanten willen vooral zien hoe het eruit zal zien bij hen thuis, en snel een prijs.",
    approach:
      "We ontwierpen een strakke, donkere website met grote beelden van echte realisaties. Elke dienst krijgt een eigen pagina, en met de visualiser zie je in vier stappen hoe een veranda bij je eigen woning past. De knop voor een gratis offerte staat altijd in beeld.",
    steps: [
      {
        label: "01 · DESKTOP",
        title: "Het vakmanschap meteen in beeld.",
        description:
          "De homepage opent met een echte veranda, de belofte van maatwerk uit eigen productie en twee duidelijke knoppen: een gratis offerte of de visualiser.",
        points: [
          "Gratis offerte en visualiser in de hero",
          "Eigen pagina voor veranda's, overkappingen en carports",
          "Recente projecten uit de regio",
        ],
      },
      {
        label: "02 · MOBIEL",
        title: "Een offerte aanvragen vanaf de gsm.",
        description:
          "Op de gsm blijft alles even helder: de belofte, de diensten en één grote knop om een gratis offerte aan te vragen.",
        points: [
          "Ontworpen voor de gsm",
          "Offerteknop altijd binnen bereik",
          "Visualiser in vier stappen",
        ],
      },
    ],
    feature: {
      slug: "visualiser",
      name: "3D-visualiser",
      category: "ai-automatisaties",
      title: "Je veranda zien voor je ze bestelt.",
      headline: { lead: "Je veranda,", accent: "op je eigen", rest: " foto." },
      summary:
        "Een 3D-visualiser op de website van Vteck: klanten zetten een veranda op een foto van hun eigen woning en vragen met één klik een offerte aan, met beeld en configuratie erbij.",
      intro:
        "Op de website van Vteck zet je in vier stappen een 3D-veranda op een foto van je eigen woning. De gevel wordt automatisch herkend, en je configuratie en beeld gaan vanzelf mee met je offerteaanvraag.",
      tags: ["3D-visualiser", "Gevelherkenning", "Automatische offerteaanvraag"],
      highlight: { label: "Status", value: "Live" },
      question: "Een veranda kiezen is makkelijker als je ze al bij je thuis ziet staan.",
      questionAccent: "bij je thuis",
      situation:
        "Vteck maakt veranda's, terrasoverkappingen en carports op maat. Klanten twijfelen vaak over model, kleur en afmetingen, en een offerte vraagt veel heen en weer: foto's, maten en wensen.",
      approach:
        "We ontwierpen een visualiser in vier stappen: foto, stijl, plaatsen en resultaat. De gevel wordt automatisch herkend en de schaduw komt vanzelf goed. Wie tevreden is, vraagt met één klik een offerte aan, en de configuratie en het beeld gaan automatisch mee.",
      stepsHeading: { lead: "Van foto tot ", accent: "offerte", rest: ", in vier stappen." },
      steps: [
        {
          label: "01 · FOTO",
          title: "Een foto van je eigen woning.",
          description:
            "Je sleept een foto van je gevel of terras in de visualiser, of je maakt er meteen een. Geen foto bij de hand? Dan probeer je het met een voorbeeldwoning.",
          points: [
            "Uploaden of meteen een foto maken",
            "Tips voor de beste foto",
            "Foto alleen gebruikt voor je visualisatie",
          ],
        },
        {
          label: "02 · PLAATSEN",
          title: "De veranda staat meteen tegen je gevel.",
          description:
            "De visualiser herkent de gevel en het terras en zet de veranda er automatisch tegen, met de juiste schaduw. Daarna verschuif, draai en schaal je ze zelf.",
          points: [
            "Gevel automatisch herkend",
            "Schaduw automatisch berekend",
            "Model, kleur, dak en zijwanden kiezen",
          ],
        },
        {
          label: "03 · RESULTAAT",
          title: "Voor en na, naast elkaar.",
          description:
            "Met een schuifbalk vergelijk je je woning voor en na. Je ziet je volledige configuratie en kan het beeld downloaden of delen.",
          points: [
            "Voor en na met een schuifbalk",
            "Configuratie op een rij",
            "Downloaden en delen",
          ],
        },
        {
          label: "04 · OFFERTE",
          title: "Een offerte aanvragen met één klik.",
          description:
            "Wie tevreden is, vraagt meteen een offerte aan. De configuratie en de afbeelding worden automatisch meegestuurd, zodat Vteck een volledige aanvraag krijgt.",
          points: [
            "Configuratie en beeld automatisch mee",
            "Geen foto's of maten meer doorsturen",
            "Antwoord binnen 48 uur",
          ],
        },
      ],
    },
  },
  {
    slug: "primelabs",
    name: "Primelabs",
    place: "België",
    region: "Heel België",
    sector: "Inspecties & bouw",
    title: "Drone-inspecties, helder in beeld.",
    headline: { lead: "Drone-inspecties,", accent: "helder", rest: " in beeld." },
    summary:
      "Een strakke site voor een specialist in drone-inspecties van daken, gevels en werven, met een duidelijke weg naar een inspectieaanvraag.",
    intro:
      "Een strakke site voor een specialist in drone-inspecties, met een duidelijke weg naar een inspectieaanvraag.",
    tags: ["Webdesign", "Ontwikkeling", "Aanvraagformulier"],
    categories: ["webdesign"],
    note: "Inspecties & bouw · Heel België",
    link: { href: "https://primelabs-aap.pages.dev", label: "Bezoek de site", external: true },
    highlight: { label: "Platform", value: "Desktop en mobiel" },
    question: "Een inspectiebedrijf dat zijn vakmanschap ook online wilde tonen.",
    questionAccent: "vakmanschap",
    situation:
      "Primelabs voert visuele drone-inspecties uit van daken, gevels, werven en infrastructuur in heel België. Het werk is technisch en precies, en dat moest online meteen duidelijk worden voor bedrijven en particulieren.",
    approach:
      "We maakten het complexe eenvoudig: een heldere belofte, sterke beelden van echte inspecties, uitleg over wat je krijgt en een duidelijke knop om een inspectie aan te vragen, op elk toestel.",
    steps: [
      {
        label: "01 · EERSTE INDRUK",
        title: "Een belofte die meteen vertrouwen geeft.",
        description:
          "Wie op de site landt, ziet in één oogopslag wat Primelabs doet: een duidelijke titel, een sterk beeld van een echte inspectie en twee heldere knoppen.",
        points: [
          "Heldere belofte bovenaan",
          "Beelden van echte inspecties",
          "Meteen een inspectie aanvragen",
        ],
      },
      {
        label: "02 · WAT JE KRIJGT",
        title: "Het resultaat van een inspectie, meteen zichtbaar.",
        description:
          "Aandachtspunten, beelden en een rapport: de site toont meteen wat een inspectie oplevert en hoe ze verloopt, in vijf stappen.",
        points: ["Aandachtspunten in kaart", "Rapport als pdf", "Werkwijze in vijf stappen"],
      },
      {
        label: "03 · MOBIEL",
        title: "Een inspectie aanvragen vanaf de gsm.",
        description:
          "Ook op de werf of onderweg vraag je in een paar tikken een inspectie aan. Alles is ontworpen om op een klein scherm vlot te werken.",
        points: [
          "Mobiel eerst ontworpen",
          "Aanvragen in een paar stappen",
          "Dezelfde sterke beelden",
        ],
      },
    ],
    metrics: [
      { value: "5", label: "stappen van aanvraag tot rapport" },
      { value: "PDF", label: "rapport na elke inspectie" },
      { value: "—", label: "inspectieaanvragen per maand", note: "Metingen volgen" },
    ],
    conclusion: "Een snelle, heldere website met een duidelijke weg naar een inspectieaanvraag.",
  },

  {
    slug: "bloem-en-belofte",
    name: "Bloem & Belofte",
    kind: "compact",
    place: "Puurs",
    region: "Puurs · heel Vlaanderen",
    sector: "Decoratie & events",
    title: "Decor voor de mooiste momenten, ook online.",
    headline: { lead: "Decor voor de", accent: "mooiste", rest: " momenten." },
    summary:
      "Een website voor Bloem & Belofte, een decoratie-atelier uit Puurs voor verlovingen, henna-avonden en bruiloften, met een Decor Studio waar je je eigen decor samenstelt.",
    intro:
      "Een website voor Bloem & Belofte, een decoratie-atelier uit Puurs. Van verloving en kına-avond tot bruiloft: je ziet meteen wat ze doen, en in de Decor Studio stel je zelf een decor samen.",
    tags: ["Webdesign", "Decor Studio met AI", "Tweetalig"],
    categories: ["webdesign", "ai-automatisaties"],
    note: "Decoratie & events · Puurs",
    link: { href: "/contact?dienst=Webdesign", label: "Bespreek jouw project" },
    highlight: { label: "Talen", value: "NL · TR" },
    question: "Een decor waar je al van droomt voor de dag zelf.",
    questionAccent: "droomt",
    situation:
      "Bloem & Belofte richt vanuit Puurs verlovingen, henna-avonden, bruiloften en feesten in, in heel Vlaanderen. Ze werken in het Nederlands en het Turks en zorgen voor levering, opbouw en afbraak.",
    approach:
      "We ontwierpen een warme, verfijnde website in bordeaux en ivoor, met een sierlijke letter en grote beelden van bloemen en decors. In de Decor Studio kies je een ruimte, stel je stuk voor stuk een decor samen en zie je met AI hoe het eruit zal zien.",
    steps: [
      {
        label: "01 · DESKTOP",
        title: "Sfeer en aanbod meteen in beeld.",
        description:
          "De homepage opent met een rijk bloemendecor en de gelegenheden waarvoor je bij Bloem & Belofte terecht kan, met een duidelijke knop voor een offerte.",
        points: [
          "Offerte aanvragen vanuit de hero",
          "Verloving, kına-avond, bruiloft en tafeldecoratie",
          "Decor Studio met AI-weergave",
        ],
      },
      {
        label: "02 · MOBIEL",
        title: "Net zo verfijnd op de gsm.",
        description:
          "Op de gsm blijft dezelfde sfeer: de belofte, de gelegenheden en twee grote knoppen om een offerte te vragen of het werk te bekijken.",
        points: ["Ontworpen voor de gsm", "Nederlands en Turks", "Grote, duidelijke knoppen"],
      },
    ],
    feature: {
      slug: "decor-studio",
      name: "Decor Studio",
      category: "ai-automatisaties",
      title: "Je decor samenstellen en meteen zien hoe het wordt.",
      headline: { lead: "Je decor zien,", accent: "voor", rest: " de grote dag." },
      summary:
        "Een Decor Studio op de website van Bloem & Belofte: kies een ruimte, stel je decor samen uit de collectie en zie met AI hoe het eruit zal zien. Je ontwerp gaat automatisch mee met je offerteaanvraag.",
      intro:
        "In de Decor Studio van Bloem & Belofte kies je een ruimte, stel je stuk voor stuk een decor samen en zie je met AI hoe je verloving, kına-avond of bruiloft eruit zal zien. Je ontwerp en de lijst met decorstukken gaan automatisch mee met je offerteaanvraag.",
      tags: ["Decor Studio", "AI-visualisatie", "Automatische offerteaanvraag"],
      highlight: { label: "Status", value: "Live" },
      question: "Zien hoe je zaal eruitziet, nog voor er één bloem staat.",
      questionAccent: "nog voor",
      situation:
        "Bloem & Belofte richt verlovingen, henna-avonden en bruiloften in. Een decor is moeilijk voor te stellen, en een offerte begint vaak met veel vragen over kleuren, stukken en de ruimte.",
      approach:
        "We ontwierpen een Decor Studio in drie stappen: kies je ruimte, stel samen uit de collectie en bekijk het met AI. Het ontwerp en de lijst met decorstukken gaan daarna automatisch mee met de offerteaanvraag.",
      stepsHeading: { lead: "Van lege zaal tot ", accent: "offerte", rest: "." },
      steps: [
        {
          label: "01 · RUIMTE",
          title: "Begin in je eigen ruimte.",
          description:
            "Je kiest een lege feestzaal, je huis of een tuin, of je uploadt een foto van je eigen zaal.",
          points: [
            "Feestzaal, thuis of tuin",
            "Foto van je eigen zaal uploaden",
            "Drie stappen, altijd in beeld",
          ],
        },
        {
          label: "02 · STEL SAMEN",
          title: "Stuk voor stuk uit de collectie.",
          description:
            "Je kiest achterwanden, bloemen, meubels, tafels en licht uit de collectie van Bloem & Belofte. Elk stuk krijgt een plek in de ruimte, en ernaast zie je je decor met aantallen.",
          points: [
            "Collectie per categorie, met zoekfunctie",
            "Kleuren en sfeer kiezen",
            "Overzicht met aantallen per stuk",
          ],
        },
        {
          label: "03 · BEKIJKEN",
          title: "Zie met AI hoe je ruimte eruitziet.",
          description:
            "Met één knop maakt AI een beeld van je decor in de ruimte. Een schuifbalk toont voor en na, en je kan verder aanpassen, opnieuw laten maken, downloaden of delen.",
          points: ["AI-beeld van je decor", "Voor en na met een schuifbalk", "Downloaden en delen"],
        },
        {
          label: "04 · OFFERTE",
          title: "Je ontwerp gaat mee met je aanvraag.",
          description:
            "Verliefd op het decor? Met één knop vraag je een offerte aan. Je ontwerp en de lijst met decorstukken gaan automatisch mee, zodat Bloem & Belofte meteen weet wat je wil.",
          points: [
            "Ontwerp en stukkenlijst automatisch mee",
            "Gebruikte stukken op een rij",
            "Het echte decor op maat afgestemd",
          ],
        },
      ],
    },
  },
  {
    slug: "futsalytix",
    name: "Futsalytix",
    kind: "compact",
    place: "België",
    region: "België",
    sector: "Sporttechnologie",
    title: "Een nieuwe app voor zaalvoetbal, in één oogopslag uitgelegd.",
    headline: { lead: "Elke match,", accent: "helder", rest: " in beeld." },
    summary:
      "Een website voor Futsalytix, de app die je zaalvoetbalmatch filmt en er highlights, statistieken en een live scorebord van maakt.",
    intro:
      "Futsalytix filmt je zaalvoetbalmatch en maakt er highlights, statistieken en een live scorebord van. Wij ontwierpen de website die de app uitlegt, voor spelers én voor zaaluitbaters.",
    tags: ["Webdesign", "Meertalig", "App-landingspagina"],
    categories: ["webdesign"],
    note: "Sporttechnologie · België",
    link: { href: "https://www.futsalytix.be", label: "Bezoek de site", external: true },
    highlight: { label: "Talen", value: "NL · FR · EN" },
    question: "Een nieuwe app die je in één oogopslag snapt.",
    questionAccent: "in één oogopslag",
    situation:
      "Futsalytix is nieuw in België en gemaakt voor zaalvoetbal: genummerd hesje aan, spelen maar. De app filmt de match en maakt highlights, statistieken en een live scorebord, gratis voor spelers.",
    approach:
      "We ontwierpen een website die de app meteen laat zien: een live speelveld, topsnelheid en de laatste wedstrijden. Spelers downloaden de app, zaaluitbaters krijgen een eigen ingang, en alles is er in het Nederlands, Frans en Engels.",
    steps: [
      {
        label: "01 · DESKTOP",
        title: "De app in actie, op de homepage.",
        description:
          "Een live speelveld, de topsnelheid en een goalmelding laten zien wat Futsalytix doet, nog voor je iets leest.",
        points: [
          "Download de app vanuit de hero",
          "Aparte ingang voor zaaluitbaters",
          "Beschikbaar in NL, FR en EN",
        ],
      },
      {
        label: "02 · MOBIEL",
        title: "Ook op de gsm, net zo duidelijk.",
        description:
          "Op de gsm zie je live tracking en je topsnelheid, met één duidelijke knop om een account te maken.",
        points: [
          "Live tracking en topsnelheid",
          "Account maken in één tik",
          "Sportieve, eigen huisstijl",
        ],
      },
    ],
  },

  {
    slug: "ay-gold",
    name: "Ay Gold",
    kind: "compact",
    sector: "Juwelier",
    title: "Bestellingen en betalingen in één overzicht.",
    headline: { lead: "Van losse Excel-bestanden", accent: "naar één platform", rest: "." },
    summary:
      "Maatwerksoftware voor juwelier Ay Gold: bestellingen per categorie, betalingen en voorschotten, herinneringen en klanten in één overzicht.",
    intro:
      "Maatwerksoftware voor juwelier Ay Gold. Elke bestelling, betaling en afhaling staat in één overzicht, in plaats van in losse Excel-bestanden.",
    tags: ["Software op maat", "Bestelbeheer", "Betalingsopvolging"],
    categories: ["web-apps"],
    note: "Juwelier · Maatwerksoftware",
    link: { href: "/contact?dienst=Web%20apps%20%26%20maatwerk", label: "Bespreek jouw project" },
    // Zacht afbreekstreepje: in de halve kolom op de gsm breekt het woord netjes af.
    highlight: { label: "Project", value: "Maatwerk­software" },
    question: "Elke bestelling en elke betaling op één plek.",
    questionAccent: "op één plek",
    situation:
      "Ay Gold is een juwelier met bestellingen in vier categorieën: Bilezik, Ziynet, Fantasy Ürünler en sets. Per bestelling moet duidelijk zijn of ze klaar is, afgehaald en betaald.",
    approach:
      "We bouwden software op maat rond hun manier van werken: een overzicht met de stand van alle bestellingen, openstaande betalingen en voorschotten, en per categorie snel een nieuwe bestelling.",
    steps: [
      {
        label: "01 · OVERZICHT",
        title: "Alles wat openstaat, in één oogopslag.",
        description:
          "Het overzicht toont welke bestellingen nog niet afgehaald zijn, welke betalingen nog openstaan en wat met een voorschot is betaald.",
        points: [
          "Openstaande betalingen en voorschotten",
          "Afgeleverd en geannuleerd apart geteld",
          "Zoeken op klant, telefoon of bonnummer",
        ],
      },
      {
        label: "02 · CATEGORIEËN",
        title: "Per categorie een nieuwe bestelling.",
        description:
          "Voor elke categorie zie je meteen hoeveel bestellingen openstaan en wat de laatste bon was, met één knop voor een nieuwe bestelling.",
        points: [
          "Bilezik, Ziynet, Fantasy Ürünler en sets",
          "Laatste bon per categorie",
          "Herinneringen en klantenbestand",
        ],
      },
    ],
  },
];

/** Only card data crosses the client boundary of the project filter. */
export const projectSummaries: readonly ProjectSummary[] = projects.map(
  ({ slug, name, place, sector, title, summary, tags, categories, note, feature }) => ({
    slug,
    name,
    place,
    sector,
    title,
    summary,
    tags,
    categories,
    note,
    feature: feature && { category: feature.category, href: caseHref(slug, feature) },
  }),
);
