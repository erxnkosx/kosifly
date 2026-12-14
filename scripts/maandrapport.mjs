#!/usr/bin/env node
/**
 * Maandrapport voor klanten met Lokale SEO of een onderhoudspakket. Uitleg: rapporten/LEESMIJ.md.
 *
 *   npm run rapport -- koppel                         Google-account eenmalig koppelen
 *   npm run rapport -- overzicht                      welke sites, GA4-properties en profielen je ziet
 *   npm run rapport -- verzamel <klant|alle> [--maand 2026-11]
 *   npm run rapport -- maak <klant|alle> [--maand ...] [--concept]
 *   npm run rapport -- mail <klant|alle> [--maand ...] [--send]
 *   npm run rapport -- voorbeeld                      pdf met verzonnen cijfers en het watermerk VOORBEELD
 *   npm run rapport -- portaal-koppel                 eenmalig: deze computer aan het klantenportaal koppelen
 *   npm run rapport -- portaal <klant|alle> [--maand ...] [--niet-verzamelen]
 *                                                     cijfers verzamelen en als concept in het portaal zetten
 *
 * Klanten staan in rapporten/klanten/<klant>.json, de cijfers per maand in rapporten/data/ en de pdf's in
 * rapporten/pdf/. Die drie mappen staan in .gitignore: de repository is openbaar.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  attachment,
  baseValues,
  fill,
  loadEnv,
  root,
  sendViaResend,
  templateDir,
} from "./lib/mail.mjs";
import { connect, googleConfigured } from "./rapport/google.mjs";
import * as bron from "./rapport/bronnen.mjs";
import { headline, monthName, renderReport, toPdf } from "./rapport/pdf.mjs";
import { sampleData } from "./rapport/voorbeeld.mjs";
import { overview } from "./rapport/overzicht.mjs";
import { koppelPortaal, zetKlaar } from "./rapport/portaal.mjs";

const DIR = path.join(root, "rapporten");
const KLANTEN = path.join(DIR, "klanten");
const DATA = path.join(DIR, "data");
const PDF = path.join(DIR, "pdf");

function fail(message) {
  console.error(`rapport: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--maand") args.maand = argv[++i];
    else if (a === "--send") args.send = true;
    else if (a === "--concept") args.concept = true;
    else if (a === "--opnieuw") args.opnieuw = true;
    else if (a === "--niet-verzamelen") args.nietVerzamelen = true;
    else if (a === "--url") args.url = argv[++i];
    else if (a === "--geen-browser") args.geenBrowser = true;
    else if (a.startsWith("--")) fail(`onbekende optie ${a}`);
    else args._.push(a);
  }
  return args;
}

const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const writeJson = (f, v) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(v, null, 2) + "\n");
};

function clients(which) {
  if (!which) fail("geef een klant (de naam van het bestand in rapporten/klanten/) of 'alle'");
  const all = fs.existsSync(KLANTEN)
    ? fs
        .readdirSync(KLANTEN)
        .filter((f) => f.endsWith(".json"))
        .map((f) => f.replace(".json", ""))
    : [];
  const list = which === "alle" ? all : [which];
  if (!list.length)
    fail("nog geen klanten in rapporten/klanten/ (kopieer rapporten/voorbeeld-klant.json)");
  return list.map((slug) => {
    const f = path.join(KLANTEN, `${slug}.json`);
    if (!fs.existsSync(f)) fail(`geen klant ${slug}: ${path.relative(root, f)} bestaat niet`);
    return { slug, ...readJson(f) };
  });
}
const dataFile = (slug, p) => path.join(DATA, `${slug}-${p.key}.json`);
const pdfFile = (slug, p) => path.join(PDF, `${slug}-${p.key}.pdf`);

/* ───────────── verzamel ───────────── */
async function collect(client, p) {
  const prev = bron.previous(p);
  const f = dataFile(client.slug, p);
  const old = fs.existsSync(f) ? readJson(f) : {};
  const warnings = [];
  const google = googleConfigured();
  const run = async (label, enabled, fn) => {
    if (!enabled) return old[label]?.bron === "handmatig" ? old[label] : null;
    try {
      return { bron: "automatisch", ...(await fn()) };
    } catch (error) {
      warnings.push(`${label}: ${error.message}`);
      return old[label] ?? null;
    }
  };
  const needGoogle = (key) => {
    if (client[key] && !google)
      warnings.push(`${key}: Google is nog niet gekoppeld (npm run rapport -- koppel)`);
    return Boolean(client[key] && google);
  };
  const data = {
    klant: client.slug,
    periode: p,
    verzameld: new Date().toISOString(),
    zoeken: await run("zoeken", needGoogle("searchConsole"), () =>
      bron.searchConsole(client, p, prev),
    ),
    profiel: await run("profiel", needGoogle("bedrijfsprofiel"), () =>
      bron.businessProfile(client, p, prev),
    ),
    reviews: await run("reviews", needGoogle("bedrijfsprofiel"), () => bron.reviews(client, p)),
    bezoekers: await run("bezoekers", needGoogle("analytics"), () =>
      bron.analytics(client, p, prev),
    ),
    snelheid: await run("snelheid", Boolean(client.website && client.snelheid !== false), () =>
      bron.pageSpeed(client),
    ),
    uptime: await run("uptime", Boolean(client.uptimerobot), () => bron.uptime(client, p)),
    // Wat jij invult; blijft bewaard als je opnieuw verzamelt.
    samenvatting: old.samenvatting ?? "",
    gedaan: old.gedaan ?? [],
    volgende: old.volgende ?? [],
    gesprek: old.gesprek ?? "",
    verstuurd: old.verstuurd ?? null,
    waarschuwingen: warnings,
  };
  writeJson(f, data);
  console.log(`${client.slug} ${p.key}: ${path.relative(root, f)}`);
  for (const w of warnings) console.log(`  ! ${w}`);
  const filled = ["zoeken", "profiel", "reviews", "bezoekers", "snelheid", "uptime"].filter(
    (k) => data[k],
  );
  console.log(`  cijfers: ${filled.join(", ") || "geen"}`);
  if (!data.samenvatting)
    console.log("  → vul nog 'samenvatting', 'gedaan' en 'volgende' in voor je de pdf maakt");
}

