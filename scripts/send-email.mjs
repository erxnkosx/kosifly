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
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "emails/templates");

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
};

function fail(message) {
  console.error(`send-email: ${message}`);
  process.exit(1);
}

/** .env.local (KEY=waarde per regel) zonder extra pakketten; de omgeving gaat voor. */
function loadEnv() {
  const file = path.join(root, ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined)
      process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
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

// Zelfde regels als lib/email/render.ts.
const escapeHtml = (v) =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const FIELD = /\{\{\s*([a-z0-9_]+)\s*\}\}/g;
function fill(text, values, escape = true) {
  const out = values.btw_nummer ? text : text.replaceAll(" &middot; BTW {{btw_nummer}}", "");
  return out.replace(FIELD, (_, key) =>
    escape ? escapeHtml(values[key] ?? "") : (values[key] ?? ""),
  );
}

/** Platte tekst voor mailprogramma's zonder HTML. */
function toText(html) {
  return html
    .replace(/<(head|style|title)[\s\S]*?<\/\1>/gi, "")
    .replace(/<div style="display:none[\s\S]*?<\/div>/i, "")
    .replace(
      /<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi,
      (_, href, label) => `${label.replace(/<[^>]+>/g, "").trim()} (${href})`,
    )
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h1|h2|tr|div)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&rarr;/g, "→")
    .replace(/&middot;/g, "·")
    .replace(/&euml;/g, "ë")
    .replace(/&amp;/g, "&")
    .replace(/&#?[a-z0-9]+;/gi, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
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
  site_url: (process.env.SITE_URL || "https://kosifly.pages.dev").replace(/\/$/, ""),
  btw_nummer: process.env.BTW_NUMMER,
  iban: process.env.IBAN,
  bic: process.env.BIC,
  ...(args.data ? JSON.parse(fs.readFileSync(args.data, "utf8")) : {}),
  ...args.set,
};
const needed = [...new Set([...html.matchAll(FIELD)].map((m) => m[1]))].filter(
  (f) => f !== "btw_nummer",
);
const missing = needed.filter((f) => !values[f]);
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
if (!process.env.RESEND_API_KEY) fail("RESEND_API_KEY ontbreekt (zet hem in .env.local)");
const attachments = args.attach.map((p) => ({
  filename: path.basename(p),
  content: fs.readFileSync(p).toString("base64"),
}));

const response = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    from: process.env.MAIL_FROM || "W3BVISION <info@w3bvision.com>",
    to: args.to,
    reply_to: process.env.MAIL_TO || "info@w3bvision.com",
    subject,
    html: body,
    text: toText(body),
    ...(attachments.length ? { attachments } : {}),
  }),
});
const answer = await response.json().catch(() => ({}));
if (!response.ok)
  fail(`Resend antwoordde ${response.status}: ${answer.message || JSON.stringify(answer)}`);
console.log(`Verstuurd: ${name} naar ${args.to.join(", ")} (id ${answer.id})`);
