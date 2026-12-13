# E-mailtemplates

Negen mails in de huisstijl (600 px, tabellen en inline CSS). Afbeeldingen staan in `public/email/` en
worden geladen van `{{site_url}}/email/...`.

| Template                | Wanneer                             | Hoe                                     |
| ----------------------- | ----------------------------------- | --------------------------------------- |
| 01-aanvraag-ontvangen   | na het contact- of auditformulier   | automatisch, `functions/api/contact.ts` |
| 02-offerte              | offerte versturen (pdf als bijlage) | `npm run mail -- 02 ...`                |
| 03-offerte-herinnering  | opvolging na een week               | `npm run mail -- 03 ...`                |
| 04-projectstart         | na de aanbetaling                   | `npm run mail -- 04 ...`                |
| 05-factuur              | factuur (pdf als bijlage)           | `npm run mail -- 05 ...`                |
| 06-betalingsherinnering | na de vervaldag                     | `npm run mail -- 06 ...`                |
| 07-website-live         | bij oplevering                      | `npm run mail -- 07 ...`                |
| 08-review-vraag         | een paar weken na oplevering        | `npm run mail -- 08 ...`                |
| 09-nieuwsbrief          | maandelijks                         | `npm run mail -- 09 ...`                |

## Formulier (automatisch)

Bij elke aanvraag stuurt Resend een melding naar `MAIL_TO` (antwoorden gaat rechtstreeks naar de
klant) en daarna template 01 naar de klant, met een referentie zoals `W3B-7F3A2C`. Zet in Cloudflare
Pages de variabelen uit `.env.example`; `RESEND_API_KEY` als secret.

Template 01 aangepast? Draai `npm run emails`: dat zet het om naar `lib/email/aanvraag-ontvangen.ts`.

## Andere mails (met de hand)

Zet `RESEND_API_KEY`, `BTW_NUMMER`, `IBAN` en `BIC` in `.env.local`. Dan:

```
npm run mail -- 02 --to klant@voorbeeld.be --set projectnaam="Studio Lumen" --set offertenummer=OF-2027-014 ... --attach offerte.pdf
```

Zonder `--send` verstuurt het script niets: het toont welke velden nog ontbreken, of schrijft de
ingevulde mail naar een HTML-bestand om eerst te bekijken. Met `--send` vertrekt hij. Velden kunnen ook
uit een JSON-bestand komen met `--data gegevens.json`. `npm run mail` zonder template toont de lijst.
