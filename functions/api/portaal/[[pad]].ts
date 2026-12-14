/**
 * Cloudflare Pages Function: de API van het klantenportaal, alles onder /api/portaal/.
 * Database, inloggen, opslag en mail staan in lib/portaal/server.ts; de schermen in components/portaal/.
 *
 * Rechten: een klant (rol eigenaar of lid) ziet enkel de gegevens van zijn eigen bedrijf. Beheer (W3BVISION)
 * ziet alle klanten en kiest er één met ?klant=<id>. Wijzigingen met een sessiecookie moeten van de site zelf
 * komen (Origin). Het rapportscript koppel je in Beheer; zijn eigen sleutel mag enkel conceptrapporten
 * klaarzetten en de klantenlijst lezen (zie "Rapportscript" hieronder). Facturen kunnen uit Billit komen
 * (lib/portaal/billit.ts); Billit meldt wijzigingen op billit/melding met een handtekening.
 */
import {
  AANVRAAG_SOORTEN,
  AANVRAAG_STATUSSEN,
  FACTUUR_STATUSSEN,
  MIJLPAAL_STATUSSEN,
  PRIORITEITEN,
  PROJECT_STATUSSEN,
  type AanvraagStatus,
  type Bestand,
  type Cijfer,
} from "../../../lib/portaal/types";
import {
  HttpError,
  actieveKoppelingen,
  alle,
  beperk,
  bewaarBestand,
  controleerBestand,
  controleerCode,
  controleerTweestaps,
  datum,
  een,
  emailAdres,
  fout,
  haalBestand,
  haalKoppelingOp,
  heeftTweestaps,
  huidigeGebruiker,
  isBeheerAdres,
  json,
  keurKoppelingGoed,
  keuze,
  klantAdressen,
  leesJson,
  maakCode,
  maakSessie,
  nieuwId,
  nu,
  portaalMail,
  ruimLogOp,
  schoonKoppelCode,
  schrijfLog,
  scriptVanVerzoek,
  sluitAlleSessies,
  sluitSessie,
  startKoppeling,
  startTweestaps,
  telPoging,
  teamAdres,
  tekst,
  trekKoppelingIn,
  verbruikCode,
  verstuur,
  voer,
  wachtendeKoppeling,
  webadres,
  wisBestand,
  wisCookie,
  zorgVoorSchema,
  type Env,
  type Gebruiker,
  type Row,
} from "../../../lib/portaal/server";
import { aiAan, analyseerAanvraag, rapportSamenvatting } from "../../../lib/portaal/ai";
import {
  billitAan,
  billitOverzicht,
  echteMelding,
  haalFacturenOp,
  koppelPartij,
  verwerkMelding,
  werkBijIndienOud,
  zetAutomatisch,
} from "../../../lib/portaal/billit";
import {
  extraNamen,
  leesKeuze,
  pakketTekst,
  pakketVolledig,
  schoonKeuze,
} from "../../../lib/portaal/pakket";

interface Context {
  request: Request;
  env: Env;
  params: { pad?: string | string[] };
  waitUntil(promise: Promise<unknown>): void;
}

interface Req {
  request: Request;
  env: Env;
  url: URL;
  params: Record<string, string>;
  user: Gebruiker;
  /** Enkel bij routes van het rapportscript: welke koppeling. */
  script?: { id: string; naam: string };
  later(promise: Promise<unknown>): void;
}
type Handler = (r: Req) => Promise<Response>;
/**
 * apparaat: koppelen zonder sessie of sleutel; script: met de sleutel van een koppeling;
 * webhook: meldingen van Billit, gecontroleerd met hun handtekening.
 */
type Toegang = "publiek" | "ingelogd" | "beheer" | "apparaat" | "script" | "webhook";

/* ───────────── Hulpjes ───────────── */
const isBeheer = (r: Req) => r.user.rol === "beheer";
const vandaag = () => new Date().toISOString().slice(0, 10);
const devModus = (r: { env: Env; url: URL }) =>
  r.env.PORTAAL_DEV === "1" && ["localhost", "127.0.0.1"].includes(r.url.hostname);

/** De klant waarover het gaat: de eigen klant, of voor beheer ?klant=<id>. */
async function klantVan(r: Req): Promise<string> {
  if (!isBeheer(r)) {
    if (!r.user.klant_id) throw fout(403, "Geen klant gekoppeld aan dit account.");
    return r.user.klant_id;
  }
  const id = r.url.searchParams.get("klant");
  if (!id) throw fout(400, "Kies eerst een klant.");
  if (!(await een(r.env, "SELECT id FROM klanten WHERE id = ?", id)))
    throw fout(404, "Klant niet gevonden.");
  return id;
}

/** Een rij van een klant; een andere klant krijgt 404 (niet: bestaat wel maar mag niet). */
async function rijVan(r: Req, sql: string, id: string): Promise<Row & { klant_id: string }> {
  const rij = await een<Row & { klant_id: string }>(r.env, sql, id);
  if (!rij || (!isBeheer(r) && rij.klant_id !== r.user.klant_id)) throw fout(404, "Niet gevonden.");
  return rij;
}

async function klantNaam(r: Req, klantId: string) {
  return (
    (await een<{ naam: string }>(r.env, "SELECT naam FROM klanten WHERE id = ?", klantId))?.naam ??
    ""
  );
}

/** Stuurt een melding naar de klant (gebruikers met meldingen aan), na het antwoord. */
function meldKlant(r: Req, klantId: string, onderwerp: string, alineas: string[], pad: string) {
  r.later(
    klantAdressen(r.env, klantId).then((aan) => {
      const mail = portaalMail(r.env, { titel: onderwerp, alineas, pad });
      return verstuur(r.env, { aan, onderwerp, ...mail });
    }),
  );
}
/** Stuurt een melding naar het team van W3BVISION. */
function meldTeam(r: Req, onderwerp: string, alineas: string[], pad: string) {
  const mail = portaalMail(r.env, { titel: onderwerp, alineas, pad });
  r.later(
    verstuur(r.env, { aan: [teamAdres(r.env)], onderwerp, antwoordAan: r.user.email, ...mail }),
  );
}

const naamVan = (u: Gebruiker) => u.naam || u.email;

/** Euro's als tekst (1.234,50 of 1234.5) naar centen. */
function centen(value: unknown): number {
  const raw = String(value ?? "")
    .trim()
    .replace(/[€\s]/g, "");
  const normal = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
  const getal = Number(normal);
  if (!raw || !Number.isFinite(getal) || getal < 0 || getal > 10_000_000)
    throw fout(400, "Ongeldig bedrag.");
  return Math.round(getal * 100);
}

/** Multipart-formulier, met een bovengrens voor de totale grootte. */
async function leesFormulier(request: Request) {
  const lengte = Number(request.headers.get("content-length") ?? 0);
  if (lengte > 60 * 1024 * 1024) throw fout(413, "Te groot: hoogstens 60 MB per keer.");
  try {
    return await request.formData();
  } catch {
    throw fout(400, "Ongeldig formulier.");
  }
}
const bestandenUit = (form: FormData, veld: string, max: number) => {
  const files = form.getAll(veld).filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > max) throw fout(400, `Hoogstens ${max} bestanden per keer.`);
  return files;
};

