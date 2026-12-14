/**
 * Klantenportaal, serverkant (functions/api/portaal/[[pad]].ts): database, inloggen, sessies, opslag van
 * bestanden en mails. Alles draait als Cloudflare Pages Function.
 *
 * Bindingen en variabelen (Cloudflare Pages > Settings; nooit in git, de repository is openbaar):
 * - DB: D1-database met alle portaalgegevens. De tabellen maakt het portaal zelf aan (SCHEMA).
 * - BESTANDEN (R2-bucket) of BESTANDEN_KV (KV-namespace): de bestanden. R2 krijgt voorrang.
 * - ADMIN_EMAILS: komma-gescheiden adressen die als beheerder (W3BVISION) mogen inloggen.
 * - RESEND_API_KEY, MAIL_FROM, MAIL_TO, SITE_URL: dezelfde als voor het contactformulier.
 * - PORTAAL_GEHEIM: willekeurige tekst die de inlogcodes mee versleutelt (aanbevolen).
 * - Het rapportscript (scripts/maandrapport.mjs) koppel je in Beheer; het krijgt een eigen sleutel die enkel
 *   conceptrapporten mag klaarzetten (tabel koppelingen), geen algemene beheersleutel.
 * - PORTAAL_IBAN en PORTAAL_BEGUNSTIGDE: betaalgegevens bij de facturen, optioneel.
 * - BILLIT_API_KEY (geheim), optioneel BILLIT_OMGEVING=sandbox en BILLIT_PARTY_ID: facturen uit Billit.
 * - PORTAAL_DEV=1: enkel lokaal (wrangler pages dev): toont de inlogcode zonder mail.
 */
import { escapeHtml } from "../email/render";

/* ───────────── Minimale Cloudflare-types (geen extra pakket nodig) ───────────── */
export interface D1Result<T = Row> {
  results: T[];
  meta?: { changes?: number };
}
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Row>(): Promise<T | null>;
  all<T = Row>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}
export interface KVNamespace {
  get(key: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
  put(key: string, value: ArrayBuffer): Promise<void>;
  delete(key: string): Promise<void>;
}
export interface R2Bucket {
  put(
    key: string,
    value: ArrayBuffer,
    opts?: { httpMetadata?: { contentType?: string } },
  ): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream } | null>;
  delete(key: string): Promise<void>;
}
export type Row = Record<string, unknown>;

export interface Env {
  DB?: D1Database;
  BESTANDEN?: R2Bucket;
  BESTANDEN_KV?: KVNamespace;
  ADMIN_EMAILS?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  MAIL_TO?: string;
  SITE_URL?: string;
  PORTAAL_GEHEIM?: string;
  PORTAAL_IBAN?: string;
  PORTAAL_BEGUNSTIGDE?: string;
  PORTAAL_DEV?: string;
  /** AI-hulp voor beheer (lib/portaal/ai.ts); zonder sleutel staat ze uit. */
  ANTHROPIC_API_KEY?: string;
  PORTAAL_AI_MODEL?: string;
  /** Enkel lokaal met PORTAAL_DEV: een nagebootste Claude-API om zonder kosten te testen. */
  PORTAAL_AI_BASE_URL?: string;
  /** Billit (lib/portaal/billit.ts): de API-sleutel, eventueel sandbox en het bedrijf. */
  BILLIT_API_KEY?: string;
  BILLIT_OMGEVING?: string;
  BILLIT_PARTY_ID?: string;
  /** Enkel lokaal met PORTAAL_DEV: een nagebootste Billit. */
  BILLIT_API_URL?: string;
}

/* ───────────── HTTP ───────────── */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const fout = (status: number, message: string) => new HttpError(status, message);

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
}

/** Leest een JSON-body van hoogstens `max` bytes. */
export async function leesJson(request: Request, max = 50_000): Promise<Row> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) throw fout(415, "Verwacht JSON.");
  const text = await request.text();
  if (text.length > max) throw fout(413, "Te veel tekst in één keer.");
  try {
    const value = JSON.parse(text || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value as Row;
  } catch {
    throw fout(400, "Ongeldige gegevens.");
  }
}

/** Een tekstveld: verplicht of niet, ingekort tot `max` tekens. */
export function tekst(value: unknown, max: number, verplicht = false, veld = "Dit veld"): string {
  const out = typeof value === "string" ? value.trim().slice(0, max) : "";
  if (verplicht && !out) throw fout(400, `${veld} is verplicht.`);
  return out;
}
export function keuze<T extends string>(value: unknown, opties: readonly T[], standaard?: T): T {
  if (typeof value === "string" && (opties as readonly string[]).includes(value)) return value as T;
  if (standaard !== undefined) return standaard;
  throw fout(400, "Ongeldige keuze.");
}
const DATUM = /^\d{4}-\d{2}-\d{2}$/;
export function datum(value: unknown, verplicht = false): string | null {
  if (value === null || value === undefined || value === "") {
    if (verplicht) throw fout(400, "Datum is verplicht.");
    return null;
  }
  if (typeof value !== "string" || !DATUM.test(value) || Number.isNaN(Date.parse(value)))
    throw fout(400, "Ongeldige datum.");
  return value;
}
export const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
export function emailAdres(value: unknown): string {
  const email = typeof value === "string" ? value.trim().toLowerCase().slice(0, 200) : "";
  if (!EMAIL.test(email)) throw fout(400, "Vul een geldig e-mailadres in.");
  return email;
}

