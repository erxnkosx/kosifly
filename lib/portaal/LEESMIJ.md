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
   - `PORTAAL_GEHEIM` (als Secret): een lange willekeurige tekst, bv. uit een wachtwoordmanager.
   - Optioneel `PORTAAL_IBAN` en `PORTAAL_BEGUNSTIGDE`: dan toont de knop Betalen het rekeningnummer met kopieerknoppen.
   - Optioneel `PORTAAL_API_TOKEN` (als Secret, minstens 24 tekens): voor scripts, als `Authorization: Bearer …`.
   - Mail gebruikt dezelfde `RESEND_API_KEY`, `MAIL_FROM` en `MAIL_TO` als het contactformulier.
4. Publiceer opnieuw (een nieuwe commit op main), zodat de koppelingen actief worden.

Daarna: log in op `/portaal/login` met een adres uit `ADMIN_EMAILS`, ga naar Beheer en voeg je eerste klant toe.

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
- Inlogcodes zijn 10 minuten geldig, worden gehasht bewaard en na 5 foute pogingen ongeldig.
  Per uur hoogstens 5 codes per adres en 20 per IP-adres (tellers gehasht, na twee dagen gewist).
- Sessiecookie `w3b_portaal`: HttpOnly, SameSite=Lax, enkel voor `/api/portaal`, 30 dagen.
  Wijzigingen met een cookie moeten van de site zelf komen (Origin-controle).
- Bestanden: max. 20 MB, enkel gekende extensies (geen html of svg), altijd als download met `nosniff`;
  pdf en foto's kunnen ook bekeken worden, in een sandbox.
- Een klant op niet-actief zetten sluit meteen alle sessies van die klant af; de gegevens blijven bewaard.
- AI-hulp kan enkel beheer gebruiken; wat de klant schreef, krijgt Claude als gegevens, niet als opdracht, en het antwoord heeft een vast formaat.