/** Bewaart bestanden (eerst allemaal controleren, dan opslaan) en geeft de ids terug. */
async function slaOp(
  r: Req,
  klantId: string,
  files: File[],
  extra: { soort: string; aanvraagId?: string | null; berichtId?: string | null },
) {
  const gecontroleerd = files.map((f) => ({ f, ...controleerBestand(f) }));
  const ids: string[] = [];
  for (const { f, naam, type } of gecontroleerd) {
    const id = nieuwId();
    const sleutel = `${klantId}/${id}`;
    await bewaarBestand(r.env, sleutel, await f.arrayBuffer(), type);
    await voer(
      r.env,
      `INSERT INTO bestanden (id, klant_id, auteur_id, naam, grootte, type, sleutel, soort, aanvraag_id, bericht_id, aangemaakt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      klantId,
      r.user.id.startsWith("script") ? null : r.user.id,
      naam,
      f.size,
      type,
      sleutel,
      extra.soort,
      extra.aanvraagId ?? null,
      extra.berichtId ?? null,
      nu(),
    );
    ids.push(id);
  }
  return ids;
}

async function wisBestandRij(r: Req, id: string | null | undefined) {
  if (!id) return;
  const rij = await een<{ sleutel: string }>(
    r.env,
    "SELECT sleutel FROM bestanden WHERE id = ?",
    id,
  );
  if (rij) await wisBestand(r.env, rij.sleutel);
  await voer(r.env, "DELETE FROM bestanden WHERE id = ?", id);
}

/* ───────────── Omzetten naar de vorm van lib/portaal/types.ts ───────────── */
const BESTAND_SQL = `SELECT b.*, g.naam AS auteur_naam, g.email AS auteur_email, g.rol AS auteur_rol
  FROM bestanden b LEFT JOIN gebruikers g ON g.id = b.auteur_id`;
function bestand(r: Req, b: Row): Bestand {
  const vanTeam = !b.auteur_id || b.auteur_rol === "beheer";
  return {
    id: String(b.id),
    naam: String(b.naam),
    grootte: Number(b.grootte),
    type: String(b.type),
    soort: b.soort as Bestand["soort"],
    auteur: vanTeam ? "W3BVISION" : ((b.auteur_naam || b.auteur_email || null) as string | null),
    vanTeam,
    aanvraagId: (b.aanvraag_id as string) ?? null,
    aangemaakt: String(b.aangemaakt),
    magWissen: isBeheer(r) || (b.soort === "gedeeld" && b.auteur_id === r.user.id),
  };
}
const project = (p: Row, mijlpalen: Row[]) => ({
  id: p.id,
  titel: p.titel,
  omschrijving: p.omschrijving ?? null,
  status: p.status,
  start: p.start ?? null,
  deadline: p.deadline ?? null,
  mijlpalen: mijlpalen
    .filter((m) => m.project_id === p.id)
    .map((m) => ({
      id: m.id,
      titel: m.titel,
      status: m.status,
      deadline: m.deadline ?? null,
      klaarOp: m.klaar_op ?? null,
      volgorde: m.volgorde,
    })),
});
const update = (u: Row) => ({
  id: u.id,
  projectId: u.project_id ?? null,
  titel: u.titel,
  tekst: u.tekst ?? null,
  auteur: (u.auteur_naam as string) || "W3BVISION",
  aangemaakt: u.aangemaakt,
});
function cijfers(value: unknown): Cijfer[] {
  try {
    const lijst = JSON.parse(String(value ?? "[]"));
    return Array.isArray(lijst) ? lijst : [];
  } catch {
    return [];
  }
}
/** Een lijst regels (JSON) uit de database. */
function regels(value: unknown): string[] {
  try {
    const lijst = JSON.parse(String(value ?? "[]"));
    return Array.isArray(lijst) ? lijst.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const rapport = (x: Row) => ({
  id: x.id,
  maand: x.maand,
  status: x.status === "concept" ? "concept" : "gepubliceerd",
  samenvatting: x.samenvatting ?? null,
  cijfers: cijfers(x.cijfers),
  gedaan: regels(x.gedaan),
  volgende: regels(x.volgende),
  bron: x.bron ?? null,
  bestandId: x.bestand_id ?? null,
  aangemaakt: x.aangemaakt,
});
const aanvraag = (a: Row) => ({
  id: a.id,
  nummer: a.nummer,
  titel: a.titel,
  soort: a.soort,
  prioriteit: a.prioriteit,
  status: a.status,
  aangemaakt: a.aangemaakt,
  bijgewerkt: a.bijgewerkt,
  berichten: Number(a.berichten ?? 0),
  ...(a.klant_naam ? { klant: a.klant_naam, klantId: a.klant_id } : {}),
});
const factuur = (f: Row) => ({
  id: f.id,
  nummer: f.nummer,
  omschrijving: f.omschrijving ?? null,
  datum: f.datum,
  vervaldag: f.vervaldag ?? null,
  bedrag: Number(f.bedrag),
  status: f.status,
  vervallen: f.status === "open" && !!f.vervaldag && String(f.vervaldag) < vandaag(),
  betaaldOp: f.betaald_op ?? null,
  mededeling: f.mededeling ?? null,
  bestandId: f.bestand_id ?? null,
  uitBillit: f.bron === "billit",
});
const klant = (k: Row, metNotities: boolean) => {
  const keuze = leesKeuze(k.pakket_keuze);
  return {
    id: k.id,
    naam: k.naam,
    website: k.website ?? null,
    pakket: k.pakket ?? null,
    extras: extraNamen(keuze),
    ...(metNotities ? { notities: k.notities ?? null, keuze } : {}),
    actief: k.actief === 1,
  };
};

/** Pakket uit de keuzelijsten (de server maakt de tekst zelf) of, bij oudere aanroepen, als vrije tekst. */
function pakketUit(body: Record<string, unknown>) {
  if (body.keuze !== undefined) {
    const keuze = schoonKeuze(body.keuze);
    return { pakket: pakketTekst(keuze), keuze: JSON.stringify(keuze) };
  }
  return { pakket: tekst(body.pakket, 80) || null, keuze: null };
}

/* ───────────── Inloggen ───────────── */
const GEBRUIKER_SQL = `SELECT g.id, g.klant_id, g.email, g.naam, g.rol, g.meldingen FROM gebruikers g
  LEFT JOIN klanten k ON k.id = g.klant_id WHERE g.email = ? AND (g.rol = 'beheer' OR k.actief = 1)`;

async function loginCode(r: Req) {
  const body = await leesJson(r.request, 2000);
  const email = emailAdres(body.email);
  const ip = r.request.headers.get("cf-connecting-ip") ?? "lokaal";
  await beperk(r.env, `code:ip:${ip}`, 20, 3600);
  await beperk(r.env, `code:ip:dag:${ip}`, 60, 86400);
  await beperk(r.env, `code:mail:${email}`, 5, 3600);
  await beperk(r.env, `code:mail:dag:${email}`, 10, 86400);

  let gebruiker = await een<Gebruiker>(r.env, GEBRUIKER_SQL, email);
  // Een oud beheeradres dat niet meer in ADMIN_EMAILS staat, krijgt geen code meer.
  if (gebruiker?.rol === "beheer" && !isBeheerAdres(r.env, email)) gebruiker = null;
  if (!gebruiker && isBeheerAdres(r.env, email)) {
    await voer(
      r.env,
      "INSERT INTO gebruikers (id, klant_id, email, naam, rol, meldingen, aangemaakt) VALUES (?, NULL, ?, NULL, 'beheer', 1, ?) ON CONFLICT (email) DO UPDATE SET rol = 'beheer', klant_id = NULL",
      nieuwId(),
      email,
      nu(),
    );
    gebruiker = await een<Gebruiker>(r.env, GEBRUIKER_SQL, email);
  }
  // Hetzelfde antwoord, of het adres nu bekend is of niet.
  if (!gebruiker) return json({ ok: true });
  const code = await maakCode(r.env, email);
  const mail = portaalMail(r.env, {
    titel: "Je inlogcode voor het klantenportaal",
    alineas: [
      "Vul deze code in op de inlogpagina. Hij is 10 minuten geldig en werkt één keer.",
      "Geef deze code aan niemand door. W3BVISION vraagt je er nooit naar, ook niet per telefoon of mail.",
      "Heb je niet geprobeerd in te loggen? Dan mag je deze mail gewoon negeren.",
    ],
    groot: `${code.slice(0, 3)} ${code.slice(3)}`,
  });
  // Geen code in het onderwerp: dat staat vaak leesbaar op een vergrendeld scherm.
  r.later(
    verstuur(r.env, { aan: [email], onderwerp: "Je inlogcode voor het klantenportaal", ...mail }),
  );
  r.later(
    schrijfLog(r.env, {
      gebruiker,
      klantId: gebruiker.klant_id,
      actie: "Inlogcode gevraagd",
      request: r.request,
    }),
  );
  return json({ ok: true, ...(devModus(r) ? { devCode: code } : {}) });
}

async function loginVerifieer(r: Req) {
  const body = await leesJson(r.request, 2000);
  const email = emailAdres(body.email);
  const code = String(body.code ?? "").replace(/\D/g, "");
  if (code.length !== 6) throw fout(400, "De code heeft zes cijfers.");
  const app = String(body.app ?? "").replace(/\D/g, "");
  const ip = r.request.headers.get("cf-connecting-ip") ?? "lokaal";
  await beperk(r.env, `verifieer:ip:${ip}`, 40, 3600);
  const rij = await een<Gebruiker>(r.env, GEBRUIKER_SQL, email);
  const gebruiker = rij?.rol === "beheer" && !isBeheerAdres(r.env, email) ? null : rij;
  const log = (actie: string) =>
    gebruiker &&
    r.later(
      schrijfLog(r.env, { gebruiker, klantId: gebruiker.klant_id, actie, request: r.request }),
    );
  try {
    // Nog niet verbruiken: met tweestapsverificatie volgt eerst de code uit de app.
    await controleerCode(r.env, email, code, false);
  } catch (e) {
    log("Foute inlogcode");
    throw e;
  }
  if (!gebruiker)
    throw fout(400, "Deze code klopt niet of is verlopen. Vraag een nieuwe code aan.");
  if (await heeftTweestaps(r.env, gebruiker.id)) {
    if (!app) return json({ tweedeStap: true });
    if (!(await controleerTweestaps(r.env, gebruiker.id, app, true))) {
      // Telt mee voor de mailcode: na drie fouten moet er een nieuwe code komen.
      await telPoging(r.env, email);
      log("Foute code uit de app");
      throw fout(400, "De code uit je app klopt niet. Wacht op de volgende code en probeer opnieuw.");
    }
  }
  await verbruikCode(r.env, email);
  const cookie = await maakSessie(r.env, gebruiker.id, r.url.protocol === "https:", gebruiker.rol);
  log("Ingelogd");
  r.later(ruimLogOp(r.env));
  return json({ ok: true }, 200, { "Set-Cookie": cookie });
}

/** Is er een geldige sessie? Zonder 401, zodat de inlogpagina geen fout in de console geeft. */
async function sessie(r: Req) {
  return json({ ingelogd: !!(await huidigeGebruiker(r.env, r.request)) });
}

async function uitloggen(r: Req) {
  await sluitSessie(r.env, r.request);
  return json({ ok: true }, 200, { "Set-Cookie": wisCookie(r.url.protocol === "https:") });
}

/** Sluit alle sessies van deze gebruiker, op elk toestel (ook deze). */
async function uitloggenOveral(r: Req) {
  if (r.user.id === "script") throw fout(400, "Niet voor scripts.");
  await sluitAlleSessies(r.env, r.user.id);
  return json({ ok: true }, 200, { "Set-Cookie": wisCookie(r.url.protocol === "https:") });
}

/* ───────────── Tweestapsverificatie (beheer) ───────────── */
async function tweestapsStart(r: Req) {
  if (r.user.id === "script") throw fout(400, "Niet voor scripts.");
  if (await heeftTweestaps(r.env, r.user.id))
    throw fout(409, "Tweestapsverificatie staat al aan. Zet ze eerst uit om opnieuw te beginnen.");
  const geheim = await startTweestaps(r.env, r.user.id);
  const label = encodeURIComponent(`W3BVISION portaal:${r.user.email}`);
  return json({
    geheim,
    uri: `otpauth://totp/${label}?secret=${geheim}&issuer=W3BVISION&algorithm=SHA1&digits=6&period=30`,
  });
}
async function tweestapsBevestig(r: Req) {
  const body = await leesJson(r.request, 500);
  await beperk(r.env, `tweestaps:${r.user.id}`, 10, 3600);
  const code = String(body.code ?? "").replace(/\D/g, "");
  if (!(await controleerTweestaps(r.env, r.user.id, code, false)))
    throw fout(400, "Die code klopt niet. Kijk of de tijd op je gsm juist staat en probeer de volgende code.");
  await voer(r.env, "UPDATE tweestaps SET actief = 1 WHERE gebruiker_id = ?", r.user.id);
  // Andere toestellen moeten opnieuw inloggen, nu met de app.
  await sluitAlleSessies(r.env, r.user.id, r.request);
  return json({ ok: true });
}
async function tweestapsUit(r: Req) {
  const body = await leesJson(r.request, 500);
  await beperk(r.env, `tweestaps:${r.user.id}`, 10, 3600);
  const code = String(body.code ?? "").replace(/\D/g, "");
  if (!(await controleerTweestaps(r.env, r.user.id, code, true)))
    throw fout(400, "Die code klopt niet of werd al gebruikt. Wacht op de volgende code in je app.");
  await voer(r.env, "DELETE FROM tweestaps WHERE gebruiker_id = ?", r.user.id);
  return json({ ok: true });
}

/* ───────────── Logboek (beheer) ───────────── */
async function logboek(r: Req) {
  const klant = r.url.searchParams.get("klant");
  const rijen = await alle(
    r.env,
    `SELECT l.moment, l.wie, l.actie, l.details, l.bron, l.klant_id, k.naam AS klant_naam
     FROM logboek l LEFT JOIN klanten k ON k.id = l.klant_id
     ${klant ? "WHERE l.klant_id = ?" : ""} ORDER BY l.moment DESC LIMIT 200`,
    ...(klant ? [klant] : []),
  );
  return json({
    regels: rijen.map((l) => ({
      moment: l.moment,
      wie: l.wie ?? "onbekend",
      actie: l.actie,
      details: l.details ?? null,
      bron: l.bron ?? null,
      klant: l.klant_naam ?? null,
    })),
  });
}

/* ───────────── Ik en overzicht ───────────── */
async function ik(r: Req) {
  const k = r.user.klant_id
    ? await een(r.env, "SELECT * FROM klanten WHERE id = ?", r.user.klant_id)
    : null;
  const klanten = isBeheer(r)
    ? await alle<{ id: string; naam: string }>(
        r.env,
        "SELECT id, naam FROM klanten WHERE actief = 1 ORDER BY naam",
      )
    : [];
  return json({
    gebruiker: {
      id: r.user.id,
      email: r.user.email,
      naam: r.user.naam,
      rol: r.user.rol,
      meldingen: r.user.meldingen === 1,
    },
    klant: k ? klant(k, false) : null,
    klanten,
    betaling: r.env.PORTAAL_IBAN
      ? { iban: r.env.PORTAAL_IBAN, begunstigde: r.env.PORTAAL_BEGUNSTIGDE || "W3BVISION" }
      : null,
    ai: isBeheer(r) && aiAan(r.env),
    tweestaps: isBeheer(r) && r.user.id !== "script" ? await heeftTweestaps(r.env, r.user.id) : false,
  });
}

