/**
 * Het maandrapport als concept in het klantenportaal zetten. De klant ziet niets tot W3BVISION het in het
 * portaal naleest en op Publiceren klikt.
 *
 *   npm run rapport -- portaal-koppel            eenmalig: deze computer koppelen (goedkeuren in Beheer)
 *   npm run rapport -- portaal <klant|alle>      cijfers verzamelen en als concept klaarzetten
 *
 * De sleutel staat in rapporten/.portaal.json (in .gitignore). Die mag enkel concepten klaarzetten en de namen
 * en websites van de klanten lezen; ontkoppelen kan in Beheer.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { root } from "../lib/mail.mjs";

export const KOPPELBESTAND = path.join(root, "rapporten", ".portaal.json");
const STANDAARD_URL = "https://w3bvision.pages.dev";

/** Enkel https, of http op deze computer (om lokaal te testen). */
export function portaalUrl(waarde) {
  let url;
  try {
    url = new URL(waarde);
  } catch {
    throw new Error(`ongeldig adres voor het portaal: ${waarde}`);
  }
  const lokaal = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && lokaal))
    throw new Error("het portaal moet via https bereikbaar zijn");
  return url.origin;
}

function leesKoppeling() {
  if (!fs.existsSync(KOPPELBESTAND)) return null;
  try {
    return JSON.parse(fs.readFileSync(KOPPELBESTAND, "utf8"));
  } catch {
    return null;
  }
}