/** Een webadres: enkel http(s), "bedrijf.be" wordt "https://bedrijf.be". Leeg mag. */
export function webadres(value: unknown): string | null {
  const ruw = tekst(value, 200);
  if (!ruw) return null;
  const metSchema = /^[a-z][a-z0-9+.-]*:/i.test(ruw) ? ruw : `https://${ruw}`;
  let url: URL;
  try {
    url = new URL(metSchema);
  } catch {
    throw fout(400, "Vul een geldig webadres in, bv. https://bedrijf.be.");
  }
  if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes("."))
    throw fout(400, "Vul een geldig webadres in, bv. https://bedrijf.be.");
  return url.toString();
}

export const nu = () => new Date().toISOString();
export const nieuwId = () => crypto.randomUUID();

/* ───────────── Database ───────────── */
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS klanten (id TEXT PRIMARY KEY, naam TEXT NOT NULL, website TEXT, pakket TEXT,
    notities TEXT, actief INTEGER NOT NULL DEFAULT 1, aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS gebruikers (id TEXT PRIMARY KEY, klant_id TEXT, email TEXT NOT NULL UNIQUE,
    naam TEXT, rol TEXT NOT NULL, meldingen INTEGER NOT NULL DEFAULT 1, aangemaakt TEXT NOT NULL,
    laatst_ingelogd TEXT)`,
  `CREATE TABLE IF NOT EXISTS logincodes (email TEXT PRIMARY KEY, hash TEXT NOT NULL, verloopt INTEGER NOT NULL,
    pogingen INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS sessies (hash TEXT PRIMARY KEY, gebruiker_id TEXT NOT NULL, verloopt INTEGER NOT NULL,
    aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS limieten (sleutel TEXT PRIMARY KEY, aantal INTEGER NOT NULL, venster INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS projecten (id TEXT PRIMARY KEY, klant_id TEXT NOT NULL, titel TEXT NOT NULL,
    omschrijving TEXT, status TEXT NOT NULL DEFAULT 'bezig', start TEXT, deadline TEXT, aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS mijlpalen (id TEXT PRIMARY KEY, project_id TEXT NOT NULL, titel TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'gepland', deadline TEXT, klaar_op TEXT, volgorde INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS updates (id TEXT PRIMARY KEY, klant_id TEXT NOT NULL, project_id TEXT, auteur_id TEXT,
    titel TEXT NOT NULL, tekst TEXT, aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS rapporten (id TEXT PRIMARY KEY, klant_id TEXT NOT NULL, maand TEXT NOT NULL,
    samenvatting TEXT, cijfers TEXT, bestand_id TEXT, aangemaakt TEXT NOT NULL, UNIQUE (klant_id, maand))`,
  `CREATE TABLE IF NOT EXISTS aanvragen (id TEXT PRIMARY KEY, nummer INTEGER NOT NULL, klant_id TEXT NOT NULL,
    auteur_id TEXT, soort TEXT NOT NULL, prioriteit TEXT NOT NULL, titel TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'nieuw', aangemaakt TEXT NOT NULL, bijgewerkt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS berichten (id TEXT PRIMARY KEY, aanvraag_id TEXT NOT NULL, auteur_id TEXT,
    tekst TEXT NOT NULL, aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS facturen (id TEXT PRIMARY KEY, klant_id TEXT NOT NULL, nummer TEXT NOT NULL,
    omschrijving TEXT, datum TEXT NOT NULL, vervaldag TEXT, bedrag INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'open', betaald_op TEXT, mededeling TEXT, bestand_id TEXT, aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS bestanden (id TEXT PRIMARY KEY, klant_id TEXT NOT NULL, auteur_id TEXT,
    naam TEXT NOT NULL, grootte INTEGER NOT NULL, type TEXT NOT NULL, sleutel TEXT NOT NULL,
    soort TEXT NOT NULL DEFAULT 'gedeeld', aanvraag_id TEXT, bericht_id TEXT, aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tweestaps (gebruiker_id TEXT PRIMARY KEY, geheim TEXT NOT NULL,
    actief INTEGER NOT NULL DEFAULT 0, laatste_stap INTEGER NOT NULL DEFAULT 0, aangemaakt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS logboek (id TEXT PRIMARY KEY, moment TEXT NOT NULL, gebruiker_id TEXT, wie TEXT,
    klant_id TEXT, actie TEXT NOT NULL, details TEXT, bron TEXT)`,
  `CREATE TABLE IF NOT EXISTS koppelingen (id TEXT PRIMARY KEY, naam TEXT NOT NULL, code_hash TEXT NOT NULL,
    apparaat_hash TEXT, sleutel_hash TEXT, status TEXT NOT NULL, verloopt INTEGER NOT NULL,
    goedgekeurd_door TEXT, aangemaakt TEXT NOT NULL, laatst_gebruikt TEXT)`,
  // Billit (lib/portaal/billit.ts): toestand, de klanten in Billit en facturen die op een koppeling wachten.
  `CREATE TABLE IF NOT EXISTS billit_staat (sleutel TEXT PRIMARY KEY, waarde TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS billit_partijen (party_id TEXT PRIMARY KEY, naam TEXT NOT NULL, btw TEXT, email TEXT,
    klant_id TEXT, genegeerd INTEGER NOT NULL DEFAULT 0, gezien TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS billit_wachtend (order_id TEXT PRIMARY KEY, party_id TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS logboek_moment ON logboek (moment)`,
  `CREATE INDEX IF NOT EXISTS logboek_klant ON logboek (klant_id, moment)`,
  `CREATE INDEX IF NOT EXISTS gebruikers_klant ON gebruikers (klant_id)`,
  `CREATE INDEX IF NOT EXISTS projecten_klant ON projecten (klant_id)`,
  `CREATE INDEX IF NOT EXISTS mijlpalen_project ON mijlpalen (project_id)`,
  `CREATE INDEX IF NOT EXISTS updates_klant ON updates (klant_id, aangemaakt)`,
  `CREATE INDEX IF NOT EXISTS aanvragen_klant ON aanvragen (klant_id, bijgewerkt)`,
  `CREATE INDEX IF NOT EXISTS berichten_aanvraag ON berichten (aanvraag_id, aangemaakt)`,
  `CREATE INDEX IF NOT EXISTS facturen_klant ON facturen (klant_id, datum)`,
  `CREATE INDEX IF NOT EXISTS bestanden_klant ON bestanden (klant_id, soort, aangemaakt)`,
];

let schemaKlaar: Promise<unknown> | null = null;
/** Maakt de tabellen aan bij de eerste vraag van deze instantie (CREATE ... IF NOT EXISTS). */
export function db(env: Env): D1Database {
  const database = env.DB;
  if (!database)
    throw fout(503, "Het klantenportaal is nog niet ingesteld (de database ontbreekt).");
  return database;
}
/** Kolommen die later bijkwamen: bestaat de kolom al, dan negeren we de fout. */
const NIEUWE_KOLOMMEN = [
  "ALTER TABLE klanten ADD COLUMN pakket_keuze TEXT",
  // Conceptrapporten (van het rapportscript) ziet de klant pas na Publiceren.
  "ALTER TABLE rapporten ADD COLUMN status TEXT NOT NULL DEFAULT 'gepubliceerd'",
  "ALTER TABLE rapporten ADD COLUMN gedaan TEXT",
  "ALTER TABLE rapporten ADD COLUMN volgende TEXT",
  "ALTER TABLE rapporten ADD COLUMN bron TEXT",
  // Facturen uit Billit: herkomst, het nummer in Billit, de Billit-klant en de laatste wijziging daar.
  "ALTER TABLE facturen ADD COLUMN bron TEXT",
  "ALTER TABLE facturen ADD COLUMN extern_id TEXT",
  "ALTER TABLE facturen ADD COLUMN extern_partij TEXT",
  "ALTER TABLE facturen ADD COLUMN extern_gewijzigd TEXT",
];

export async function zorgVoorSchema(env: Env) {
  const database = db(env);
  schemaKlaar ??= database
    .batch(SCHEMA.map((sql) => database.prepare(sql)))
    .then(() =>
      Promise.all(
        NIEUWE_KOLOMMEN.map((sql) =>
          database
            .prepare(sql)
            .run()
            .catch((e: unknown) => {
              if (!/duplicate column/i.test(String(e))) throw e;
            }),
        ),
      ),
    )
    .catch((e) => {
      schemaKlaar = null;
      throw e;
    });
  await schemaKlaar;
}

export async function alle<T = Row>(env: Env, sql: string, ...waarden: unknown[]) {
  return (
    await db(env)
      .prepare(sql)
      .bind(...waarden)
      .all<T>()
  ).results;
}
export async function een<T = Row>(env: Env, sql: string, ...waarden: unknown[]) {
  return db(env)
    .prepare(sql)
    .bind(...waarden)
    .first<T>();
}
export async function voer(env: Env, sql: string, ...waarden: unknown[]) {
  return db(env)
    .prepare(sql)
    .bind(...waarden)
    .run();
}

/* ───────────── Inloggen en sessies ───────────── */
export interface Gebruiker {
  id: string;
  klant_id: string | null;
  email: string;
  naam: string | null;
  rol: "beheer" | "eigenaar" | "lid";
  meldingen: number;
}

const COOKIE = "w3b_portaal";
const SESSIE_DAGEN = 30;
/** Beheer ziet alle klanten: een kortere sessie, één werkdag. */
const BEHEER_SESSIE_UREN = 12;
const CODE_MINUTEN = 10;
const MAX_POGINGEN = 3;

const enc = new TextEncoder();
async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function willekeurig(bytes = 32) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...data)).replace(/[+/=]/g, (c) =>
    c === "+" ? "-" : c === "/" ? "_" : "",
  );
}
/** Vergelijkt twee teksten in constante tijd. */
export function gelijk(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const isBeheerAdres = (env: Env, email: string) =>
  (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
    .includes(email);

/** Telt pogingen per sleutel binnen een venster; gooit 429 boven het maximum. */
export async function beperk(env: Env, ruweSleutel: string, max: number, vensterSec: number) {
  const now = Math.floor(Date.now() / 1000);
  // Gehasht: geen IP-adressen of e-mailadressen leesbaar in de tabel.
  const sleutel = await sha256(ruweSleutel);
  const rij = await een<{ aantal: number; venster: number }>(
    env,
    "SELECT aantal, venster FROM limieten WHERE sleutel = ?",
    sleutel,
  );
  if (!rij || now - rij.venster >= vensterSec) {
    await voer(env, "DELETE FROM limieten WHERE venster < ?", now - 2 * 86400);
    await voer(
      env,
      "INSERT INTO limieten (sleutel, aantal, venster) VALUES (?, 1, ?) ON CONFLICT (sleutel) DO UPDATE SET aantal = 1, venster = excluded.venster",
      sleutel,
      now,
    );
    return;
  }
  if (rij.aantal >= max) throw fout(429, "Te veel pogingen. Probeer het over een tijdje opnieuw.");
  await voer(env, "UPDATE limieten SET aantal = aantal + 1 WHERE sleutel = ?", sleutel);
}

/** PORTAAL_GEHEIM is verplicht; enkel lokaal (PORTAAL_DEV) mag een vaste testwaarde. */
function geheim(env: Env) {
  if (env.PORTAAL_GEHEIM && env.PORTAAL_GEHEIM.length >= 24) return env.PORTAAL_GEHEIM;
  if (env.PORTAAL_DEV === "1") return "lokaal-testgeheim-niet-voor-productie";
  throw fout(503, "Het klantenportaal is nog niet volledig ingesteld (PORTAAL_GEHEIM ontbreekt).");
}

const codeHash = (env: Env, email: string, code: string) =>
  sha256(`${geheim(env)}:${email}:${code}`);

/** Maakt een inlogcode van zes cijfers aan (de vorige vervalt) en geeft hem terug. */
export async function maakCode(env: Env, email: string) {
  const getal = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  const code = String(getal).padStart(6, "0");
  const verloopt = Math.floor(Date.now() / 1000) + CODE_MINUTEN * 60;
  await voer(
    env,
    "INSERT INTO logincodes (email, hash, verloopt, pogingen) VALUES (?, ?, ?, 0) ON CONFLICT (email) DO UPDATE SET hash = excluded.hash, verloopt = excluded.verloopt, pogingen = 0",
    email,
    await codeHash(env, email, code),
    verloopt,
  );
  return code;
}

/** Controleert de code; na drie foute pogingen of tien minuten vervalt hij.
 *  Met verbruik=false blijft hij geldig (voor de tweede stap met de app). */
export async function controleerCode(env: Env, email: string, code: string, verbruik = true) {
  const rij = await een<{ hash: string; verloopt: number; pogingen: number }>(
    env,
    "SELECT hash, verloopt, pogingen FROM logincodes WHERE email = ?",
    email,
  );
  const ongeldig = fout(400, "Deze code klopt niet of is verlopen. Vraag een nieuwe code aan.");
  if (!rij || rij.verloopt < Date.now() / 1000 || rij.pogingen >= MAX_POGINGEN) throw ongeldig;
  if (!gelijk(rij.hash, await codeHash(env, email, code))) {
    await telPoging(env, email);
    throw ongeldig;
  }
  if (verbruik) await verbruikCode(env, email);
}
/** Een foute poging telt mee voor de code van dit adres (ook een foute code uit de app). */
export const telPoging = (env: Env, email: string) =>
  voer(env, "UPDATE logincodes SET pogingen = pogingen + 1 WHERE email = ?", email);
export const verbruikCode = (env: Env, email: string) =>
  voer(env, "DELETE FROM logincodes WHERE email = ?", email);

export async function maakSessie(
  env: Env,
  gebruikerId: string,
  secure: boolean,
  rol: Gebruiker["rol"],
) {
  const token = willekeurig();
  const duur = rol === "beheer" ? BEHEER_SESSIE_UREN * 3600 : SESSIE_DAGEN * 86400;
  const verloopt = Math.floor(Date.now() / 1000) + duur;
  await voer(
    env,
    "INSERT INTO sessies (hash, gebruiker_id, verloopt, aangemaakt) VALUES (?, ?, ?, ?)",
    await sha256(token),
    gebruikerId,
    verloopt,
    nu(),
  );
  await voer(env, "UPDATE gebruikers SET laatst_ingelogd = ? WHERE id = ?", nu(), gebruikerId);
  // Opruimen: verlopen sessies en codes.
  await voer(env, "DELETE FROM sessies WHERE verloopt < ?", Math.floor(Date.now() / 1000));
  return `${COOKIE}=${token}; Path=/api/portaal; HttpOnly; SameSite=Lax; Max-Age=${duur}${secure ? "; Secure" : ""}`;
}

export const wisCookie = (secure: boolean) =>
  `${COOKIE}=; Path=/api/portaal; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;

function cookieToken(request: Request) {
  const header = request.headers.get("cookie") ?? "";
  for (const deel of header.split(";")) {
    const [naam, ...rest] = deel.trim().split("=");
    if (naam === COOKIE) return rest.join("=");
  }
  return null;
}

/** De ingelogde gebruiker (sessiecookie), of null. Scripts loggen niet zo in: zie koppelingen hieronder. */
export async function huidigeGebruiker(env: Env, request: Request): Promise<Gebruiker | null> {
  const token = cookieToken(request);
  if (!token) return null;
  const gebruiker = await een<Gebruiker>(
    env,
    `SELECT g.id, g.klant_id, g.email, g.naam, g.rol, g.meldingen FROM sessies s
     JOIN gebruikers g ON g.id = s.gebruiker_id
     LEFT JOIN klanten k ON k.id = g.klant_id
     WHERE s.hash = ? AND s.verloopt > ? AND (g.rol = 'beheer' OR k.actief = 1)`,
    await sha256(token),
    Math.floor(Date.now() / 1000),
  );
  // Beheer enkel zolang het adres in ADMIN_EMAILS staat: eruit halen trekt de rechten meteen in.
  if (gebruiker?.rol === "beheer" && !isBeheerAdres(env, gebruiker.email)) return null;
  return gebruiker;
}

/* ───────────── Koppeling met het rapportscript ───────────── */
/*
 * Zoals "inloggen op een tv": het script vraagt een code, beheer keurt die goed in het portaal (met sessie en
 * eventueel tweestaps), daarna haalt het script één keer een eigen sleutel op. Die sleutel staat gehasht in D1,
 * mag enkel conceptrapporten klaarzetten en de klantenlijst lezen, en is in Beheer in te trekken.
 */
const KOPPEL_SECONDEN = 10 * 60;
const KOPPEL_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // geen I, O, 0 of 1: makkelijk over te lezen

function koppelCode() {
  // 256 is een veelvoud van 32: elke letter even waarschijnlijk.
  const tekens = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => KOPPEL_LETTERS[b % 32]);
  return `${tekens.slice(0, 4).join("")}-${tekens.slice(4).join("")}`;
}
/** "abcd efgh" of "ABCD-EFGH" → "ABCD-EFGH"; iets anders → null. */
export function schoonKoppelCode(value: unknown) {
  const s = String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (s.length !== 8 || [...s].some((c) => !KOPPEL_LETTERS.includes(c))) return null;
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}

export async function startKoppeling(env: Env, naam: string) {
  const nu_ = Math.floor(Date.now() / 1000);
  await voer(
    env,
    "DELETE FROM koppelingen WHERE status IN ('wacht', 'goedgekeurd') AND verloopt < ?",
    nu_ - 3600,
  );
  const code = koppelCode();
  const apparaat = willekeurig();
  await voer(
    env,
    "INSERT INTO koppelingen (id, naam, code_hash, apparaat_hash, status, verloopt, aangemaakt) VALUES (?, ?, ?, ?, 'wacht', ?, ?)",
    crypto.randomUUID(),
    naam,
    await sha256(code),
    await sha256(apparaat),
    nu_ + KOPPEL_SECONDEN,
    new Date().toISOString(),
  );
  return { code, apparaat, verloopt: nu_ + KOPPEL_SECONDEN };
}

/** Wat beheer ziet voor het goedkeurt (naam van de computer), of null als de code niet (meer) geldt. */
export async function wachtendeKoppeling(env: Env, code: string) {
  return een<{ id: string; naam: string; aangemaakt: string }>(
    env,
    "SELECT id, naam, aangemaakt FROM koppelingen WHERE code_hash = ? AND status = 'wacht' AND verloopt > ?",
    await sha256(code),
    Math.floor(Date.now() / 1000),
  );
}

export async function keurKoppelingGoed(env: Env, code: string, door: string) {
  const k = await wachtendeKoppeling(env, code);
  if (!k) throw fout(404, "Deze code is onbekend of verlopen. Start de koppeling opnieuw.");
  await voer(
    env,
    "UPDATE koppelingen SET status = 'goedgekeurd', goedgekeurd_door = ? WHERE id = ? AND status = 'wacht'",
    door,
    k.id,
  );
  return k;
}

/** Voor het script: wacht nog, of de sleutel (precies één keer). */
export async function haalKoppelingOp(
  env: Env,
  apparaat: string,
): Promise<{ wacht: true } | { sleutel: string; naam: string }> {
  const nu_ = Math.floor(Date.now() / 1000);
  const k = await een<{ id: string; naam: string; status: string; verloopt: number }>(
    env,
    "SELECT id, naam, status, verloopt FROM koppelingen WHERE apparaat_hash = ?",
    await sha256(apparaat),
  );
  if (!k || k.verloopt < nu_ || !["wacht", "goedgekeurd"].includes(k.status))
    throw fout(410, "Deze koppeling is verlopen. Start ze opnieuw.");
  if (k.status === "wacht") return { wacht: true };
  const sleutel = willekeurig();
  const uit = await voer(
    env,
    "UPDATE koppelingen SET status = 'actief', sleutel_hash = ?, apparaat_hash = NULL, code_hash = '' WHERE id = ? AND status = 'goedgekeurd'",
    await sha256(sleutel),
    k.id,
  );
  if (!uit.meta?.changes) throw fout(410, "Deze koppeling is al opgehaald.");
  return { sleutel, naam: k.naam };
}

/** De koppeling achter "Authorization: Bearer <sleutel>", of null. */
export async function scriptVanVerzoek(env: Env, request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const sleutel = auth.slice(7).trim();
  if (sleutel.length < 32) return null;
  const k = await een<{ id: string; naam: string }>(
    env,
    "SELECT id, naam FROM koppelingen WHERE sleutel_hash = ? AND status = 'actief'",
    await sha256(sleutel),
  );
  if (k)
    await voer(
      env,
      "UPDATE koppelingen SET laatst_gebruikt = ? WHERE id = ?",
      new Date().toISOString(),
      k.id,
    );
  return k;
}

/** Gekoppeld, of goedgekeurd terwijl het script zijn sleutel nog ophaalt. */
export const actieveKoppelingen = (env: Env) =>
  alle<{
    id: string;
    naam: string;
    status: "goedgekeurd" | "actief";
    aangemaakt: string;
    laatst_gebruikt: string | null;
    goedgekeurd_door: string | null;
  }>(
    env,
    `SELECT id, naam, status, aangemaakt, laatst_gebruikt, goedgekeurd_door FROM koppelingen
     WHERE status = 'actief' OR (status = 'goedgekeurd' AND verloopt > ?) ORDER BY aangemaakt DESC`,
    Math.floor(Date.now() / 1000),
  );

export async function trekKoppelingIn(env: Env, id: string) {
  const uit = await voer(
    env,
    "UPDATE koppelingen SET status = 'ingetrokken', sleutel_hash = NULL, apparaat_hash = NULL WHERE id = ? AND status IN ('goedgekeurd', 'actief')",
    id,
  );
  if (!uit.meta?.changes) throw fout(404, "Koppeling niet gevonden.");
}

export async function sluitSessie(env: Env, request: Request) {
  const token = cookieToken(request);
  if (token) await voer(env, "DELETE FROM sessies WHERE hash = ?", await sha256(token));
}

/** Sluit alle sessies van een gebruiker, behalve eventueel de huidige. */
export async function sluitAlleSessies(env: Env, gebruikerId: string, behalve?: Request) {
  const token = behalve ? cookieToken(behalve) : null;
  await voer(
    env,
    "DELETE FROM sessies WHERE gebruiker_id = ? AND hash <> ?",
    gebruikerId,
    token ? await sha256(token) : "",
  );
}

/* ───────────── Tweestapsverificatie (app met codes, RFC 6238) ───────────── */
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function naarBase32(bytes: Uint8Array) {
  let bits = 0;
  let waarde = 0;
  let uit = "";
  for (const b of bytes) {
    waarde = (waarde << 8) | b;
    bits += 8;
    while (bits >= 5) {
      uit += B32[(waarde >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) uit += B32[(waarde << (5 - bits)) & 31];
  return uit;
}
function vanBase32(tekst: string) {
  let bits = 0;
  let waarde = 0;
  const uit: number[] = [];
  for (const teken of tekst.toUpperCase().replace(/[\s=]/g, "")) {
    const i = B32.indexOf(teken);
    if (i < 0) throw new Error("Ongeldige base32");
    waarde = (waarde << 5) | i;
    bits += 5;
    if (bits >= 8) {
      uit.push((waarde >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(uit);
}
async function hotp(sleutel: Uint8Array<ArrayBuffer>, teller: number) {
  const bericht = new DataView(new ArrayBuffer(8));
  bericht.setUint32(0, Math.floor(teller / 2 ** 32));
  bericht.setUint32(4, teller >>> 0);
  const key = await crypto.subtle.importKey(
    "raw",
    sleutel,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, bericht.buffer));
  const o = h[h.length - 1] & 15;
  const getal =
    (((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1_000_000;
  return String(getal).padStart(6, "0");
}

// Het geheim van de app staat versleuteld in de database (AES-GCM, sleutel afgeleid van PORTAAL_GEHEIM).
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const vanB64 = (tekst: string) => Uint8Array.from(atob(tekst), (c) => c.charCodeAt(0));
async function aesSleutel(env: Env) {
  const basis = await crypto.subtle.importKey("raw", enc.encode(geheim(env)), "HKDF", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: enc.encode("w3b-portaal-tweestaps"), info: new Uint8Array() },
    basis,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
async function versleutel(env: Env, tekst: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesSleutel(env), enc.encode(tekst));
  return `${b64(iv)}.${b64(new Uint8Array(data))}`;
}
async function ontsleutel(env: Env, waarde: string) {
  const [iv, data] = waarde.split(".");
  try {
    const uit = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: vanB64(iv) },
      await aesSleutel(env),
      vanB64(data),
    );
    return new TextDecoder().decode(uit);
  } catch {
    throw fout(
      500,
      "Tweestapsverificatie kan niet gecontroleerd worden. Werd PORTAAL_GEHEIM gewijzigd? Zie LEESMIJ.",
    );
  }
}

export async function heeftTweestaps(env: Env, gebruikerId: string) {
  return !!(await een(
    env,
    "SELECT 1 AS x FROM tweestaps WHERE gebruiker_id = ? AND actief = 1",
    gebruikerId,
  ));
}

/** Maakt een nieuw geheim aan (nog niet actief) en geeft het terug in base32. */
export async function startTweestaps(env: Env, gebruikerId: string) {
  const nieuw = naarBase32(crypto.getRandomValues(new Uint8Array(20)));
  await voer(
    env,
    "INSERT INTO tweestaps (gebruiker_id, geheim, actief, laatste_stap, aangemaakt) VALUES (?, ?, 0, 0, ?) ON CONFLICT (gebruiker_id) DO UPDATE SET geheim = excluded.geheim, actief = 0, laatste_stap = 0, aangemaakt = excluded.aangemaakt",
    gebruikerId,
    await versleutel(env, nieuw),
    nu(),
  );
  return nieuw;
}

/** Controleert een code uit de app (30 seconden, één stap speling) en weigert hergebruik. */
export async function controleerTweestaps(
  env: Env,
  gebruikerId: string,
  code: string,
  actief: boolean,
) {
  const rij = await een<{ geheim: string; laatste_stap: number }>(
    env,
    "SELECT geheim, laatste_stap FROM tweestaps WHERE gebruiker_id = ? AND actief = ?",
    gebruikerId,
    actief ? 1 : 0,
  );
  if (!rij || !/^\d{6}$/.test(code)) return false;
  const sleutel = vanBase32(await ontsleutel(env, rij.geheim));
  const stap = Math.floor(Date.now() / 30_000);
  for (const d of [0, -1, 1]) {
    if (stap + d <= rij.laatste_stap) continue;
    if (gelijk(await hotp(sleutel, stap + d), code)) {
      await voer(
        env,
        "UPDATE tweestaps SET laatste_stap = ? WHERE gebruiker_id = ?",
        stap + d,
        gebruikerId,
      );
      return true;
    }
  }
  return false;
}

/* ───────────── Logboek ───────────── */
/** Wie deed wat, wanneer. Het IP-adres staat er enkel als korte hash in (bron), na een jaar gewist. */
export async function schrijfLog(
  env: Env,
  regel: {
    gebruiker?: Pick<Gebruiker, "id" | "email"> | null;
    wie?: string;
    klantId?: string | null;
    actie: string;
    details?: string | null;
    request?: Request;
  },
) {
  const ip = regel.request?.headers.get("cf-connecting-ip");
  await voer(
    env,
    "INSERT INTO logboek (id, moment, gebruiker_id, wie, klant_id, actie, details, bron) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    nieuwId(),
    nu(),
    regel.gebruiker?.id ?? null,
    regel.wie ?? regel.gebruiker?.email ?? null,
    regel.klantId ?? null,
    regel.actie,
    regel.details ?? null,
    ip ? (await sha256(`${env.PORTAAL_GEHEIM ?? ""}:ip:${ip}`)).slice(0, 10) : null,
  );
}
export const ruimLogOp = (env: Env) =>
  voer(
    env,
    "DELETE FROM logboek WHERE moment < ?",
    new Date(Date.now() - 365 * 86400_000).toISOString(),
  );

/* ───────────── Bestanden ───────────── */
export const MAX_BESTAND = 20 * 1024 * 1024;
const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  csv: "text/csv",
  txt: "text/plain",
  zip: "application/zip",
  mp4: "video/mp4",
  mov: "video/quicktime",
  ai: "application/postscript",
  eps: "application/postscript",
  psd: "image/vnd.adobe.photoshop",
};
export const TOEGESTANE_EXTENSIES = Object.keys(TYPES);

/** Controleert naam, extensie en grootte; geeft een veilige naam en het type terug. */
export function controleerBestand(bestand: File) {
  const naam =
    bestand.name
      .replace(/[\\/\u0000-\u001f<>:"|?*]+/g, "_")
      .trim()
      .slice(-140) || "bestand";
  const ext = naam.includes(".") ? naam.split(".").pop()!.toLowerCase() : "";
  if (!TYPES[ext])
    throw fout(
      415,
      `Dit soort bestand (${ext || "zonder extensie"}) kan niet. Probeer pdf, foto, Office, zip of video.`,
    );
  if (bestand.size > MAX_BESTAND) throw fout(413, `${naam} is groter dan 20 MB.`);
  if (bestand.size === 0) throw fout(400, `${naam} is leeg.`);
  return { naam, type: TYPES[ext] };
}

export async function bewaarBestand(env: Env, sleutel: string, data: ArrayBuffer, type: string) {
  if (env.BESTANDEN)
    await env.BESTANDEN.put(sleutel, data, { httpMetadata: { contentType: type } });
  else if (env.BESTANDEN_KV) await env.BESTANDEN_KV.put(sleutel, data);
  else throw fout(503, "De opslag voor bestanden is nog niet ingesteld.");
}
export async function haalBestand(env: Env, sleutel: string): Promise<BodyInit | null> {
  if (env.BESTANDEN) return (await env.BESTANDEN.get(sleutel))?.body ?? null;
  if (env.BESTANDEN_KV) return env.BESTANDEN_KV.get(sleutel, "arrayBuffer");
  return null;
}
export async function wisBestand(env: Env, sleutel: string) {
  if (env.BESTANDEN) await env.BESTANDEN.delete(sleutel);
  else if (env.BESTANDEN_KV) await env.BESTANDEN_KV.delete(sleutel);
}

/* ───────────── Mail ───────────── */
const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "W3BVISION <info@w3bvision.be>";

/** Of de site nog op een gedeeld adres (*.pages.dev) staat: dan geen links in de mail (zie lib/email/lead-mail.ts). */
function deelsAdres(env: Env) {
  try {
    return /\.pages\.dev$/i.test(new URL(env.SITE_URL ?? "").hostname);
  } catch {
    return true;
  }
}

/** Eenvoudige mail in de huisstijl: titel, alinea's en (op het eigen domein) een knop naar het portaal. */
export function portaalMail(
  env: Env,
  opts: { titel: string; alineas: string[]; pad?: string; groot?: string },
) {
  const link = !deelsAdres(env) && opts.pad ? `${env.SITE_URL}${opts.pad}` : null;
  const html =
    `<div style="background:#f3f4f7;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#15171b">` +
    `<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e3e6ee">` +
    `<div style="background:#12141b;padding:22px 28px;color:#ffffff;font-weight:800;letter-spacing:.08em;font-size:15px">W3BVISION <span style="color:#93a5e8;font-weight:600;letter-spacing:.02em">· Klantenportaal</span></div>` +
    `<div style="padding:28px">` +
    `<h1 style="margin:0 0 14px;font-size:21px;line-height:28px">${escapeHtml(opts.titel)}</h1>` +
    opts.alineas
      .map(
        (a) =>
          `<p style="margin:0 0 12px;font-size:15px;line-height:23px;color:#3a3f4b">${escapeHtml(a)}</p>`,
      )
      .join("") +
    (opts.groot
      ? `<p style="margin:18px 0;font-size:34px;letter-spacing:.3em;font-weight:800;color:#2a3f96">${escapeHtml(opts.groot)}</p>`
      : "") +
    (link
      ? `<p style="margin:22px 0 4px"><a href="${escapeHtml(link)}" style="display:inline-block;background:#1d2029;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:6px;font-weight:700">Open je klantenportaal</a></p>`
      : "") +
    `</div><div style="padding:16px 28px;border-top:1px solid #e3e6ee;font-size:12px;color:#7a7f8c">W3BVISION · info@w3bvision.be</div>` +
    `</div></div>`;
  const text = [
    opts.titel,
    "",
    ...opts.alineas,
    ...(opts.groot ? ["", opts.groot] : []),
    ...(link ? ["", link] : []),
  ].join("\n");
  return { html, text };
}

export async function verstuur(
  env: Env,
  mail: { aan: string[]; onderwerp: string; html: string; text: string; antwoordAan?: string },
) {
  const aan = [...new Set(mail.aan.filter((a) => EMAIL.test(a)))];
  if (!aan.length) return false;
  if (!env.RESEND_API_KEY) {
    if (env.PORTAAL_DEV === "1")
      console.log(`[portaal] mail naar ${aan.join(", ")}: ${mail.onderwerp}`);
    return false;
  }
  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.MAIL_FROM || DEFAULT_FROM,
        to: aan,
        subject: mail.onderwerp,
        html: mail.html,
        text: mail.text,
        ...(mail.antwoordAan ? { reply_to: mail.antwoordAan } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("portaal: Resend antwoordde", response.status);
    return response.ok;
  } catch (e) {
    console.error("portaal: mail mislukt", e);
    return false;
  }
}

/** Adressen van de klant die meldingen willen. */
export async function klantAdressen(env: Env, klantId: string) {
  const rijen = await alle<{ email: string }>(
    env,
    "SELECT email FROM gebruikers WHERE klant_id = ? AND meldingen = 1",
    klantId,
  );
  return rijen.map((r) => r.email);
}
export const teamAdres = (env: Env) => env.MAIL_TO || "info@w3bvision.be";