async function wijzigIk(r: Req) {
  const body = await leesJson(r.request, 2000);
  if ("naam" in body)
    await voer(
      r.env,
      "UPDATE gebruikers SET naam = ? WHERE id = ?",
      tekst(body.naam, 80) || null,
      r.user.id,
    );
  if ("meldingen" in body)
    await voer(
      r.env,
      "UPDATE gebruikers SET meldingen = ? WHERE id = ?",
      body.meldingen ? 1 : 0,
      r.user.id,
    );
  return json({ ok: true });
}

async function overzicht(r: Req) {
  const klantId = await klantVan(r);
  const k = await een(r.env, "SELECT * FROM klanten WHERE id = ?", klantId);
  const projecten = await alle(
    r.env,
    "SELECT * FROM projecten WHERE klant_id = ? AND status != 'opgeleverd' ORDER BY aangemaakt DESC",
    klantId,
  );
  const mijlpalen = await alle(
    r.env,
    "SELECT m.* FROM mijlpalen m JOIN projecten p ON p.id = m.project_id WHERE p.klant_id = ? ORDER BY m.volgorde",
    klantId,
  );
  const openAanvragen = await alle(
    r.env,
    `SELECT a.*, (SELECT COUNT(*) FROM berichten b WHERE b.aanvraag_id = a.id) AS berichten FROM aanvragen a
     WHERE a.klant_id = ? AND a.status != 'klaar' ORDER BY a.bijgewerkt DESC`,
    klantId,
  );
  const laatste = await een(
    r.env,
    "SELECT * FROM rapporten WHERE klant_id = ? AND status = 'gepubliceerd' ORDER BY maand DESC LIMIT 1",
    klantId,
  );
  const facturen = await alle<{ bedrag: number; vervaldag: string | null }>(
    r.env,
    "SELECT bedrag, vervaldag FROM facturen WHERE klant_id = ? AND status = 'open'",
    klantId,
  );
  const updates = await alle(
    r.env,
    "SELECT u.*, g.naam AS auteur_naam FROM updates u LEFT JOIN gebruikers g ON g.id = u.auteur_id WHERE u.klant_id = ? ORDER BY u.aangemaakt DESC LIMIT 5",
    klantId,
  );
  const bestanden = await alle(
    r.env,
    `${BESTAND_SQL} WHERE b.klant_id = ? AND b.soort = 'gedeeld' ORDER BY b.aangemaakt DESC LIMIT 4`,
    klantId,
  );

  return json({
    klant: klant(k!, isBeheer(r)),
    projecten: projecten.map((p) => {
      const pr = project(p, mijlpalen);
      return {
        ...pr,
        klaar: pr.mijlpalen.filter((m) => m.status === "klaar").length,
        totaal: pr.mijlpalen.length,
        volgende: pr.mijlpalen.find((m) => m.status !== "klaar") ?? null,
      };
    }),
    aanvragen: { open: openAanvragen.length, recent: openAanvragen.slice(0, 3).map(aanvraag) },
    rapport: laatste ? rapport(laatste) : null,
    facturen: {
      open: facturen.length,
      bedrag: facturen.reduce((s, f) => s + Number(f.bedrag), 0),
      vervallen: facturen.filter((f) => f.vervaldag && f.vervaldag < vandaag()).length,
    },
    updates: updates.map(update),
    bestanden: bestanden.map((b) => bestand(r, b)),
  });
}

/* ───────────── Projecten, mijlpalen en updates ───────────── */
const STANDAARD_FASEN = [
  "Kennismaking en plan",
  "Ontwerp",
  "Bouw",
  "Testen en feedback",
  "Lancering",
];

async function projecten(r: Req) {
  const klantId = await klantVan(r);
  const rijen = await alle(
    r.env,
    "SELECT * FROM projecten WHERE klant_id = ? ORDER BY CASE status WHEN 'bezig' THEN 0 WHEN 'gepland' THEN 1 WHEN 'gepauzeerd' THEN 2 ELSE 3 END, aangemaakt DESC",
    klantId,
  );
  const mijlpalen = await alle(
    r.env,
    "SELECT m.* FROM mijlpalen m JOIN projecten p ON p.id = m.project_id WHERE p.klant_id = ? ORDER BY m.volgorde",
    klantId,
  );
  const updates = await alle(
    r.env,
    "SELECT u.*, g.naam AS auteur_naam FROM updates u LEFT JOIN gebruikers g ON g.id = u.auteur_id WHERE u.klant_id = ? ORDER BY u.aangemaakt DESC LIMIT 60",
    klantId,
  );
  return json({ projecten: rijen.map((p) => project(p, mijlpalen)), updates: updates.map(update) });
}

async function nieuwProject(r: Req) {
  const klantId = await klantVan(r);
  const body = await leesJson(r.request);
  const id = nieuwId();
  await voer(
    r.env,
    "INSERT INTO projecten (id, klant_id, titel, omschrijving, status, start, deadline, aangemaakt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    id,
    klantId,
    tekst(body.titel, 120, true, "De titel"),
    tekst(body.omschrijving, 2000) || null,
    keuze(body.status, PROJECT_STATUSSEN, "bezig"),
    datum(body.start),
    datum(body.deadline),
    nu(),
  );
  if (body.standaardFasen) {
    for (const [i, titel] of STANDAARD_FASEN.entries())
      await voer(
        r.env,
        "INSERT INTO mijlpalen (id, project_id, titel, status, volgorde) VALUES (?, ?, ?, ?, ?)",
        nieuwId(),
        id,
        titel,
        i === 0 ? "bezig" : "gepland",
        i,
      );
  }
  return json({ id }, 201);
}

async function wijzigProject(r: Req) {
  const p = await rijVan(r, "SELECT * FROM projecten WHERE id = ?", r.params.id);
  const body = await leesJson(r.request);
  await voer(
    r.env,
    "UPDATE projecten SET titel = ?, omschrijving = ?, status = ?, start = ?, deadline = ? WHERE id = ?",
    "titel" in body ? tekst(body.titel, 120, true, "De titel") : p.titel,
    "omschrijving" in body ? tekst(body.omschrijving, 2000) || null : p.omschrijving,
    "status" in body ? keuze(body.status, PROJECT_STATUSSEN) : p.status,
    "start" in body ? datum(body.start) : p.start,
    "deadline" in body ? datum(body.deadline) : p.deadline,
    p.id,
  );
  if (body.status === "opgeleverd" && p.status !== "opgeleverd")
    meldKlant(
      r,
      p.klant_id,
      `Opgeleverd: ${p.titel}`,
      [`Je project "${p.titel}" is opgeleverd. Bedankt voor de fijne samenwerking!`],
      "/portaal/project",
    );
  return json({ ok: true });
}

async function wisProject(r: Req) {
  const p = await rijVan(r, "SELECT * FROM projecten WHERE id = ?", r.params.id);
  await voer(r.env, "DELETE FROM mijlpalen WHERE project_id = ?", p.id);
  await voer(r.env, "UPDATE updates SET project_id = NULL WHERE project_id = ?", p.id);
  await voer(r.env, "DELETE FROM projecten WHERE id = ?", p.id);
  return json({ ok: true });
}

async function nieuweMijlpaal(r: Req) {
  const p = await rijVan(r, "SELECT * FROM projecten WHERE id = ?", r.params.id);
  const body = await leesJson(r.request);
  const max = await een<{ v: number | null }>(
    r.env,
    "SELECT MAX(volgorde) AS v FROM mijlpalen WHERE project_id = ?",
    p.id,
  );
  const id = nieuwId();
  await voer(
    r.env,
    "INSERT INTO mijlpalen (id, project_id, titel, status, deadline, volgorde) VALUES (?, ?, ?, 'gepland', ?, ?)",
    id,
    p.id,
    tekst(body.titel, 120, true, "De titel"),
    datum(body.deadline),
    (max?.v ?? -1) + 1,
  );
  return json({ id }, 201);
}

async function mijlpaalMetKlant(r: Req) {
  return rijVan(
    r,
    "SELECT m.*, p.klant_id, p.titel AS project_titel FROM mijlpalen m JOIN projecten p ON p.id = m.project_id WHERE m.id = ?",
    r.params.id,
  );
}

async function wijzigMijlpaal(r: Req) {
  const m = await mijlpaalMetKlant(r);
  const body = await leesJson(r.request);
  const status = "status" in body ? keuze(body.status, MIJLPAAL_STATUSSEN) : (m.status as string);
  await voer(
    r.env,
    "UPDATE mijlpalen SET titel = ?, status = ?, deadline = ?, volgorde = ?, klaar_op = ? WHERE id = ?",
    "titel" in body ? tekst(body.titel, 120, true, "De titel") : m.titel,
    status,
    "deadline" in body ? datum(body.deadline) : m.deadline,
    typeof body.volgorde === "number" ? Math.max(0, Math.floor(body.volgorde)) : m.volgorde,
    status === "klaar" ? ((m.klaar_op as string) ?? vandaag()) : null,
    m.id,
  );
  if (status === "klaar" && m.status !== "klaar")
    meldKlant(
      r,
      m.klant_id,
      `Mijlpaal bereikt: ${m.titel}`,
      [`In je project "${m.project_titel}" is de stap "${m.titel}" afgerond.`],
      "/portaal/project",
    );
  return json({ ok: true });
}

async function wisMijlpaal(r: Req) {
  const m = await mijlpaalMetKlant(r);
  await voer(r.env, "DELETE FROM mijlpalen WHERE id = ?", m.id);
  return json({ ok: true });
}

async function nieuweUpdate(r: Req) {
  const klantId = await klantVan(r);
  const body = await leesJson(r.request);
  const projectId = typeof body.projectId === "string" && body.projectId ? body.projectId : null;
  if (
    projectId &&
    !(await een(
      r.env,
      "SELECT id FROM projecten WHERE id = ? AND klant_id = ?",
      projectId,
      klantId,
    ))
  )
    throw fout(400, "Onbekend project.");
  const titel = tekst(body.titel, 140, true, "De titel");
  const inhoud = tekst(body.tekst, 5000);
  await voer(
    r.env,
    "INSERT INTO updates (id, klant_id, project_id, auteur_id, titel, tekst, aangemaakt) VALUES (?, ?, ?, ?, ?, ?, ?)",
    nieuwId(),
    klantId,
    projectId,
    r.user.id === "script" ? null : r.user.id,
    titel,
    inhoud || null,
    nu(),
  );
  if (body.melden !== false)
    meldKlant(r, klantId, `Nieuwe update: ${titel}`, inhoud ? [inhoud] : [], "/portaal/project");
  return json({ ok: true }, 201);
}

async function wisUpdate(r: Req) {
  const u = await rijVan(r, "SELECT * FROM updates WHERE id = ?", r.params.id);
  await voer(r.env, "DELETE FROM updates WHERE id = ?", u.id);
  return json({ ok: true });
}

/* ───────────── Maandrapporten ───────────── */
const MAAND = /^\d{4}-(0[1-9]|1[0-2])$/;
const maandNaam = (maand: string) =>
  new Date(`${maand}-01T12:00:00Z`).toLocaleDateString("nl-BE", { month: "long", year: "numeric" });

