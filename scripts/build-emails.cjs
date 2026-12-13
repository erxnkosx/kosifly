/**
 * Zet emails/templates/01-aanvraag-ontvangen.html om naar lib/email/aanvraag-ontvangen.ts, zodat de
 * Cloudflare Pages Function (functions/api/contact.ts) de bevestigingsmail kan meesturen.
 * Draai dit na elke wijziging aan dat template: npm run emails
 */
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const source = path.join(root, "emails/templates/01-aanvraag-ontvangen.html");
const target = path.join(root, "lib/email/aanvraag-ontvangen.ts");

const html = fs.readFileSync(source, "utf8");
const fields = [...new Set([...html.matchAll(/\{\{\s*([a-z0-9_]+)\s*\}\}/g)].map((m) => m[1]))];
const expected = [
  "site_url",
  "referentie",
  "voornaam",
  "projecttype",
  "budget",
  "gewenste_start",
  "btw_nummer",
];
const unknown = fields.filter((f) => !expected.includes(f));
if (unknown.length) {
  console.error(
    `build-emails: onbekende velden in 01-aanvraag-ontvangen.html: ${unknown.join(", ")}`,
  );
  process.exit(1);
}

fs.writeFileSync(
  target,
  "// Gegenereerd door scripts/build-emails.cjs uit emails/templates/01-aanvraag-ontvangen.html. Niet met de hand aanpassen.\n" +
    `export const AANVRAAG_ONTVANGEN = ${JSON.stringify(html)};\n`,
);
console.log(`build-emails: ${path.relative(root, target)} geschreven (${fields.length} velden)`);
