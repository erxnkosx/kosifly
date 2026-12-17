# Overdracht voor Claude-sessies

Lees dit voor je aan deze site werkt, ook als je een sessie van een ander Claude-account bent. Je ziet de eerdere gesprekken en het geheugen van andere sessies niet; dit bestand vat samen wat je moet weten. Lokaal werken, controles en deploy staan ook in `README.md`. Werk de stand van zaken hieronder bij als je iets afrondt.

## Het project

- De website van W3BVISION (vroeger Kosifly): Next.js 16 met een statische export naar `out/`. Deze Next-versie wijkt af van wat je kent: lees eerst `node_modules/next/dist/docs/` (zie `AGENTS.md`).
- Live op https://w3bvision.pages.dev. Elke push naar `main` zet de site live via `.github/workflows/deploy-w3bvision.yml`. Een push naar een andere branch zet niets live.
- Het domein w3bvision.be is nog niet aan de site gekoppeld, daarom wijst `SITE.url` in `lib/site.ts` naar w3bvision.pages.dev. Koppel het domein pas als de eigenaar dat vraagt, en zet dan in dezelfde wijziging `SITE.url` terug op https://w3bvision.be.
- Deze repository is openbaar. Alles wat je commit, ook commitberichten, kan iedereen lezen.

## Stand van zaken (17 december 2026)

- Branch `prijsmodel-bouwstenen` (gepusht, niet live): de volledige prijsstructuur uit het prijsdocument van de eigenaar. Alle prijzen komen uit één bron, `lib/pricing.ts`. De prijspagina, de prijsberekenaar, het contactformulier, de dienstpagina's, de blog, de regiopagina's, de gestructureerde gegevens en het klantenportaal lezen daaruit.
- Volgende stap: samen met de eigenaar retoucheren, daarna een PR en een squash-merge naar `main`.
- Open punten bij de prijzen:
  - Nakijken wat SEO setup (€ 350) precies omvat. De regioteksten gaan ervan uit dat het Google-bedrijfsprofiel en een pagina per gemeente erin zitten.
  - De algemene voorwaarden zeggen nog dat de betalingstermijnen "nog vast te leggen" zijn; 40/40/20 en de eerste looptijd van 3 maanden staan er niet in. Dat is een juridische tekst: pas die alleen aan als de eigenaar het vraagt.
  - De Engelse pakketnamen (Essential, Business, Premium, Care, Maintenance, Growth enzovoort) blijven voorlopig.
  - Op 320 px zijn de knoppen "Vraag je gratis website-audit" op de dienstpagina's webdesign, onderhoud & hosting en lokale SEO 6 px te breed. Dat staat ook al live; het komt niet van de prijswijziging.
  - Kleine restjes: in de werkwijze staan nog voorbeeldlabels zoals "WEEK 1"; "overstappen in vijf werkdagen" en de migratieprijs (vanaf € 250) zijn nog niet op elkaar afgestemd; `components/home/HeroConfigurator.tsx` wordt niet gebruikt; `tests/figma-reference.json` bevat nog oude teksten.
- Ander werk dat wacht:
  - Branch `analytics`: Google Analytics achter een cookiebanner. Pas samenvoegen als de eigenaar het meet-ID (G-…) geeft.
  - De Billit-koppeling in het klantenportaal is live, maar staat uit tot de eigenaar zelf de sleutel instelt.

## Ontwerp