async function rapporten(r: Req) {
  const klantId = await klantVan(r);
  // Een concept ziet enkel beheer; de klant pas na Publiceren.
  const rijen = await alle(
    r.env,
    `SELECT * FROM rapporten WHERE klant_id = ?${isBeheer(r) ? "" : " AND status = 'gepubliceerd'"} ORDER BY maand DESC`,
    klantId,
  );
  return json({ rapporten: rijen.map(rapport) });
}

/** Regels als "wat we deden": een lijst of JSON-tekst, hoogstens 12 regels van 200 tekens. */
function leesRegels(value: unknown): string[] {
  let lijst: unknown = value;
  if (typeof value === "string") {
    if (!value.trim()) return [];
    try {
      lijst = JSON.parse(value);
    } catch {
      throw fout(400, "De lijst is ongeldig.");
    }
  }
  if (lijst === undefined || lijst === null) return [];
  if (!Array.isArray(lijst) || lijst.length > 12) throw fout(400, "Hoogstens 12 regels per lijst.");
  return lijst.map((x) => tekst(x, 200).replace(/\s+/g, " ")).filter(Boolean);
}

function leesCijfers(value: FormDataEntryValue | null): Cijfer[] {
  if (!value || typeof value !== "string" || !value.trim()) return [];
  let lijst: unknown;
  try {
    lijst = JSON.parse(value);
  } catch {
    throw fout(400, "De cijfers zijn geen geldige lijst.");
  }
  if (!Array.isArray(lijst) || lijst.length > 24) throw fout(400, "Hoogstens 24 cijfers.");
  return lijst.map((c) => {
    const rij = (c ?? {}) as Row;
    return {
      label: tekst(rij.label, 60, true, "Het label"),
      waarde: tekst(String(rij.waarde ?? ""), 40, true, "De waarde"),
      ...(rij.vorige !== undefined && rij.vorige !== ""
        ? { vorige: tekst(String(rij.vorige), 40) }
        : {}),
      ...(rij.uitleg ? { uitleg: tekst(rij.uitleg, 160) } : {}),
    };
  });
}

async function nieuwRapport(r: Req) {
  const klantId = await klantVan(r);
  const form = await leesFormulier(r.request);
  const maand = String(form.get("maand") ?? "");
  if (!MAAND.test(maand)) throw fout(400, "Kies een maand.");
  const samenvatting = tekst(form.get("samenvatting"), 3000);
  const lijst = leesCijfers(form.get("cijfers"));
  const gedaan = leesRegels(form.get("gedaan"));
  const volgende = leesRegels(form.get("volgende"));
  const status = form.get("status") === "concept" ? "concept" : "gepubliceerd";
  const pdf = bestandenUit(form, "pdf", 1);
  const bestaand = await een<{ id: string; bestand_id: string | null; status: string }>(
    r.env,
    "SELECT id, bestand_id, status FROM rapporten WHERE klant_id = ? AND maand = ?",
    klantId,
    maand,
  );
  if (bestaand?.status === "gepubliceerd" && status === "concept")
    throw fout(400, "Dit rapport is al gepubliceerd en kan niet terug naar concept.");
  if (status === "gepubliceerd" && !samenvatting && !lijst.length && !pdf.length && !bestaand?.bestand_id)
    throw fout(400, "Vul minstens een samenvatting of één cijfer in voor je publiceert.");
  const [bestandId] = pdf.length ? await slaOp(r, klantId, pdf, { soort: "rapport" }) : [];
  if (bestaand) {
    if (bestandId) await wisBestandRij(r, bestaand.bestand_id);
    await voer(
      r.env,
      "UPDATE rapporten SET samenvatting = ?, cijfers = ?, gedaan = ?, volgende = ?, bestand_id = ?, status = ? WHERE id = ?",
      samenvatting || null,
      JSON.stringify(lijst),
      JSON.stringify(gedaan),
      JSON.stringify(volgende),
      bestandId ?? bestaand.bestand_id,
      status,
      bestaand.id,
    );
  } else {
    await voer(
      r.env,
      "INSERT INTO rapporten (id, klant_id, maand, samenvatting, cijfers, gedaan, volgende, bestand_id, status, aangemaakt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      nieuwId(),
      klantId,
      maand,
      samenvatting || null,
      JSON.stringify(lijst),
      JSON.stringify(gedaan),
      JSON.stringify(volgende),
      bestandId ?? null,
      status,
      nu(),
    );
  }
  // De klant krijgt pas een mail op het moment dat het rapport voor hem zichtbaar wordt.
  const nuGepubliceerd = status === "gepubliceerd" && bestaand?.status !== "gepubliceerd";
  if (nuGepubliceerd && form.get("melden") !== "0")
    meldKlant(
      r,
      klantId,
      `Je maandrapport van ${maandNaam(maand)} staat klaar`,
      [samenvatting || "Je nieuwe maandrapport staat in je klantenportaal."],
      "/portaal/rapporten",
    );
  return json(
    { ok: true, bijgewerkt: !!bestaand, gepubliceerd: nuGepubliceerd },
    bestaand ? 200 : 201,
  );
}

async function wisRapport(r: Req) {
  const x = await rijVan(r, "SELECT * FROM rapporten WHERE id = ?", r.params.id);
  await wisBestandRij(r, x.bestand_id as string | null);
  await voer(r.env, "DELETE FROM rapporten WHERE id = ?", x.id);
  return json({ ok: true });
}

/* ───────────── Aanvragen ───────────── */
const AANVRAAG_LIJST_SQL = `SELECT a.*, k.naam AS klant_naam,
  (SELECT COUNT(*) FROM berichten b WHERE b.aanvraag_id = a.id) AS berichten
  FROM aanvragen a JOIN klanten k ON k.id = a.klant_id`;
const SOORT_NAAM: Record<string, string> = {
  wijziging: "Wijziging",
  probleem: "Probleem",
  vraag: "Vraag",
  idee: "Idee",
};
const STATUS_NAAM: Record<AanvraagStatus, string> = {
  nieuw: "Nieuw",
  bezig: "In behandeling",
  wacht: "Wacht op jou",
  klaar: "Afgerond",
};

async function aanvragen(r: Req) {
  const klantId = await klantVan(r);
  const rijen = await alle(
    r.env,
    `${AANVRAAG_LIJST_SQL} WHERE a.klant_id = ? ORDER BY a.status = 'klaar', a.bijgewerkt DESC`,
    klantId,
  );
  return json({
    aanvragen: rijen.map((a) => ({ ...aanvraag(a), klant: undefined, klantId: undefined })),
  });
}

async function nieuweAanvraag(r: Req) {
  const klantId = await klantVan(r);
  const form = await leesFormulier(r.request);
  const titel = tekst(form.get("titel"), 140, true, "Het onderwerp");
  const inhoud = tekst(form.get("tekst"), 10_000, true, "De uitleg");
  const soort = keuze(form.get("soort"), AANVRAAG_SOORTEN, "vraag");
  const prioriteit = keuze(form.get("prioriteit"), PRIORITEITEN, "normaal");
  const files = bestandenUit(form, "bijlagen", 5);
  files.forEach(controleerBestand);
  await beperk(r.env, `aanvraag:${r.user.id}`, 30, 3600);

  const nummer =
    ((await een<{ n: number | null }>(r.env, "SELECT MAX(nummer) AS n FROM aanvragen"))?.n ?? 0) +
    1;
  const id = nieuwId();
  const berichtId = nieuwId();
  const moment = nu();
  await voer(
    r.env,
    "INSERT INTO aanvragen (id, nummer, klant_id, auteur_id, soort, prioriteit, titel, status, aangemaakt, bijgewerkt) VALUES (?, ?, ?, ?, ?, ?, ?, 'nieuw', ?, ?)",
    id,
    nummer,
    klantId,
    r.user.id === "script" ? null : r.user.id,
    soort,
    prioriteit,
    titel,
    moment,
    moment,
  );
  await voer(
    r.env,
    "INSERT INTO berichten (id, aanvraag_id, auteur_id, tekst, aangemaakt) VALUES (?, ?, ?, ?, ?)",
    berichtId,
    id,
    r.user.id === "script" ? null : r.user.id,
    inhoud,
    moment,
  );
  if (files.length)
    await slaOp(r, klantId, files, { soort: "aanvraag", aanvraagId: id, berichtId });

  const pad = `/portaal/aanvragen?id=${id}`;
  if (isBeheer(r))
    meldKlant(r, klantId, `Nieuwe aanvraag #${nummer}: ${titel}`, [inhoud.slice(0, 600)], pad);
  else
    meldTeam(
      r,
      `${prioriteit === "dringend" ? "DRINGEND · " : ""}${SOORT_NAAM[soort]} #${nummer} van ${await klantNaam(r, klantId)}: ${titel}`,
      [
        `${naamVan(r.user)} schreef:`,
        inhoud.slice(0, 3000),
        files.length ? `${files.length} bijlage(n) in het portaal.` : "",
      ].filter(Boolean),
      pad,
    );
  return json({ id, nummer }, 201);
}

async function aanvraagDetail(r: Req) {
  const a = await rijVan(r, `${AANVRAAG_LIJST_SQL} WHERE a.id = ?`, r.params.id);
  const auteur = a.auteur_id
    ? await een<{ naam: string | null; email: string }>(
        r.env,
        "SELECT naam, email FROM gebruikers WHERE id = ?",
        a.auteur_id,
      )
    : null;
  const berichten = await alle(
    r.env,
    `SELECT b.*, g.naam AS auteur_naam, g.email AS auteur_email, g.rol AS auteur_rol FROM berichten b
     LEFT JOIN gebruikers g ON g.id = b.auteur_id WHERE b.aanvraag_id = ? ORDER BY b.aangemaakt`,
    a.id,
  );
  const bestanden = await alle(r.env, `${BESTAND_SQL} WHERE b.aanvraag_id = ?`, a.id);
  return json({
    ...aanvraag(a),
    ...(isBeheer(r) ? {} : { klant: undefined, klantId: undefined }),
    auteur: auteur ? auteur.naam || auteur.email : "W3BVISION",
    draad: berichten.map((b) => {
      const vanTeam = !b.auteur_id || b.auteur_rol === "beheer";
      return {
        id: b.id,
        tekst: b.tekst,
        auteur: vanTeam ? "W3BVISION" : b.auteur_naam || b.auteur_email,
        vanTeam,
        aangemaakt: b.aangemaakt,
        bestanden: bestanden.filter((f) => f.bericht_id === b.id).map((f) => bestand(r, f)),
      };
    }),
  });
}

