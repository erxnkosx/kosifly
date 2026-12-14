# Maandrapporten

Voor klanten met Lokale SEO (Lokaal, Regio) of onderhoud (Plus, Partner). Elke maand: cijfers ophalen,
jij schrijft er een paar zinnen bij, het script maakt een pdf in de huisstijl en mailt die via Resend.

Klantgegevens, cijfers en pdf's blijven op je computer: `rapporten/klanten/`, `rapporten/data/` en
`rapporten/pdf/` staan in `.gitignore`, want de repository is openbaar.

## Elke maand (rond de 3e, dan zijn de cijfers van Google volledig)

```
npm run rapport -- verzamel alle
```

Vul daarna per klant in `rapporten/data/<klant>-<maand>.json` in:

- `samenvatting`: twee of drie zinnen in gewone taal (verplicht, staat bovenaan in de pdf en in de mail)
- `gedaan`: wat we deze maand deden, één regel per punt
- `volgende`: wat we volgende maand doen
- `gesprek`: alleen voor Regio, bv. wanneer jullie het maandgesprek houden

```
npm run rapport -- maak alle             # pdf's in rapporten/pdf/
npm run rapport -- mail alle             # toont aan wie, onderwerp en een voorbeeld van de mail
npm run rapport -- mail alle --send      # verstuurt, met de pdf als bijlage
```

Een rapport dat al verstuurd is, gaat niet nog eens weg (tenzij met `--opnieuw`). Een andere maand:
`--maand 2026-11`. Een pdf zonder samenvatting om naar te kijken: `maak <klant> --concept` (met watermerk).
De opmaak bekijken met verzonnen cijfers: `npm run rapport -- voorbeeld`.

## Via het klantenportaal (aanbevolen)

Klanten in het portaal krijgen hun rapport daar. Eenmalig koppel je deze computer:

```
npm run rapport -- portaal-koppel
```

Het script toont een code en opent een link naar Beheer; klik op **Toestaan** als je dezelfde code ziet. De
sleutel komt in `rapporten/.portaal.json` (in `.gitignore`).

Daarna elke maand, rond de 3e:

```
npm run rapport -- portaal alle
```

Dat verzamelt de cijfers en zet per klant een **concept** in het portaal, met een voorstel van samenvatting door
AI. In Beheer staan ze bij "Rapporten om na te lezen": kijk de cijfers na, vul eventueel aan wat jullie deden en
wat er volgende maand komt, en klik op **Publiceren**. Pas dan ziet de klant het en krijgt hij een mail.

De klant in het portaal wordt gevonden via de website in het klantbestand. Lukt dat niet, zet dan
`"portaal": "<naam van de klant in het portaal>"` in `rapporten/klanten/<klant>.json`. Al verzameld? Dan
slaat `--niet-verzamelen` het verzamelen over.

## Een klant toevoegen

Kopieer `rapporten/voorbeeld-klant.json` naar `rapporten/klanten/<klant>.json` en vul in wat er is.
Wat je weglaat, komt niet in het rapport:

| Veld              | Waar vind je het                                                                  | Geeft                                                |
| ----------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `searchConsole`   | Search Console, eigendom: `sc-domain:voorbeeld.be` of `https://www.voorbeeld.be/` | klikken, weergaven, positie, zoekopdrachten          |
| `zoekwoorden`     | de zoekwoorden uit je SEO-plan                                                    | positie per zoekwoord, met vorige maand              |
| `bedrijfsprofiel` | `account` en `locatie` (zie onder)                                                | weergaven, oproepen, routes, websiteklikken, reviews |
| `analytics`       | GA4: Beheer > Property-details > Property-ID                                      | bezoekers, bezoeken, kanalen                         |
| `uptimerobot`     | ID van de monitor in UptimeRobot                                                  | uptime en storingen                                  |
| `snelheid`        | standaard aan; `false` om over te slaan                                           | PageSpeed-score gsm en computer                      |

Tijdens de opstart vraag je de klant om je Google-account toe te voegen als gebruiker van Search Console,
Analytics (lezer) en het Bedrijfsprofiel (beheerder).

Kan een bron niet, dan vul je de cijfers zelf in het databestand in met `"bron": "handmatig"`; die blijven
dan bewaard als je opnieuw verzamelt. Het script verzint nooit cijfers.

## Eenmalig instellen

1. **Google Cloud** (console.cloud.google.com): maak een project, zet deze API's aan: _Google Search Console
   API_, _Google Analytics Data API_, _Google Analytics Admin API_, _Business Profile Performance API_,
   _My Business Account Management API_, _My Business Business Information API_ en _Google My Business API_
   (voor de reviews). Voor de Business Profile-API's vraag je toegang aan via het formulier van Google; dat duurt
   enkele dagen. Tot dan blijven profiel en reviews leeg en meldt het script waarom.
2. Maak bij _Credentials_ een **OAuth-client van het type Desktop app**. Zet `GOOGLE_CLIENT_ID` en
   `GOOGLE_CLIENT_SECRET` in `.env.local`.
3. `npm run rapport -- koppel`: open de link, log in met het account dat toegang heeft tot je klanten. Het
   token komt vanzelf in `.env.local`.
4. Optioneel: `UPTIMEROBOT_API_KEY` en `PAGESPEED_API_KEY` in `.env.local`.
5. Voor het versturen: `RESEND_API_KEY` in `.env.local` (zelfde sleutel als voor het contactformulier).

Na het koppelen toont `npm run rapport -- overzicht` alle Search Console-sites, GA4-properties en
Bedrijfsprofielen (met `account` en `locatie`) die je account ziet: die waarden kopieer je naar het
klantbestand.