- Huisstijl zilver × blauw (Figma-bestand `oB7fi1VQUh1jrcdT3ceC6p`): accent #2a3f96, donkere secties #12141b, antraciet knoppen, Montserrat voor koppen en Inter voor tekst. Geen rood of roze. De kleuren staan in `app/globals.css`.
- Knoppen hebben hoeken van 6px. De enige uitzondering is de pilvormige knop "Gratis audit" in de navigatie.
- Er zijn maar drie actienamen op de hele site: "Vraag je gratis website-audit", "Plan een kennismaking" en "Bereken je prijs". "Vraag deze offerte aan" in de prijsberekenaar en "Kies …" op de pakketkaarten blijven.
- Het logo nooit aanpassen of natekenen (`public/brand/*`, `app/icon.svg`).
- De navigatie is een zwevende, afgeronde, donkere glazen pil. Een witte of lichte navigatie is afgewezen.
- De homepagehero is "De reis" (`components/home/HeroReis.tsx`). De Google-score verschijnt daar pas als `lib/google-reviews.ts` een echt profiel heeft.
- Afgewezen, niet opnieuw voorstellen: de restyle "Precisie-atelier", een lichte homepage in Instagramstijl, nep-dashboards of nagemaakte schermen, glazen objecten en druppels, AI-beelden, en in de hero grote screenshots, een prijsconfigurator, deuren of handen.
- Geen foto van de eigenaar, geen stockfoto's en geen AI-mensen. Vertrouwen komt van echt werk.
- Pakketkaarten schrijven alles volledig uit, geen ingekorte lijst zoals "Alles van Starter".
- Vraag eerst akkoord voor een herstijl die smaak is: toon opties voor je bouwt. Toon screenshots, of een bewegende versie bij animatie, voor iets live gaat.

## Inhoud en prijzen

- Prijzen alleen via `lib/pricing.ts`, altijd met "excl. btw". Toon geen btw-status die er niet is.
- Zet nooit een verzonnen ondernemingsnummer of btw-nummer op de site.
- Het interne deel van het prijsdocument (onder meer de uurtarieven) komt nooit op de site, en ook niet in code of commitberichten.
- Niets verzinnen: geen reviews, cijfers, resultaten, juridische gegevens of nep-schermen.
- Noem nooit concurrenten.
- De cases op /projecten komen uit de projectshowcase van de eigenaar. Compacte cases tonen alleen wat in het ontwerp zichtbaar is. Klantgegevens in screenshots blijven vervaagd.

## Veiligheid en grenzen

- Sleutels en geheimen (zoals `ANTHROPIC_API_KEY`, `PORTAAL_GEHEIM` en `BILLIT_API_KEY`) stelt de eigenaar zelf in. Nooit typen, nooit vragen, nooit in een chat plakken.
- Betalen, accounts aanmaken, voorwaarden aanvaarden en inloggen bij diensten doet de eigenaar zelf.
- Formulieren of testaanvragen alleen versturen met toestemming. Testadressen gebruiken een `.test`-domein.
- Klantenportaal: rapporten blijven concept tot de beheerder ze publiceert. Stuur nooit automatisch iets naar klanten.
- Klant- en rapportgegevens nooit committen (`rapporten/klanten/`, `rapporten/data/`, `rapporten/pdf/`, `rapporten/.portaal.json` en `.env.local` staan in `.gitignore`).
- `PRODUCT.md` en `.impeccable/` niet committen.

## Werkwijze

- Praat Nederlands met de eigenaar, kort en eenvoudig. Schrijf commitberichten ook in het Nederlands.
- Vraag de eigenaar welke taak jij neemt, zodat twee sessies nooit hetzelfde doen.
- Werk nooit met twee sessies tegelijk in dezelfde bestanden of dezelfde map. Geef elke taak een eigen branch, liefst in een eigen map: `git worktree add ../w3bvision-<taak> -b <branch>`.
- Live zetten gebeurt alleen met akkoord van de eigenaar: branch pushen, PR maken, `gh pr merge <nummer> --squash --delete-branch`, de deploy volgen en daarna de live site nakijken.
- Controles voor een commit: `npm run typecheck`, `npm test`, `npm run build` en `npm run test:structure`. Draaide er een dev server en faalt de build op `.next/dev/types/validator.ts`, verwijder dat bestand en probeer opnieuw. Draai `npx prettier --check` op de bestanden die je wijzigde; op de hele repository meldt het ook bestanden die alleen andere regeleinden hebben.
- De browsertests (`npm run test:browser`) gebruiken poort 3100. Daar kan een ander project van de eigenaar draaien: stop dat niet, maar gebruik een eigen Playwright-config met een andere poort en `use.channel: "chrome"` (de Playwright-browsers zijn niet geïnstalleerd). Een volledige run duurt meer dan een uur, dus filter met `-g`. Enkele tests in `mobile.spec.ts` ("all sections on …") faalden al voor de recente wijzigingen.
- Stop alleen programma's die je zelf startte.
- De bestanden hebben CRLF-regeleinden; laat die zo.