async function wijzigAanvraag(r: Req) {
  const a = await rijVan(r, "SELECT * FROM aanvragen WHERE id = ?", r.params.id);
  const body = await leesJson(r.request, 2000);
  const status = keuze(body.status, AANVRAAG_STATUSSEN);
  // Een klant kan enkel afsluiten of heropenen.
  if (!isBeheer(r) && !["klaar", "nieuw"].includes(status))
    throw fout(403, "Dat kan enkel W3BVISION.");
  const prioriteit =
    isBeheer(r) && "prioriteit" in body ? keuze(body.prioriteit, PRIORITEITEN) : a.prioriteit;
  const soort = isBeheer(r) && "soort" in body ? keuze(body.soort, AANVRAAG_SOORTEN) : a.soort;
  await voer(
    r.env,
    "UPDATE aanvragen SET status = ?, prioriteit = ?, soort = ?, bijgewerkt = ? WHERE id = ?",
    status,
    prioriteit,
    soort,
    nu(),
    a.id,
  );
  const pad = `/portaal/aanvragen?id=${a.id}`;
  if (status !== a.status) {
    if (isBeheer(r))
      meldKlant(
        r,
        a.klant_id,
        `Aanvraag #${a.nummer}: ${STATUS_NAAM[status]}`,
        [`De status van "${a.titel}" is nu: ${STATUS_NAAM[status].toLowerCase()}.`],
        pad,
      );
    else
      meldTeam(
        r,
        `Aanvraag #${a.nummer} ${status === "klaar" ? "afgesloten" : "heropend"} door ${await klantNaam(r, a.klant_id)}`,
        [String(a.titel)],
        pad,
      );
  }
  return json({ ok: true });
}

async function nieuwBericht(r: Req) {
  const a = await rijVan(r, "SELECT * FROM aanvragen WHERE id = ?", r.params.id);
  const form = await leesFormulier(r.request);
  const inhoud = tekst(form.get("tekst"), 10_000, true, "Je bericht");
  const files = bestandenUit(form, "bijlagen", 5);
  files.forEach(controleerBestand);
  await beperk(r.env, `bericht:${r.user.id}`, 120, 3600);
  const id = nieuwId();
  const moment = nu();
  await voer(
    r.env,
    "INSERT INTO berichten (id, aanvraag_id, auteur_id, tekst, aangemaakt) VALUES (?, ?, ?, ?, ?)",
    id,
    a.id,
    r.user.id === "script" ? null : r.user.id,
    inhoud,
    moment,
  );
  if (files.length)
    await slaOp(r, a.klant_id, files, {
      soort: "aanvraag",
      aanvraagId: String(a.id),
      berichtId: id,
    });
  // Antwoordt de klant, dan gaat een afgeronde aanvraag terug open en een wachtende terug in behandeling.
  let status = a.status as AanvraagStatus;
  if (!isBeheer(r) && status === "klaar") status = "nieuw";
  if (!isBeheer(r) && status === "wacht") status = "bezig";
  if (isBeheer(r) && body2Status(form)) status = body2Status(form)!;
  await voer(
    r.env,
    "UPDATE aanvragen SET bijgewerkt = ?, status = ? WHERE id = ?",
    moment,
    status,
    a.id,
  );

  const pad = `/portaal/aanvragen?id=${a.id}`;
  if (isBeheer(r))
    meldKlant(
      r,
      a.klant_id,
      `Antwoord op aanvraag #${a.nummer}: ${a.titel}`,
      [inhoud.slice(0, 1500)],
      pad,
    );
  else
    meldTeam(
      r,
      `Reactie op #${a.nummer} van ${await klantNaam(r, a.klant_id)}: ${a.titel}`,
      [`${naamVan(r.user)} schreef:`, inhoud.slice(0, 3000)],
      pad,
    );
  return json({ id }, 201);
}
/** Beheer kan bij een antwoord meteen de status zetten (bv. "wacht op jou"). */
function body2Status(form: FormData): AanvraagStatus | null {
  const s = form.get("status");
  return typeof s === "string" && (AANVRAAG_STATUSSEN as string[]).includes(s)
    ? (s as AanvraagStatus)
    : null;
}

/* ───────────── Facturen ───────────── */
async function facturen(r: Req) {
  const klantId = await klantVan(r);
  const rijen = await alle(
    r.env,
    "SELECT * FROM facturen WHERE klant_id = ? ORDER BY datum DESC, nummer DESC",
    klantId,
  );
  // Billit achter de schermen bijwerken als dat een half uur geleden is (zonder melding van Billit).
  if (billitAan(r.env)) r.later(werkBijIndienOud(r.env, 30));
  return json({
    facturen: rijen.map(factuur),
    ...(isBeheer(r) ? { billit: billitAan(r.env) } : {}),
  });
}

const UIT_BILLIT = "Deze factuur komt uit Billit. Pas ze daar aan; het portaal volgt vanzelf.";

async function nieuweFactuur(r: Req) {
  const klantId = await klantVan(r);
  const form = await leesFormulier(r.request);
  const nummer = tekst(form.get("nummer"), 40, true, "Het factuurnummer");
  if (
    await een(r.env, "SELECT id FROM facturen WHERE klant_id = ? AND nummer = ?", klantId, nummer)
  )
    throw fout(409, "Deze klant heeft al een factuur met dat nummer.");
  const bedrag = centen(form.get("bedrag"));
  const datumFactuur = datum(form.get("datum"), true)!;
  const pdf = bestandenUit(form, "pdf", 1);
  const [bestandId] = pdf.length ? await slaOp(r, klantId, pdf, { soort: "factuur" }) : [];
  await voer(
    r.env,
    "INSERT INTO facturen (id, klant_id, nummer, omschrijving, datum, vervaldag, bedrag, status, mededeling, bestand_id, aangemaakt) VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?)",
    nieuwId(),
    klantId,
    nummer,
    tekst(form.get("omschrijving"), 300) || null,
    datumFactuur,
    datum(form.get("vervaldag")),
    bedrag,
    tekst(form.get("mededeling"), 40) || null,
    bestandId ?? null,
    nu(),
  );
  if (form.get("melden") !== "0") {
    const euro = (bedrag / 100).toLocaleString("nl-BE", { style: "currency", currency: "EUR" });
    meldKlant(
      r,
      klantId,
      `Nieuwe factuur ${nummer}`,
      [`Er staat een nieuwe factuur van ${euro} voor je klaar in je klantenportaal.`],
      "/portaal/facturen",
    );
  }
  return json({ ok: true }, 201);
}

async function wijzigFactuur(r: Req) {
  const f = await rijVan(r, "SELECT * FROM facturen WHERE id = ?", r.params.id);
  if (f.bron === "billit") throw fout(409, UIT_BILLIT);
  const body = await leesJson(r.request, 2000);
  const status = keuze(body.status, FACTUUR_STATUSSEN);
  await voer(
    r.env,
    "UPDATE facturen SET status = ?, betaald_op = ? WHERE id = ?",
    status,
    status === "betaald" ? ((f.betaald_op as string) ?? vandaag()) : null,
    f.id,
  );
  return json({ ok: true });
}

async function wisFactuur(r: Req) {
  const f = await rijVan(r, "SELECT * FROM facturen WHERE id = ?", r.params.id);
  if (f.bron === "billit") throw fout(409, UIT_BILLIT);
  await wisBestandRij(r, f.bestand_id as string | null);
  await voer(r.env, "DELETE FROM facturen WHERE id = ?", f.id);
  return json({ ok: true });
}

/* ───────────── Bestanden ───────────── */
/** De pdf van een conceptrapport blijft voor de klant onzichtbaar tot beheer publiceert. */
const GEEN_CONCEPT =
  "NOT EXISTS (SELECT 1 FROM rapporten rp WHERE rp.bestand_id = b.id AND rp.status = 'concept')";

async function bestanden(r: Req) {
  const klantId = await klantVan(r);
  const rijen = await alle(
    r.env,
    `${BESTAND_SQL} WHERE b.klant_id = ?${isBeheer(r) ? "" : ` AND ${GEEN_CONCEPT}`} ORDER BY b.aangemaakt DESC LIMIT 500`,
    klantId,
  );
  return json({ bestanden: rijen.map((b) => bestand(r, b)) });
}

async function uploadBestanden(r: Req) {
  const klantId = await klantVan(r);
  const form = await leesFormulier(r.request);
  const files = bestandenUit(form, "bestanden", 10);
  if (!files.length) throw fout(400, "Kies minstens één bestand.");
  await beperk(r.env, `upload:${r.user.id}`, 60, 3600);
  const ids = await slaOp(r, klantId, files, { soort: "gedeeld" });
  const namen = files.map((f) => f.name).join(", ");
  if (isBeheer(r))
    meldKlant(
      r,
      klantId,
      "Nieuwe bestanden voor jou",
      [`We deelden: ${namen}.`],
      "/portaal/bestanden",
    );
  else
    meldTeam(
      r,
      `${await klantNaam(r, klantId)} deelde ${files.length} bestand(en)`,
      [`${naamVan(r.user)}: ${namen}`],
      "/portaal/bestanden",
    );
  return json({ ids }, 201);
}

async function downloadBestand(r: Req) {
  const b = await rijVan(
    r,
    `SELECT * FROM bestanden b WHERE b.id = ?${isBeheer(r) ? "" : ` AND ${GEEN_CONCEPT}`}`,
    r.params.id,
  );
  const body = await haalBestand(r.env, String(b.sleutel));
  if (!body) throw fout(404, "Bestand niet gevonden.");
  const type = String(b.type);
  const inline =
    r.url.searchParams.get("bekijk") === "1" &&
    (type === "application/pdf" || /^image\/(png|jpeg|webp|gif)$/.test(type));
  const naam = String(b.naam);
  return new Response(body, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${naam.replace(/[^\x20-\x7e]|"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(naam)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "sandbox; default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
    },
  });
}

async function verwijderBestand(r: Req) {
  const b = await rijVan(r, "SELECT * FROM bestanden WHERE id = ?", r.params.id);
  if (!isBeheer(r) && !(b.soort === "gedeeld" && b.auteur_id === r.user.id))
    throw fout(403, "Je kan enkel je eigen gedeelde bestanden verwijderen.");
  await wisBestand(r.env, String(b.sleutel));
  await voer(r.env, "DELETE FROM bestanden WHERE id = ?", b.id);
  if (b.soort === "rapport")
    await voer(r.env, "UPDATE rapporten SET bestand_id = NULL WHERE bestand_id = ?", b.id);
  if (b.soort === "factuur")
    await voer(r.env, "UPDATE facturen SET bestand_id = NULL WHERE bestand_id = ?", b.id);
  return json({ ok: true });
}

/* ───────────── Team ───────────── */
const magTeamBeheren = (r: Req) => isBeheer(r) || r.user.rol === "eigenaar";

async function team(r: Req) {
  const klantId = await klantVan(r);
  const rijen = await alle(
    r.env,
    "SELECT id, naam, email, rol, laatst_ingelogd FROM gebruikers WHERE klant_id = ? ORDER BY rol = 'lid', naam, email",
    klantId,
  );
  return json({
    leden: rijen.map((g) => ({
      id: g.id,
      naam: g.naam ?? null,
      email: g.email,
      rol: g.rol,
      laatstIngelogd: g.laatst_ingelogd ?? null,
    })),
    magBeheren: magTeamBeheren(r),
  });
}

