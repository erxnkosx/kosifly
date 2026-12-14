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

## Lokaal testen

```
npm run build
npx --yes wrangler@4 pages dev out --d1 DB --kv BESTANDEN_KV --binding ADMIN_EMAILS=beheer@w3bvision.test --binding PORTAAL_DEV=1
```

Met `PORTAAL_DEV=1` op localhost toont de inlogpagina de code zelf en komen mails in de terminal in plaats van in een mailbox.
Gebruik enkel testadressen (bv. `…@klant.test`).

## Veiligheid in het kort

- Een klant ziet enkel de gegevens van zijn eigen bedrijf; een ander id geeft 404.
- Inlogcodes zijn 10 minuten geldig, worden gehasht bewaard en na 5 foute pogingen ongeldig.
  Per uur hoogstens 5 codes per adres en 20 per IP-adres (tellers gehasht, na twee dagen gewist).
- Sessiecookie `w3b_portaal`: HttpOnly, SameSite=Lax, enkel voor `/api/portaal`, 30 dagen.
  Wijzigingen met een cookie moeten van de site zelf komen (Origin-controle).
- Bestanden: max. 20 MB, enkel gekende extensies (geen html of svg), altijd als download met `nosniff`;
  pdf en foto's kunnen ook bekeken worden, in een sandbox.
- Een klant op niet-actief zetten sluit meteen alle sessies van die klant af; de gegevens blijven bewaard.