/* ───────────── maak ───────────── */
async function make(client, p, { concept, sample } = {}) {
  const f = dataFile(client.slug, p);
  if (!fs.existsSync(f))
    fail(`${client.slug}: eerst verzamelen (npm run rapport -- verzamel ${client.slug})`);
  const data = readJson(f);
  if (!concept && !sample && !data.samenvatting?.trim())
    fail(
      `${client.slug}: vul eerst 'samenvatting' in ${path.relative(root, f)} (of maak een --concept)`,
    );
  fs.mkdirSync(PDF, { recursive: true });
  const out = sample ? path.join(PDF, "voorbeeld.pdf") : pdfFile(client.slug, p);
  await toPdf(renderReport(data, client, { sample: sample || concept }), out);
  console.log(
    `${client.slug} ${p.key}: ${path.relative(root, out)}${concept ? " (concept, met watermerk)" : ""}`,
  );
}

/* ───────────── mail ───────────── */
function mailValues(client, data) {
  const kpis = headline(data).slice(0, 3);
  while (kpis.length < 3) kpis.push({ label: "", waarde: "", d: null });
  const values = {
    ...baseValues(),
    voornaam: client.contact?.voornaam ?? "",
    maand: monthName(data.periode),
    website: client.website.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    samenvatting: data.samenvatting,
    voorbeeldtekst: `${kpis[0].label}: ${typeof kpis[0].waarde === "number" ? new Intl.NumberFormat("nl-BE").format(kpis[0].waarde) : kpis[0].waarde}`,
  };
  kpis.forEach((k, i) => {
    values[`kpi_${i + 1}_label`] = k.label;
    values[`kpi_${i + 1}_waarde`] =
      typeof k.waarde === "number" ? new Intl.NumberFormat("nl-BE").format(k.waarde) : k.waarde;
    values[`kpi_${i + 1}_verschil`] = k.d?.tekst ?? "";
    values[`kpi_${i + 1}_kleur`] = k.d?.richting > 0 ? "#2A3F96" : "#7C818B";
  });
  return values;
}