async function nieuwLid(r: Req) {
  if (!magTeamBeheren(r))
    throw fout(403, "Enkel de eigenaar van het account kan collega's toevoegen.");
  const klantId = await klantVan(r);
  const body = await leesJson(r.request, 2000);
  const email = emailAdres(body.email);
  if (await een(r.env, "SELECT id FROM gebruikers WHERE email = ?", email))
    throw fout(409, "Dit e-mailadres heeft al toegang tot een klantenportaal.");
  const rol =
    isBeheer(r) || r.user.rol === "eigenaar"
      ? keuze(body.rol, ["eigenaar", "lid"] as const, "lid")
      : "lid";
  await voer(
    r.env,
    "INSERT INTO gebruikers (id, klant_id, email, naam, rol, meldingen, aangemaakt) VALUES (?, ?, ?, ?, ?, 1, ?)",
    nieuwId(),
    klantId,
    email,
    tekst(body.naam, 80) || null,
    rol,
    nu(),
  );
  if (body.uitnodigen !== false) r.later(stuurUitnodiging(r, email, klantId));
  return json({ ok: true }, 201);
}

/** De welkomstmail met de link naar het portaal: bij een nieuwe collega en bij opnieuw uitnodigen. */
async function stuurUitnodiging(r: Req, email: string, klantId: string) {
  const naam = await klantNaam(r, klantId);
  const mail = portaalMail(r.env, {
    titel: "Je hebt toegang tot het klantenportaal",
    alineas: [
      `${isBeheer(r) ? "W3BVISION" : naamVan(r.user)} gaf je toegang tot het klantenportaal van ${naam} bij W3BVISION.`,
      "Daar volg je je project, je aanvragen, maandrapporten, facturen en gedeelde bestanden.",
      "Inloggen doe je met je e-mailadres: je krijgt telkens een code per mail, een wachtwoord heb je niet nodig.",
    ],
    pad: "/portaal/login",
  });
  return verstuur(r.env, {
    aan: [email],
    onderwerp: `Welkom in het klantenportaal van W3BVISION`,
    ...mail,
  });
}

/** De uitnodiging nog eens mailen, bv. als ze niet meteen verstuurd werd of zoekraakte. */
async function nodigOpnieuwUit(r: Req) {
  if (!magTeamBeheren(r))
    throw fout(403, "Enkel de eigenaar van het account kan uitnodigingen sturen.");
  const klantId = await klantVan(r);
  const lid = await een<{ id: string; email: string }>(
    r.env,
    "SELECT id, email FROM gebruikers WHERE id = ? AND klant_id = ?",
    r.params.id,
    klantId,
  );
  if (!lid) throw fout(404, "Niet gevonden.");
  if (lid.id === r.user.id) throw fout(400, "Je bent zelf al ingelogd.");
  await beperk(r.env, `uitnodiging:${lid.id}`, 3, 3600);
  // Lokaal zonder mailsleutel staat de mail in de console; dat telt als verstuurd.
  const verstuurd =
    (await stuurUitnodiging(r, lid.email, klantId)) ||
    (r.env.PORTAAL_DEV === "1" && !r.env.RESEND_API_KEY);
  if (!verstuurd) throw fout(502, "De mail kon niet verstuurd worden. Probeer het straks opnieuw.");
  return json({ ok: true, email: lid.email });
}

async function wisLid(r: Req) {
  if (!magTeamBeheren(r))
    throw fout(403, "Enkel de eigenaar van het account kan collega's verwijderen.");
  const lid = await rijVan(r, "SELECT * FROM gebruikers WHERE id = ?", r.params.id);
  if (lid.id === r.user.id) throw fout(400, "Je kan jezelf niet verwijderen.");
  await voer(r.env, "DELETE FROM sessies WHERE gebruiker_id = ?", lid.id);
  await voer(r.env, "DELETE FROM gebruikers WHERE id = ?", lid.id);
  return json({ ok: true });
}

/* ───────────── Beheer ───────────── */
async function beheerKlanten(r: Req) {
  const rijen = await alle(
    r.env,
    `SELECT k.*,
      (SELECT COUNT(*) FROM gebruikers g WHERE g.klant_id = k.id) AS gebruikers,
      (SELECT COUNT(*) FROM aanvragen a WHERE a.klant_id = k.id AND a.status != 'klaar') AS open_aanvragen,
      (SELECT COUNT(*) FROM facturen f WHERE f.klant_id = k.id AND f.status = 'open') AS open_facturen,
      (SELECT COALESCE(SUM(bedrag), 0) FROM facturen f WHERE f.klant_id = k.id AND f.status = 'open') AS open_bedrag,
      (SELECT MAX(laatst_ingelogd) FROM gebruikers g WHERE g.klant_id = k.id) AS laatste
     FROM klanten k ORDER BY k.actief DESC, k.naam`,
  );
  return json({
    klanten: rijen.map((k) => ({
      ...klant(k, true),
      gebruikers: Number(k.gebruikers),
      openAanvragen: Number(k.open_aanvragen),
      openFacturen: Number(k.open_facturen),
      openBedrag: Number(k.open_bedrag),
      laatsteActiviteit: (k.laatste as string) ?? null,
    })),
  });
}

async function nieuweKlant(r: Req) {
  const body = await leesJson(r.request, 5000);
  const id = nieuwId();
  const naam = tekst(body.naam, 120, true, "De naam");
  const contact = body.contactEmail ? emailAdres(body.contactEmail) : null;
  if (contact && (await een(r.env, "SELECT id FROM gebruikers WHERE email = ?", contact)))
    throw fout(409, "Dit e-mailadres heeft al toegang tot een klantenportaal.");
  const pakket = pakketUit(body);
  await voer(
    r.env,
    "INSERT INTO klanten (id, naam, website, pakket, pakket_keuze, notities, actief, aangemaakt) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
    id,
    naam,
    webadres(body.website),
    pakket.pakket,
    pakket.keuze,
    tekst(body.notities, 3000) || null,
    nu(),
  );
  if (contact) {
    await voer(
      r.env,
      "INSERT INTO gebruikers (id, klant_id, email, naam, rol, meldingen, aangemaakt) VALUES (?, ?, ?, ?, 'eigenaar', 1, ?)",
      nieuwId(),
      id,
      contact,
      tekst(body.contactNaam, 80) || null,
      nu(),
    );
    if (body.uitnodigen) {
      const mail = portaalMail(r.env, {
        titel: "Welkom in je klantenportaal",
        alineas: [
          `Voor ${naam} staat je klantenportaal bij W3BVISION klaar.`,
          "Daar volg je je project, geef je wijzigingen door, lees je je maandrapporten en vind je je facturen en bestanden.",
          "Inloggen doe je met dit e-mailadres: je krijgt telkens een code per mail, een wachtwoord heb je niet nodig.",
        ],
        pad: "/portaal/login",
      });
      r.later(
        verstuur(r.env, {
          aan: [contact],
          onderwerp: "Welkom in je klantenportaal van W3BVISION",
          ...mail,
        }),
      );
    }
  }
  return json({ id }, 201);
}

async function wijzigKlant(r: Req) {
  const k = await een<Row>(r.env, "SELECT * FROM klanten WHERE id = ?", r.params.id);
  if (!k) throw fout(404, "Klant niet gevonden.");
  const body = await leesJson(r.request, 5000);
  const pakket = "keuze" in body || "pakket" in body ? pakketUit(body) : null;
  await voer(
    r.env,
    "UPDATE klanten SET naam = ?, website = ?, pakket = ?, pakket_keuze = ?, notities = ?, actief = ? WHERE id = ?",
    "naam" in body ? tekst(body.naam, 120, true, "De naam") : k.naam,
    "website" in body ? webadres(body.website) : k.website,
    pakket ? pakket.pakket : k.pakket,
    pakket ? pakket.keuze : k.pakket_keuze,
    "notities" in body ? tekst(body.notities, 3000) || null : k.notities,
    "actief" in body ? (body.actief ? 1 : 0) : k.actief,
    k.id,
  );
  if (body.actief === false)
    await voer(
      r.env,
      "DELETE FROM sessies WHERE gebruiker_id IN (SELECT id FROM gebruikers WHERE klant_id = ?)",
      k.id,
    );
  return json({ ok: true });
}

async function inbox(r: Req) {
  const rijen = await alle(
    r.env,
    `${AANVRAAG_LIJST_SQL} WHERE a.status != 'klaar' ORDER BY a.prioriteit = 'dringend' DESC, a.bijgewerkt DESC LIMIT 200`,
  );
  const concepten = await alle<{ id: string; klant_id: string; klant_naam: string; maand: string; samenvatting: string | null; aangemaakt: string }>(
    r.env,
    `SELECT rp.id, rp.klant_id, k.naam AS klant_naam, rp.maand, rp.samenvatting, rp.aangemaakt
     FROM rapporten rp JOIN klanten k ON k.id = rp.klant_id
     WHERE rp.status = 'concept' AND k.actief = 1 ORDER BY rp.maand DESC, k.naam LIMIT 100`,
  );
  return json({
    aanvragen: rijen.map(aanvraag),
    concepten: concepten.map((c) => ({
      id: c.id,
      klantId: c.klant_id,
      klant: c.klant_naam,
      maand: c.maand,
      metSamenvatting: !!c.samenvatting,
      aangemaakt: c.aangemaakt,
    })),
  });
}

/* ───────────── Rapportscript: koppelen en concepten klaarzetten ───────────── */
const ipVan = (r: Req) => r.request.headers.get("cf-connecting-ip") ?? "lokaal";

/** Het script vraagt een koppelcode; beheer keurt die goed in Beheer. */
async function koppelStart(r: Req) {
  await beperk(r.env, `koppel:${ipVan(r)}`, 10, 3600);
  const body = await leesJson(r.request, 2_000);
  const naam = tekst(body.naam, 60).replace(/[^\p{L}\p{N} ._-]/gu, "") || "Onbekende computer";
  const { code, apparaat, verloopt } = await startKoppeling(r.env, naam);
  return json(
    { code, apparaat, verloopt, url: `${r.url.origin}/portaal/beheer?koppel=${code}` },
    201,
  );
}

/** Het script vraagt om de paar seconden of beheer al goedkeurde; dan krijgt het één keer zijn sleutel. */
async function koppelOphalen(r: Req) {
  await beperk(r.env, `koppel-ophalen:${ipVan(r)}`, 400, 3600);
  const body = await leesJson(r.request, 2_000);
  const apparaat = String(body.apparaat ?? "");
  if (!/^[\w-]{32,64}$/.test(apparaat)) throw fout(400, "Ongeldige koppeling.");
  const uit = await haalKoppelingOp(r.env, apparaat);
  return json(uit, "wacht" in uit ? 202 : 200);
}

async function koppelingen(r: Req) {
  const lijst = await actieveKoppelingen(r.env);
  return json({
    koppelingen: lijst.map((k) => ({
      id: k.id,
      naam: k.naam,
      wacht: k.status === "goedgekeurd",
      aangemaakt: k.aangemaakt,
      laatstGebruikt: k.laatst_gebruikt,
      door: k.goedgekeurd_door,
    })),
  });
}

/** Voor het goedkeuren: van welke computer komt deze code? */
async function koppelingVanCode(r: Req) {
  const code = schoonKoppelCode(r.params.code);
  const k = code ? await wachtendeKoppeling(r.env, code) : null;
  if (!k) throw fout(404, "Deze code is onbekend of verlopen. Start de koppeling opnieuw.");
  return json({ code, naam: k.naam, aangemaakt: k.aangemaakt });
}

async function keurKoppelingGoedRoute(r: Req) {
  const body = await leesJson(r.request, 2_000);
  const code = schoonKoppelCode(body.code);
  if (!code) throw fout(400, "Typ de code van acht tekens, bv. ABCD-EFGH.");
  const k = await keurKoppelingGoed(r.env, code, r.user.email);
  return json({ ok: true, naam: k.naam });
}

