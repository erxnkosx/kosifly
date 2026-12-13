#!/usr/bin/env node
/**
 * Stuur een W3BVISION-mail uit emails/templates/ via Resend.
 *
 *   node scripts/send-email.mjs <template> --to klant@voorbeeld.be [--data gegevens.json]
 *        [--set veld=waarde ...] [--attach offerte.pdf ...] [--subject "..."] [--send]
 *
 * Zonder --send verstuurt het script niets: het schrijft de ingevulde mail naar een HTML-bestand
 * om te bekijken. <template> is het nummer of de naam, bv. 02 of offerte.
 * Vaste waarden komen uit .env.local of de omgeving: RESEND_API_KEY, MAIL_FROM, MAIL_TO, SITE_URL,
 * BTW_NUMMER, IBAN en BIC. Zie emails/LEESMIJ.md.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  attachment,
  baseValues,
  fill,
  loadEnv,
  sendViaResend,
  templateDir as dir,
  templateFields,
} from "./lib/mail.mjs";

/** Onderwerp per template; {{velden}} worden ingevuld zoals in de mail zelf. */
const SUBJECTS = {
  "01-aanvraag-ontvangen": "We hebben je aanvraag ontvangen ({{referentie}})",
  "02-offerte": "Je offerte voor {{projectnaam}} staat klaar",
  "03-offerte-herinnering": "Nog vragen over je offerte voor {{projectnaam}}?",
  "04-projectstart": "Welkom aan boord: {{projectnaam}} gaat van start",
  "05-factuur": "Factuur {{factuurnummer}} van W3BVISION",
  "06-betalingsherinnering": "Herinnering: factuur {{factuurnummer}} staat nog open",
  "07-website-live": "{{projectnaam}} staat live",
  "08-review-vraag": "Hoe was het om met ons te werken?",
  "09-nieuwsbrief": "W3BVISION in {{maand}}",
  "10-maandrapport": "Je maandrapport van {{maand}}",
};

function fail(message) {
  console.error(`send-email: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { set: {}, attach: [], to: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i] ?? fail(`${a} heeft een waarde nodig`);
    if (a === "--to") args.to.push(next());
    else if (a === "--data") args.data = next();
    else if (a === "--subject") args.subject = next();
    else if (a === "--attach") args.attach.push(next());
    else if (a === "--out") args.out = next();
    else if (a === "--send") args.send = true;
    else if (a === "--set") {
      const [key, ...rest] = next().split("=");
      args.set[key] = rest.join("=");
    } else if (a.startsWith("--")) fail(`onbekende optie ${a}`);
    else args.template = a;
  }
  return args;
}

loadEnv();
const args = parseArgs(process.argv.slice(2));
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html"));
if (!args.template) {
  console.log(`Templates:\n${files.map((f) => `  ${f.replace(".html", "")}`).join("\n")}`);
  process.exit(0);
}
const file = files.find((f) => f.startsWith(args.template) || f.includes(`-${args.template}`));
if (!file) fail(`geen template "${args.template}". Kies uit: ${files.join(", ")}`);
const name = file.replace(".html", "");
const html = fs.readFileSync(path.join(dir, file), "utf8");

const values = {
  ...baseValues(),
  ...(args.data ? JSON.parse(fs.readFileSync(args.data, "utf8")) : {}),
  ...args.set,
};
const missing = templateFields(html).filter((f) => !values[f]);
if (missing.length)
  fail(`${name} mist nog: ${missing.join(", ")} (gebruik --set veld=waarde of --data)`);

const body = fill(html, values);
const subject = fill(args.subject || SUBJECTS[name] || name, values, false);

if (!args.send) {
  const out = args.out || path.join(os.tmpdir(), `w3bvision-${name}.html`);
  fs.writeFileSync(out, body);
  console.log(
    `Voorbeeld (niet verstuurd): ${out}\nOnderwerp: ${subject}\nVoeg --send toe om te versturen.`,
  );
  process.exit(0);
}

if (!args.to.length) fail("geef minstens één --to");
try {
  const id = await sendViaResend({
    to: args.to,
    subject,
    html: body,
    attachments: args.attach.map(attachment),
  });
  console.log(`Verstuurd: ${name} naar ${args.to.join(", ")} (id ${id})`);
} catch (error) {
  fail(error.message);
}
