# Klantenportaal

Klanten loggen in op `/portaal/login` met hun e-mailadres en een code van zes cijfers per mail (geen wachtwoord).
Daar volgen ze hun project, dienen ze aanvragen in, lezen ze maandrapporten en vinden ze facturen en gedeelde bestanden.
W3BVISION beheert alles vanuit hetzelfde portaal (`/portaal/beheer`).

- Schermen: `app/portaal/` en `components/portaal/` (statische pagina's, gegevens via de API).
- API: `functions/api/portaal/[[pad]].ts` (Cloudflare Pages Function, alles onder `/api/portaal/`).
- Database, inloggen, opslag en mail: `lib/portaal/server.ts`. Gedeelde types: `lib/portaal/types.ts`.

De tabellen maakt de API zelf aan bij het eerste verzoek: migraties draaien is niet nodig.

## Eenmalig instellen in Cloudflare (project w3bvision)

1. **D1-database**: Workers & Pages > D1 > Create, bv. `w3bvision-portaal`.
   Koppel ze in het Pages-project bij Settings > Bindings als **D1 database** met de naam `DB`.
2. **Opslag voor bestanden**, één van de twee:
   - R2-bucket (aanbevolen, tot 10 GB gratis; vraagt een betaalmethode in Cloudflare) als binding `BESTANDEN`, of
   - KV-namespace als binding `BESTANDEN_KV` (geen betaalmethode nodig; gratis tot 1 GB).
3. **Variabelen** bij Settings > Variables and Secrets (Production):
   - `ADMIN_EMAILS`: je eigen adres(sen), komma-gescheiden. Wie hierin staat, logt in als beheer.
   - `PORTAAL_GEHEIM` (als Secret, **verplicht**, minstens 24 tekens): een lange willekeurige tekst, bv. uit een wachtwoordmanager.
     Zonder dit geheim weigert het portaal in te loggen. Wijzig het later niet zomaar: dan werkt tweestapsverificatie niet meer (zie hieronder).
   - Zet `PORTAAL_DEV` **nooit** in Cloudflare; dat is enkel voor lokaal testen.
   - Optioneel `PORTAAL_IBAN` en `PORTAAL_BEGUNSTIGDE`: dan toont de knop Betalen het rekeningnummer met kopieerknoppen.
   - Optioneel `BILLIT_API_KEY` (Secret): facturen uit Billit, zie "Facturen uit Billit" hieronder.
   - Mail gebruikt dezelfde `RESEND_API_KEY`, `MAIL_FROM` en `MAIL_TO` als het contactformulier.
4. Publiceer opnieuw (een nieuwe commit op main), zodat de koppelingen actief worden.

Daarna: log in op `/portaal/login` met een adres uit `ADMIN_EMAILS`, zet bij Team en account > Beveiliging
**tweestapsverificatie** aan (een app zoals Google Authenticator of Microsoft Authenticator), ga naar Beheer en voeg je eerste klant toe.

### Gsm met de app kwijt?

Zet de tweede stap voor je adres uit in Cloudflare: Workers & Pages > D1 > `w3bvision-portaal` > Console, en voer uit
(met je eigen adres):

```
DELETE FROM tweestaps WHERE gebruiker_id = (SELECT id FROM gebruikers WHERE email = 'jij@w3bvision.be');
```

Log daarna in met enkel de code per mail en stel de app opnieuw in. Hetzelfde als `PORTAAL_GEHEIM` gewijzigd is.

## AI-hulp (optioneel, enkel voor beheer)

Met een sleutel van Anthropic krijgt beheer twee knoppen die Claude gebruiken (`lib/portaal/ai.ts`):

- **Maandrapport > Schrijf met AI**: Claude schrijft de samenvatting van twee of drie zinnen uit de ingevulde cijfers.
  Wat al in het vak staat (bv. steekwoorden over wat we deden), neemt hij mee. De verschillen in procent rekent de code zelf uit.
- **Aanvraag > Analyseer met AI**: Claude leest de hele draad en stelt een samenvatting, soort, prioriteit en een antwoord voor.
  "Soort en prioriteit overnemen" past de aanvraag aan; "In het antwoordvak zetten" zet het antwoord klaar om na te lezen.

Er gaat nooit iets vanzelf naar een klant: jij leest het voorstel en drukt zelf op Bewaren of Versturen.
Naar Claude gaan de naam, het pakket en de notities van de klant en de tekst van de aanvraag of de cijfers, geen e-mailadressen of bestanden.

Instellen:

1. Maak een API-sleutel in de Claude Console (platform.claude.com > API keys). Zet daar ook een maandlimiet op de kosten.
2. Zet hem in Cloudflare bij Settings > Variables and Secrets (Production) als **Secret** `ANTHROPIC_API_KEY`. Plak hem nergens anders.
3. Optioneel `PORTAAL_AI_MODEL`; standaard `claude-opus-5-5`.
4. Publiceer opnieuw. Zonder sleutel tonen de knoppen alleen dat AI-hulp uit staat.

Kosten: enkele centen per klik. Per beheerder hoogstens 60 vragen per uur en voor het hele portaal 300 per dag.
Weigert het model een vraag (veiligheidsfilter), dan probeert de API het meteen met een ander model (`fallbacks: "default"`).

## Maandrapporten automatisch als concept

Het rapportscript (`npm run rapport`, uitleg in `rapporten/LEESMIJ.md`) haalt de cijfers uit Google en zet ze
als **concept** in het portaal. De klant ziet een concept niet, ook de pdf ervan niet. In Beheer staat het bij
"Rapporten om na te lezen"; met Publiceren ziet de klant het en krijgt hij een mail.

- Koppelen gaat één keer met `npm run rapport -- portaal-koppel`: het script toont een code en een link, jij klikt
  in Beheer op Toestaan. Er is geen sleutel om over te typen of in Cloudflare te zetten.
- De sleutel staat gehasht in D1 en mag enkel conceptrapporten klaarzetten en de namen en websites van de klanten
  lezen. Publiceren, iets mailen of andere gegevens lezen kan hij niet. Ontkoppelen doe je in Beheer > Rapportscript.
- Een gepubliceerd rapport overschrijft het script nooit; wat je in een concept aanpaste, blijft staan.
- Met AI-hulp aan schrijft Claude bij het klaarzetten meteen een voorstel van samenvatting (telt mee voor de limieten).

## Facturen uit Billit (optioneel)

Je maakt en verstuurt facturen in Billit (via Peppol naar bedrijven, per mail naar particulieren). Het portaal haalt de
verstuurde verkoopfacturen op en zet ze bij de juiste klant: nummer, bedrag, vervaldag, gestructureerde mededeling en de
pdf. Zodra Billit de betaling ziet, staat de factuur op Betaald. Het portaal stuurt de klant zelf niets; concepten in
Billit blijven weg. Creditnota's en aankoopfacturen komen niet in het portaal.

1. Maak in Billit een API-sleutel (bij je instellingen, API). Wil je eerst testen: maak een gratis testaccount op
   `my.sandbox.billit.be` en gebruik daar een sleutel.
2. Zet in Cloudflare bij Settings > Variables and Secrets (Production) het **Secret** `BILLIT_API_KEY`.
   Voor de testomgeving ook de variabele `BILLIT_OMGEVING` = `sandbox`. Heeft je Billit-account meerdere bedrijven,
   zet dan ook `BILLIT_PARTY_ID`.
3. Publiceer opnieuw (een commit op main, of GitHub > Actions > Deploy w3bvision > Run workflow).
4. In **Beheer > Billit**: klik **Nu ophalen**. Elke Billit-klant met een verstuurde factuur komt in de lijst; koppel
   hem één keer aan een portaalklant (het portaal stelt er een voor op e-mail, naam of domein). Een klant die niet in
   het portaal hoort, zet je op **Niet in het portaal**.
5. Klik bij **Automatisch bijwerken** op **Aanzetten**: dan meldt Billit nieuwe facturen en betalingen meteen
   (gecontroleerd met een handtekening). Zonder dat kijkt het portaal hoogstens om het half uur, als iemand Facturen of
   Beheer opent.

Facturen uit Billit pas je aan in Billit, niet in het portaal. **Ontkoppelen** haalt de facturen van die Billit-klant uit
het portaal (in Billit blijven ze). Overschakelen van de testomgeving naar je echte Billit (sleutel vervangen en
`BILLIT_OMGEVING` weghalen) wist de Billit-facturen en -klanten in het portaal; je koppelt de klanten dan opnieuw. Zet
**Automatisch bijwerken** uit vóór je overschakelt, anders blijven de meldingen in de testomgeving staan (ze worden
geweigerd, maar ruim ze daar gerust op).

## Lokaal testen

```
npm run build
npx --yes wrangler@4 pages dev out --d1 DB --kv BESTANDEN_KV --binding ADMIN_EMAILS=beheer@w3bvision.test --binding PORTAAL_DEV=1
```

Met `PORTAAL_DEV=1` op localhost toont de inlogpagina de code zelf en komen mails in de terminal in plaats van in een mailbox.
Gebruik enkel testadressen (bv. `…@klant.test`).
Voor de AI-hulp zonder kosten: geef `--binding ANTHROPIC_API_KEY=test --binding PORTAAL_AI_BASE_URL=http://127.0.0.1:8799` mee
en laat daar een nagebootste Claude-API draaien. `PORTAAL_AI_BASE_URL` werkt enkel met `PORTAAL_DEV=1` op localhost.

## Veiligheid in het kort

- Een klant ziet enkel de gegevens van zijn eigen bedrijf; een ander id geeft 404.
- Inlogcodes zijn 10 minuten geldig, worden gehasht bewaard (met `PORTAAL_GEHEIM`) en na 3 foute pogingen ongeldig.
  Hoogstens 5 codes per adres per uur en 10 per dag, 20 per IP-adres per uur en 60 per dag (tellers gehasht, na twee dagen gewist).
  De code staat niet in het onderwerp van de mail, zodat hij niet op een vergrendeld scherm verschijnt.
- Beheer kan tweestapsverificatie aanzetten (TOTP, RFC 6238): na de mailcode volgt een code uit een app.
  Het geheim van de app staat versleuteld in D1 (AES-GCM, sleutel afgeleid van `PORTAAL_GEHEIM`), een code werkt maar één keer,
  en een foute app-code telt mee voor de drie pogingen. Zolang het uit staat, toont Beheer een herinnering.
- Sessiecookie `w3b_portaal`: HttpOnly, SameSite=Lax, enkel voor `/api/portaal`; 30 dagen voor klanten, 12 uur voor beheer.
  Wijzigingen met een cookie moeten van de site zelf komen (Origin-controle).
  Iedereen kan bij Team en account op alle toestellen tegelijk uitloggen.
- Logboek (enkel voor beheer, in Beheer): inlogcodes, inloggen, foute codes, elke wijziging en elke download,
  met wie, welke klant, welk item en een korte hash van het IP-adres. Regels ouder dan een jaar worden gewist.
- Webadressen van klanten moeten met http(s) beginnen; andere soorten links weigert het portaal.
- Bestanden: max. 20 MB, enkel gekende extensies (geen html of svg), altijd als download met `nosniff`;
  pdf en foto's kunnen ook bekeken worden, in een sandbox.
- Een klant op niet-actief zetten sluit meteen alle sessies van die klant af; de gegevens blijven bewaard.
- Beheer is enkel wie in `ADMIN_EMAILS` staat: een adres eruit halen trekt de beheerrechten meteen in, ook lopende sessies.
- AI-hulp kan enkel beheer gebruiken; wat de klant schreef, krijgt Claude als gegevens, niet als opdracht, en het antwoord heeft een vast formaat.