async function trekKoppelingInRoute(r: Req) {
  await trekKoppelingIn(r.env, r.params.id);
  return json({ ok: true });
}

/** Voor het script: welke klanten er zijn, om ze aan rapporten/klanten/ te koppelen (geen gebruikers of mails). */
async function scriptKlanten(r: Req) {
  const rijen = await alle<{ id: string; naam: string; website: string | null }>(
    r.env,
    "SELECT id, naam, website FROM klanten WHERE actief = 1 ORDER BY naam",
  );
  return json({ klanten: rijen });
}

/**
 * Het script zet de cijfers van een maand klaar als concept. De klant ziet niets tot beheer publiceert.
 * Wat beheer al nalas (samenvatting, wat we deden, volgende maand) blijft staan; de cijfers worden ververst.
 */
async function scriptRapport(r: Req) {
  const script = r.script!;
  await beperk(r.env, `script:${script.id}`, 300, 3600);
  const body = await leesJson(r.request, 60_000);
  const k = await een<{ id: string; naam: string; pakket: string | null; pakket_keuze: string | null }>(
    r.env,
    "SELECT id, naam, pakket, pakket_keuze FROM klanten WHERE id = ? AND actief = 1",
    String(body.klant ?? ""),
  );
  if (!k) throw fout(404, "Klant niet gevonden in het portaal.");
  const maand = String(body.maand ?? "");
  if (!MAAND.test(maand)) throw fout(400, "Ongeldige maand.");
  const lijst = leesCijfers(JSON.stringify(body.cijfers ?? []));
  if (!lijst.length) throw fout(400, "Er zijn geen cijfers om klaar te zetten.");
  const gedaan = leesRegels(body.gedaan);
  const volgende = leesRegels(body.volgende);
  const aantekeningen = tekst(body.aantekeningen, 3000);
  const bestaand = await een<{
    id: string;
    status: string;
    samenvatting: string | null;
    gedaan: string | null;
    volgende: string | null;
  }>(
    r.env,
    "SELECT id, status, samenvatting, gedaan, volgende FROM rapporten WHERE klant_id = ? AND maand = ?",
    k.id,
    maand,
  );
  if (bestaand?.status === "gepubliceerd")
    throw fout(
      409,
      `Het rapport van ${maandNaam(maand)} is al gepubliceerd; pas het aan in het portaal.`,
    );
  const gedaanNu = regels(bestaand?.gedaan).length ? regels(bestaand?.gedaan) : gedaan;
  const volgendeNu = regels(bestaand?.volgende).length ? regels(bestaand?.volgende) : volgende;
  let samenvatting = bestaand?.samenvatting ?? "";
  let aiFout: string | null = null;
  if (!samenvatting && aiAan(r.env)) {
    try {
      await aiLimiet(r);
      samenvatting = await rapportSamenvatting(
        r.env,
        {
          klant: k.naam,
          pakket: pakketVolledig(k.pakket, k.pakket_keuze),
          maand: maandNaam(maand),
          cijfers: lijst,
          aantekeningen: [
            aantekeningen,
            gedaanNu.length ? `Wat we deze maand deden: ${gedaanNu.join("; ")}` : "",
            volgendeNu.length ? `Volgende maand: ${volgendeNu.join("; ")}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        },
        aiBasis(r),
      );
    } catch (e) {
      // Geen ramp: beheer schrijft de samenvatting dan zelf of met "Schrijf met AI".
      aiFout = e instanceof Error ? e.message : "De AI-hulp lukte niet.";
    }
  }
  if (bestaand) {
    await voer(
      r.env,
      "UPDATE rapporten SET cijfers = ?, samenvatting = ?, gedaan = ?, volgende = ?, bron = 'script' WHERE id = ?",
      JSON.stringify(lijst),
      samenvatting || null,
      JSON.stringify(gedaanNu),
      JSON.stringify(volgendeNu),
      bestaand.id,
    );
  } else {
    await voer(
      r.env,
      "INSERT INTO rapporten (id, klant_id, maand, samenvatting, cijfers, gedaan, volgende, bestand_id, status, bron, aangemaakt) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, 'concept', 'script', ?)",
      nieuwId(),
      k.id,
      maand,
      samenvatting || null,
      JSON.stringify(lijst),
      JSON.stringify(gedaanNu),
      JSON.stringify(volgendeNu),
      nu(),
    );
  }
  r.later(
    schrijfLog(r.env, {
      wie: `Rapportscript (${script.naam})`,
      klantId: k.id,
      actie: "Rapportscript: concept klaargezet",
      details: maand,
      request: r.request,
    }),
  );
  return json(
    { ok: true, nieuw: !bestaand, klant: k.naam, samenvatting: !!samenvatting, aiFout },
    bestaand ? 200 : 201,
  );
}

/* ───────────── Router ───────────── */
/* ───────────── AI-hulp (enkel beheer) ───────────── */
/** Voorstellen van Claude; er gaat niets naar de klant tot beheer zelf bewaart of verstuurt. */
/** Status zoals het team ze ziet ("wacht" = wacht op de klant). */
const AI_STATUS: Record<AanvraagStatus, string> = {
  nieuw: "nieuw, nog niet behandeld",
  bezig: "in behandeling",
  wacht: "wacht op een antwoord van de klant",
  klaar: "afgerond",
};
const aiBasis = (r: Req) => (devModus(r) ? r.env.PORTAAL_AI_BASE_URL : undefined);
async function aiLimiet(r: Req) {
  if (!aiAan(r.env)) throw fout(503, "AI-hulp staat nog uit: ANTHROPIC_API_KEY is niet ingesteld.");
  // Houdt de kosten in de hand, ook bij een fout in een script of een vergeten tabblad.
  await beperk(r.env, `ai:${r.user.id}`, 60, 3600);
  await beperk(r.env, "ai:dag", 300, 86400);
}

async function aiRapport(r: Req) {
  const klantId = await klantVan(r);
  const body = await leesJson(r.request, 20_000);
  const maand = String(body.maand ?? "");
  if (!MAAND.test(maand)) throw fout(400, "Kies een maand.");
  const lijst = leesCijfers(JSON.stringify(body.cijfers ?? []));
  if (!lijst.length) throw fout(400, "Vul eerst minstens één cijfer in.");
  const k = await een<{ naam: string; pakket: string | null; pakket_keuze: string | null }>(
    r.env,
    "SELECT naam, pakket, pakket_keuze FROM klanten WHERE id = ?",
    klantId,
  );
  await aiLimiet(r);
  const samenvatting = await rapportSamenvatting(
    r.env,
    {
      klant: k?.naam ?? "",
      pakket: pakketVolledig(k?.pakket, k?.pakket_keuze),
      maand: maandNaam(maand),
      cijfers: lijst,
      aantekeningen: tekst(body.aantekeningen, 3000),
    },
    aiBasis(r),
  );
  return json({ samenvatting });
}

async function aiAanvraag(r: Req) {
  const a = await rijVan(r, "SELECT * FROM aanvragen WHERE id = ?", r.params.id);
  const k = await een<{
    naam: string;
    pakket: string | null;
    pakket_keuze: string | null;
    notities: string | null;
  }>(
    r.env,
    "SELECT naam, pakket, pakket_keuze, notities FROM klanten WHERE id = ?",
    a.klant_id,
  );
  // Enkel namen, geen e-mailadressen; van bijlagen gaat alleen de bestandsnaam mee.
  const berichten = await alle<{
    tekst: string;
    aangemaakt: string;
    auteur_id: string | null;
    auteur_naam: string | null;
    auteur_rol: string | null;
    bijlagen: string | null;
  }>(
    r.env,
    `SELECT b.tekst, b.aangemaakt, b.auteur_id, g.naam AS auteur_naam, g.rol AS auteur_rol,
       (SELECT group_concat(f.naam, ', ') FROM bestanden f WHERE f.bericht_id = b.id) AS bijlagen
     FROM berichten b LEFT JOIN gebruikers g ON g.id = b.auteur_id
     WHERE b.aanvraag_id = ? ORDER BY b.aangemaakt`,
    a.id,
  );
  await aiLimiet(r);
  const analyse = await analyseerAanvraag(
    r.env,
    {
      klant: k?.naam ?? "",
      pakket: pakketVolledig(k?.pakket, k?.pakket_keuze),
      notities: k?.notities ?? null,
      nummer: Number(a.nummer),
      titel: String(a.titel),
      soort: String(a.soort),
      prioriteit: String(a.prioriteit),
      status: AI_STATUS[a.status as AanvraagStatus] ?? String(a.status),
      draad: berichten.map((b) => ({
        tekst: b.tekst,
        aangemaakt: b.aangemaakt,
        vanTeam: !b.auteur_id || b.auteur_rol === "beheer",
        auteur: b.auteur_naam,
        bijlagen: b.bijlagen,
      })),
    },
    aiBasis(r),
  );
  return json(analyse);
}

/* ───────────── Billit ───────────── */
async function billitStatus(r: Req) {
  if (!billitAan(r.env)) return json({ aan: false });
  r.later(werkBijIndienOud(r.env, 15));
  return json(await billitOverzicht(r.env));
}

async function billitOphalen(r: Req) {
  if (!billitAan(r.env)) throw fout(503, "Billit is nog niet gekoppeld.");
  await beperk(r.env, `billit-ophalen:${r.user.id}`, 30, 3600);
  const body = await leesJson(r.request, 500);
  return json(await haalFacturenOp(r.env, body.volledig === true));
}

async function billitPartij(r: Req) {
  if (!billitAan(r.env)) throw fout(503, "Billit is nog niet gekoppeld.");
  const body = await leesJson(r.request, 1000);
  const id = tekst(r.params.id, 40, true, "De Billit-klant");
  if (typeof body.klantId === "string" && body.klantId) {
    await koppelPartij(r.env, id, { klantId: body.klantId });
    // Meteen alles van deze Billit-klant binnenhalen.
    return json({ gekoppeld: true, sync: await haalFacturenOp(r.env, true) });
  }
  const uit = await koppelPartij(
    r.env,
    id,
    body.negeer === true ? { negeer: true } : body.negeer === false ? { negeer: false } : { ontkoppel: true },
  );
  return json({ gekoppeld: false, ...uit });
}

async function billitAutomatisch(r: Req) {
  if (!billitAan(r.env)) throw fout(503, "Billit is nog niet gekoppeld.");
  const body = await leesJson(r.request, 500);
  const aan = body.aan === true;
  if (aan && r.url.protocol !== "https:" && !devModus(r))
    throw fout(400, "Billit stuurt meldingen enkel naar een https-adres.");
  const hooks = await zetAutomatisch(r.env, aan, `${r.url.origin}/api/portaal/billit/melding`);
  return json({ automatisch: hooks.length > 0 });
}

/** Billit meldt een nieuwe, gewijzigde of verwijderde factuur. We vragen ze daarna zelf opnieuw op. */
async function billitMelding(r: Req) {
  await beperk(r.env, `billit-melding:${ipVan(r)}`, 600, 3600);
  if (!billitAan(r.env)) throw fout(404, "Onbekend adres.");
  const body = await r.request.text();
  if (body.length > 20_000) throw fout(413, "Te groot.");
  if (!(await echteMelding(r.env, r.request.headers.get("billit-signature"), body)))
    throw fout(401, "Ongeldige handtekening.");
  let orderId: unknown;
  try {
    orderId = (JSON.parse(body) as Row).OrderID;
  } catch {
    throw fout(400, "Ongeldige melding.");
  }
  if (typeof orderId === "number" || (typeof orderId === "string" && /^\d{1,12}$/.test(orderId)))
    r.later(verwerkMelding(r.env, String(orderId)));
  return json({ ok: true });
}

const ROUTES: [string, string, Handler, Toegang][] = [
  ["POST", "login/code", loginCode, "publiek"],
  ["POST", "login/verifieer", loginVerifieer, "publiek"],
  ["POST", "uitloggen", uitloggen, "publiek"],
  ["POST", "uitloggen/overal", uitloggenOveral, "ingelogd"],
  ["POST", "tweestaps/start", tweestapsStart, "beheer"],
  ["POST", "tweestaps/bevestig", tweestapsBevestig, "beheer"],
  ["POST", "tweestaps/uit", tweestapsUit, "beheer"],
  ["GET", "beheer/logboek", logboek, "beheer"],
  ["GET", "sessie", sessie, "publiek"],
  ["GET", "ik", ik, "ingelogd"],
  ["PATCH", "ik", wijzigIk, "ingelogd"],
  ["GET", "overzicht", overzicht, "ingelogd"],
  ["GET", "projecten", projecten, "ingelogd"],
  ["POST", "projecten", nieuwProject, "beheer"],
  ["PATCH", "projecten/:id", wijzigProject, "beheer"],
  ["DELETE", "projecten/:id", wisProject, "beheer"],
  ["POST", "projecten/:id/mijlpalen", nieuweMijlpaal, "beheer"],
  ["PATCH", "mijlpalen/:id", wijzigMijlpaal, "beheer"],
  ["DELETE", "mijlpalen/:id", wisMijlpaal, "beheer"],
  ["POST", "updates", nieuweUpdate, "beheer"],
  ["DELETE", "updates/:id", wisUpdate, "beheer"],
  ["GET", "rapporten", rapporten, "ingelogd"],
  ["POST", "rapporten", nieuwRapport, "beheer"],
  ["DELETE", "rapporten/:id", wisRapport, "beheer"],
  ["GET", "aanvragen", aanvragen, "ingelogd"],
  ["POST", "aanvragen", nieuweAanvraag, "ingelogd"],
  ["GET", "aanvragen/:id", aanvraagDetail, "ingelogd"],
  ["PATCH", "aanvragen/:id", wijzigAanvraag, "ingelogd"],
  ["POST", "aanvragen/:id/berichten", nieuwBericht, "ingelogd"],
  ["GET", "facturen", facturen, "ingelogd"],
  ["POST", "facturen", nieuweFactuur, "beheer"],
  ["PATCH", "facturen/:id", wijzigFactuur, "beheer"],
  ["DELETE", "facturen/:id", wisFactuur, "beheer"],
  ["GET", "bestanden", bestanden, "ingelogd"],
  ["POST", "bestanden", uploadBestanden, "ingelogd"],
  ["GET", "bestanden/:id", downloadBestand, "ingelogd"],
  ["DELETE", "bestanden/:id", verwijderBestand, "ingelogd"],
  ["GET", "team", team, "ingelogd"],
  ["POST", "team", nieuwLid, "ingelogd"],
  ["DELETE", "team/:id", wisLid, "ingelogd"],
  ["POST", "team/:id/uitnodiging", nodigOpnieuwUit, "ingelogd"],
  ["GET", "beheer/klanten", beheerKlanten, "beheer"],
  ["POST", "beheer/klanten", nieuweKlant, "beheer"],
  ["PATCH", "beheer/klanten/:id", wijzigKlant, "beheer"],
  ["GET", "beheer/inbox", inbox, "beheer"],
  ["POST", "ai/rapport", aiRapport, "beheer"],
  ["POST", "ai/aanvragen/:id", aiAanvraag, "beheer"],
  ["GET", "beheer/koppelingen", koppelingen, "beheer"],
  ["POST", "beheer/koppelingen", keurKoppelingGoedRoute, "beheer"],
  ["GET", "beheer/koppelingen/:code", koppelingVanCode, "beheer"],
  ["DELETE", "beheer/koppelingen/:id", trekKoppelingInRoute, "beheer"],
  ["GET", "beheer/billit", billitStatus, "beheer"],
  ["POST", "beheer/billit/ophalen", billitOphalen, "beheer"],
  ["POST", "beheer/billit/automatisch", billitAutomatisch, "beheer"],
  ["POST", "beheer/billit/partijen/:id", billitPartij, "beheer"],
  ["POST", "billit/melding", billitMelding, "webhook"],
  ["POST", "script/koppel", koppelStart, "apparaat"],
  ["POST", "script/koppel/ophalen", koppelOphalen, "apparaat"],
  ["GET", "script/klanten", scriptKlanten, "script"],
  ["POST", "script/rapporten", scriptRapport, "script"],
];

const LOG_ACTIES: Record<string, string> = {
  "POST uitloggen/overal": "Overal uitgelogd",
  "POST tweestaps/start": "Tweestapsverificatie: instellen gestart",
  "POST tweestaps/bevestig": "Tweestapsverificatie aangezet",
  "POST tweestaps/uit": "Tweestapsverificatie uitgezet",
  "PATCH ik": "Eigen gegevens gewijzigd",
  "POST projecten": "Project aangemaakt",
  "PATCH projecten/:id": "Project gewijzigd",
  "DELETE projecten/:id": "Project verwijderd",
  "POST projecten/:id/mijlpalen": "Stap toegevoegd",
  "PATCH mijlpalen/:id": "Stap gewijzigd",
  "DELETE mijlpalen/:id": "Stap verwijderd",
  "POST updates": "Update geplaatst",
  "DELETE updates/:id": "Update verwijderd",
  "POST rapporten": "Maandrapport bewaard",
  "DELETE rapporten/:id": "Maandrapport verwijderd",
  "POST aanvragen": "Aanvraag ingediend",
  "PATCH aanvragen/:id": "Aanvraag gewijzigd",
  "POST aanvragen/:id/berichten": "Bericht bij aanvraag",
  "POST facturen": "Factuur toegevoegd",
  "PATCH facturen/:id": "Factuur gewijzigd",
  "DELETE facturen/:id": "Factuur verwijderd",
  "POST bestanden": "Bestand gedeeld",
  "GET bestanden/:id": "Bestand geopend",
  "DELETE bestanden/:id": "Bestand verwijderd",
  "POST team": "Collega uitgenodigd",
  "DELETE team/:id": "Collega verwijderd",
  "POST team/:id/uitnodiging": "Uitnodiging opnieuw gestuurd",
  "POST beheer/klanten": "Klant aangemaakt",
  "PATCH beheer/klanten/:id": "Klant gewijzigd",
  "POST ai/rapport": "AI: rapportsamenvatting",
  "POST ai/aanvragen/:id": "AI: aanvraag geanalyseerd",
  "POST beheer/koppelingen": "Rapportscript gekoppeld",
  "DELETE beheer/koppelingen/:id": "Rapportscript ontkoppeld",
  "POST beheer/billit/ophalen": "Billit: facturen opgehaald",
  "POST beheer/billit/automatisch": "Billit: automatisch bijwerken gewijzigd",
  "POST beheer/billit/partijen/:id": "Billit-klant gekoppeld of ontkoppeld",
};

/** Het patroon van de route die past (voor het logboek). */
function routeVan(method: string, segmenten: string[]) {
  return (
    ROUTES.find(
      ([m, patroon]) =>
        m === method &&
        patroon.split("/").length === segmenten.length &&
        patroon.split("/").every((deel, i) => deel.startsWith(":") || deel === segmenten[i]),
    )?.[1] ?? ""
  );
}

function zoek(method: string, segmenten: string[]) {
  let padBestaat = false;
  for (const [m, patroon, handler, toegang] of ROUTES) {
    const delen = patroon.split("/");
    if (delen.length !== segmenten.length) continue;
    const params: Record<string, string> = {};
    const past = delen.every((deel, i) => {
      if (deel.startsWith(":")) {
        params[deel.slice(1)] = segmenten[i];
        return /^[\w-]{1,64}$/.test(segmenten[i]);
      }
      return deel === segmenten[i];
    });
    if (!past) continue;
    padBestaat = true;
    if (m === method) return { handler, toegang, params };
  }
  throw fout(padBestaat ? 405 : 404, padBestaat ? "Methode niet toegestaan." : "Onbekend adres.");
}

export async function onRequest(context: Context): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  try {
    const pad = context.params.pad;
    const segmenten = (Array.isArray(pad) ? pad : pad ? [pad] : []).filter(Boolean);
    const { handler, toegang, params } = zoek(request.method, segmenten);

    // Wijzigingen met een cookie moeten van deze site komen. Het rapportscript gebruikt geen cookie.
    const zonderCookie = toegang === "apparaat" || toegang === "script" || toegang === "webhook";
    if (request.method !== "GET" && !zonderCookie) {
      const origin = request.headers.get("origin");
      if (origin !== url.origin) throw fout(403, "Verzoek geweigerd.");
    }

    await zorgVoorSchema(env);
    let script: { id: string; naam: string } | undefined;
    let user: Gebruiker | null = null;
    if (toegang === "script") {
      // Enkel de sleutel van een actieve koppeling; die geeft geen toegang tot de andere routes.
      script = (await scriptVanVerzoek(env, request)) ?? undefined;
      if (!script)
        throw fout(401, "Deze sleutel is ongeldig of ingetrokken. Koppel het script opnieuw.");
      user = {
        id: `script:${script.id}`,
        klant_id: null,
        email: "rapportscript",
        naam: `Rapportscript (${script.naam})`,
        rol: "lid",
        meldingen: 0,
      };
    } else if (toegang !== "publiek" && toegang !== "apparaat" && toegang !== "webhook") {
      user = await huidigeGebruiker(env, request);
      if (!user) throw fout(401, "Log opnieuw in.");
    }
    if (toegang === "beheer" && user!.rol !== "beheer") throw fout(403, "Dat kan enkel W3BVISION.");

    const later = (p: Promise<unknown>) =>
      context.waitUntil(p.catch((e) => console.error("portaal:", e)));
    const antwoord = await handler({
      request,
      env,
      url,
      params,
      user: user as Gebruiker,
      script,
      later,
    });

    // Logboek: elke geslaagde wijziging en elke download, met wie, welke klant en welk item.
    const route = routeVan(request.method, segmenten);
    const actie = LOG_ACTIES[`${request.method} ${route}`];
    if (actie && user && antwoord.status < 400)
      later(
        schrijfLog(env, {
          gebruiker: user,
          klantId:
            user.rol !== "beheer"
              ? user.klant_id
              : route.startsWith("beheer/klanten/")
                ? params.id
                : url.searchParams.get("klant"),
          actie,
          details: params.id ?? null,
          request,
        }),
      );
    return antwoord;
  } catch (e) {
    if (e instanceof HttpError) return json({ fout: e.message }, e.status);
    console.error("portaal: onverwachte fout", e);
    return json({ fout: "Er ging iets mis. Probeer het opnieuw of mail info@w3bvision.be." }, 500);
  }
}