async function vraag(url, pad, { methode = "GET", sleutel, body } = {}) {
  let res;
  try {
    res = await fetch(`${url}/api/portaal/${pad}`, {
      method: methode,
      headers: {
        ...(body ? { "content-type": "application/json" } : {}),
        ...(sleutel ? { authorization: `Bearer ${sleutel}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`het portaal (${url}) is niet bereikbaar`);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401)
    throw new Error(
      "de sleutel werkt niet meer (ingetrokken?). Koppel opnieuw: npm run rapport -- portaal-koppel",
    );
  if (!res.ok && res.status !== 202) {
    const fout = new Error(data.fout ?? `het portaal gaf fout ${res.status}`);
    fout.status = res.status;
    throw fout;
  }
  return { status: res.status, data };
}

function openInBrowser(url) {
  const [cmd, args] =
    process.platform === "win32"
      ? ["cmd", ["/c", "start", "", url.replace(/&/g, "^&")]]
      : process.platform === "darwin"
        ? ["open", [url]]
        : ["xdg-open", [url]];
  try {
    spawn(cmd, args, { stdio: "ignore", detached: true }).unref();
  } catch {
    // Geen browser: de link staat ook in de terminal.
  }
}

const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

/** Eenmalig: vraag een code, laat beheer goedkeuren in het portaal en bewaar de sleutel. */
export async function koppelPortaal({ url: gekozen, geenBrowser } = {}) {
  const url = portaalUrl(gekozen ?? process.env.PORTAAL_URL ?? STANDAARD_URL);
  const naam = os.hostname().slice(0, 60) || "Computer";
  const { data } = await vraag(url, "script/koppel", { methode: "POST", body: { naam } });
  console.log(
    `\nKoppelcode: ${data.code}\n\nOpen deze link, log in als beheer en klik op Toestaan als je dezelfde code ziet:\n  ${data.url}\n`,
  );
  if (!geenBrowser) openInBrowser(data.url);
  process.stdout.write("Wachten op je goedkeuring");
  const tot = data.verloopt * 1000;
  while (Date.now() < tot) {
    await wacht(4000);
    process.stdout.write(".");
    const uit = await vraag(url, "script/koppel/ophalen", {
      methode: "POST",
      body: { apparaat: data.apparaat },
    });
    if (uit.status === 200 && uit.data.sleutel) {
      fs.mkdirSync(path.dirname(KOPPELBESTAND), { recursive: true });
      fs.writeFileSync(
        KOPPELBESTAND,
        JSON.stringify(
          { url, sleutel: uit.data.sleutel, naam, gekoppeld: new Date().toISOString() },
          null,
          2,
        ) + "\n",
        { mode: 0o600 },
      );
      console.log(
        `\nGekoppeld. De sleutel staat in ${path.relative(root, KOPPELBESTAND)} (niet in git).`,
      );
      return;
    }
  }
  throw new Error("de code is verlopen zonder goedkeuring; start opnieuw");
}

const nl = (n, decimalen = 0) =>
  new Intl.NumberFormat("nl-BE", { maximumFractionDigits: decimalen }).format(n);
const kort = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

/** De verzamelde cijfers als tegels voor het portaal (label, waarde, vorige maand, uitleg). */
export function portaalCijfers(data) {
  const out = [];
  const zet = (label, nu, vorige, uitleg) => {
    if (nu === undefined || nu === null) return;
    out.push({
      label: kort(label, 60),
      waarde: typeof nu === "number" ? nl(nu) : String(nu),
      ...(typeof vorige === "number" ? { vorige: nl(vorige) } : {}),
      ...(uitleg ? { uitleg: kort(uitleg, 160) } : {}),
    });
  };
  const { zoeken: z, profiel: pr, bezoekers: b, reviews: rv, snelheid: sn, uptime: up } = data;
  if (b) zet("Bezoekers op je site", b.bezoekers, b.vorige?.bezoekers);
  if (z) zet("Klikken uit Google", z.klikken, z.vorige?.klikken);
  if (z) zet("Keer gezien in Google", z.weergaven, z.vorige?.weergaven);
  if (pr) zet("Oproepen via je Google-profiel", pr.oproepen, pr.vorige?.oproepen);
  if (pr) zet("Routeverzoeken", pr.routes, pr.vorige?.routes);
  if (pr) zet("Websiteklikken via je profiel", pr.websiteklikken, pr.vorige?.websiteklikken);
  if (rv)
    zet(
      "Nieuwe reviews",
      rv.nieuw,
      undefined,
      rv.totaal ? `Gemiddeld ${nl(rv.gemiddelde, 1)} sterren op ${nl(rv.totaal)} reviews` : null,
    );
  for (const g of z?.gevolgd?.slice(0, 4) ?? [])
    zet(
      `“${g.zoekopdracht}” in Google`,
      `Plaats ${nl(g.positie, 1)}`,
      undefined,
      typeof g.vorige === "number" ? `Vorige maand: plaats ${nl(g.vorige, 1)}` : null,
    );
  if (sn?.mobiel)
    zet(
      "Snelheid op gsm",
      `${sn.mobiel.score}/100`,
      undefined,
      sn.mobiel.lcp ? `Hoofdinhoud zichtbaar na ${sn.mobiel.lcp}` : null,
    );
  if (up)
    zet(
      "Online",
      `${nl(up.procent, 2)}%`,
      undefined,
      up.storingen
        ? `${up.storingen} ${up.storingen === 1 ? "storing" : "storingen"}, ${nl(up.minutenOffline)} minuten offline`
        : "Geen storingen",
    );
  return out.slice(0, 24);
}

/** Extra context voor de AI-samenvatting: de zoekopdrachten die het meest opleverden. */
function aantekeningen(data) {
  const top = data.zoeken?.zoekopdrachten?.slice(0, 5) ?? [];
  if (!top.length) return "";
  return `Zoekopdrachten met de meeste klikken: ${top
    .map((q) => `"${q.zoekopdracht}" (${nl(q.klikken)} klikken, plaats ${nl(q.positie, 1)})`)
    .join("; ")}`;
}

const host = (website) => {
  try {
    return new URL(website).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
};

/** De klant in het portaal: via "portaal" (id of naam) in rapporten/klanten/, anders via de website. */
export function zoekPortaalKlant(client, klanten) {
  if (client.portaal) {
    const k = klanten.find(
      (x) => x.id === client.portaal || x.naam.toLowerCase() === String(client.portaal).toLowerCase(),
    );
    return k ?? null;
  }
  const h = host(client.website ?? "");
  const opWebsite = h ? klanten.filter((x) => x.website && host(x.website) === h) : [];
  if (opWebsite.length === 1) return opWebsite[0];
  const opNaam = klanten.filter((x) => x.naam.toLowerCase() === (client.naam ?? "").toLowerCase());
  return opNaam.length === 1 ? opNaam[0] : null;
}

/** Zet per klant het rapport van maand p als concept klaar. `data(client)` geeft de verzamelde cijfers. */
export async function zetKlaar(clients, p, data, { url: gekozen } = {}) {
  const koppeling = leesKoppeling();
  if (!koppeling?.sleutel)
    throw new Error("deze computer is nog niet gekoppeld: npm run rapport -- portaal-koppel");
  const url = portaalUrl(gekozen ?? koppeling.url);
  const { data: lijst } = await vraag(url, "script/klanten", { sleutel: koppeling.sleutel });
  let klaar = 0;
  for (const client of clients) {
    const k = zoekPortaalKlant(client, lijst.klanten);
    if (!k) {
      console.log(
        `${client.slug}: niet gevonden in het portaal. Zet "portaal": "<naam van de klant in het portaal>" in rapporten/klanten/${client.slug}.json\n  klanten in het portaal: ${lijst.klanten.map((x) => x.naam).join(", ") || "geen"}`,
      );
      continue;
    }
    const d = data(client);
    const cijfers = d ? portaalCijfers(d) : [];
    if (!cijfers.length) {
      console.log(`${client.slug}: geen cijfers voor ${p.key}, niets klaargezet`);
      continue;
    }
    try {
      const { data: uit } = await vraag(url, "script/rapporten", {
        methode: "POST",
        sleutel: koppeling.sleutel,
        body: {
          klant: k.id,
          maand: p.key,
          cijfers,
          gedaan: (d.gedaan ?? []).filter(Boolean).slice(0, 12),
          volgende: (d.volgende ?? []).filter(Boolean).slice(0, 12),
          aantekeningen: aantekeningen(d),
        },
      });
      klaar++;
      console.log(
        `${client.slug} → ${uit.klant} ${p.key}: ${uit.nieuw ? "concept klaargezet" : "concept bijgewerkt"} (${cijfers.length} cijfers${uit.samenvatting ? ", samenvatting door AI" : ""})`,
      );
      if (uit.aiFout) console.log(`  ! samenvatting: ${uit.aiFout}`);
    } catch (error) {
      console.log(`${client.slug}: ${error.message}`);
    }
  }
  if (klaar) console.log(`\nLees ze na en publiceer in Beheer: ${url}/portaal/beheer`);
}