async function mail(client, p, { send, opnieuw }) {
  const f = dataFile(client.slug, p);
  const pdf = pdfFile(client.slug, p);
  if (!fs.existsSync(f) || !fs.existsSync(pdf))
    fail(`${client.slug}: maak eerst de pdf (npm run rapport -- maak ${client.slug})`);
  const data = readJson(f);
  if (!data.samenvatting?.trim()) fail(`${client.slug}: de samenvatting is leeg`);
  if (!client.contact?.email)
    fail(`${client.slug}: contact.email ontbreekt in rapporten/klanten/${client.slug}.json`);
  if (data.verstuurd && send && !opnieuw)
    fail(
      `${client.slug}: al verstuurd op ${data.verstuurd}. Gebruik --opnieuw om nog eens te sturen.`,
    );

  let template = fs.readFileSync(path.join(templateDir, "10-maandrapport.html"), "utf8");
  if (!client.contact?.voornaam) template = template.replace(", {{voornaam}}.", ".");
  const values = mailValues(client, data);
  // Rijen zonder cijfer weglaten.
  for (let i = 3; i >= 1; i--)
    if (!values[`kpi_${i}_label`])
      template = template.replace(
        new RegExp(`<tr><td style="[^"]*">\\{\\{kpi_${i}_label\\}\\}[\\s\\S]*?</td></tr>`),
        "",
      );
  const html = fill(template, values);
  const subject = `Je maandrapport van ${values.maand}`;
  const to = [client.contact.email, ...(client.contact.cc ?? [])];

  if (!send) {
    const out = path.join(os.tmpdir(), `w3bvision-rapport-${client.slug}-${p.key}.html`);
    fs.writeFileSync(out, html);
    console.log(
      `${client.slug}: voorbeeld van de mail in ${out}\n  aan: ${to.join(", ")}\n  onderwerp: ${subject}\n  bijlage: ${path.relative(root, pdf)}\n  Voeg --send toe om te versturen.`,
    );
    return;
  }
  const id = await sendViaResend({
    to,
    subject,
    html,
    attachments: [{ ...attachment(pdf), filename: `W3BVISION-maandrapport-${p.key}.pdf` }],
    idempotencyKey: `rapport-${client.slug}-${p.key}${opnieuw ? `-${Date.now()}` : ""}`,
  });
  data.verstuurd = new Date().toISOString();
  writeJson(f, data);
  console.log(`${client.slug}: verstuurd naar ${to.join(", ")} (id ${id})`);
}

/* ───────────── start ───────────── */
loadEnv();
const args = parseArgs(process.argv.slice(2));
const [command, which] = args._;
try {
  if (command === "koppel") await connect();
  else if (command === "portaal-koppel")
    await koppelPortaal({ url: args.url, geenBrowser: args.geenBrowser });
  else if (command === "portaal") {
    const p = bron.period(args.maand);
    const lijst = clients(which);
    if (!args.nietVerzamelen) for (const client of lijst) await collect(client, p);
    await zetKlaar(
      lijst,
      p,
      (client) => {
        const f = dataFile(client.slug, p);
        return fs.existsSync(f) ? readJson(f) : null;
      },
      { url: args.url },
    );
  }
  else if (command === "overzicht") await overview();
  else if (command === "voorbeeld") {
    const p = bron.period(args.maand);
    writeJson(path.join(DATA, `voorbeeld-${p.key}.json`), sampleData(p));
    await make(
      { slug: "voorbeeld", naam: "Voorbeeldbedrijf", website: "https://www.voorbeeld.be" },
      p,
      { sample: true },
    );
  } else if (["verzamel", "maak", "mail"].includes(command)) {
    const p = bron.period(args.maand);
    for (const client of clients(which)) {
      if (command === "verzamel") await collect(client, p);
      if (command === "maak") await make(client, p, { concept: args.concept });
      if (command === "mail") await mail(client, p, args);
    }
  } else {
    console.log(
      "Gebruik: npm run rapport -- <koppel|overzicht|verzamel|maak|mail|voorbeeld|portaal-koppel|portaal> [klant|alle] [--maand 2026-11] [--concept] [--send] [--niet-verzamelen]\nUitleg: rapporten/LEESMIJ.md",
    );
  }
} catch (error) {
  fail(error.message);
}
