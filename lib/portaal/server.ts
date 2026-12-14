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
 * - PORTAAL_API_TOKEN: voor scripts/maandrapport.mjs (rapporten uploaden), optioneel.
 * - PORTAAL_IBAN en PORTAAL_BEGUNSTIGDE: betaalgegevens bij de facturen, optioneel.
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
  PORTAAL_API_TOKEN?: string;
  PORTAAL_IBAN?: string;
  PORTAAL_BEGUNSTIGDE?: string;
  PORTAAL_DEV?: string;
  /** AI-hulp voor beheer (lib/portaal/ai.ts); zonder sleutel staat ze uit. */
  ANTHROPIC_API_KEY?: string;
  PORTAAL_AI_MODEL?: string;
  /** Enkel lokaal met PORTAAL_DEV: een nagebootste Claude-API om zonder kosten te testen. */
  PORTAAL_AI_BASE_URL?: string;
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
export async function zorgVoorSchema(env: Env) {
  const database = db(env);
  schemaKlaar ??= database.batch(SCHEMA.map((sql) => database.prepare(sql))).catch((e) => {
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
const CODE_MINUTEN = 10;
const MAX_POGINGEN = 5;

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

const codeHash = (env: Env, email: string, code: string) =>
  sha256(`${env.PORTAAL_GEHEIM ?? "w3b-portaal"}:${email}:${code}`);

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

/** Controleert de code; na vijf foute pogingen of tien minuten vervalt hij. */
export async function controleerCode(env: Env, email: string, code: string) {
  const rij = await een<{ hash: string; verloopt: number; pogingen: number }>(
    env,
    "SELECT hash, verloopt, pogingen FROM logincodes WHERE email = ?",
    email,
  );
  const ongeldig = fout(400, "Deze code klopt niet of is verlopen. Vraag een nieuwe code aan.");
  if (!rij || rij.verloopt < Date.now() / 1000 || rij.pogingen >= MAX_POGINGEN) throw ongeldig;
  if (!gelijk(rij.hash, await codeHash(env, email, code))) {
    await voer(env, "UPDATE logincodes SET pogingen = pogingen + 1 WHERE email = ?", email);
    throw ongeldig;
  }
  await voer(env, "DELETE FROM logincodes WHERE email = ?", email);
}

export async function maakSessie(env: Env, gebruikerId: string, secure: boolean) {
  const token = willekeurig();
  const verloopt = Math.floor(Date.now() / 1000) + SESSIE_DAGEN * 86400;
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
  return `${COOKIE}=${token}; Path=/api/portaal; HttpOnly; SameSite=Lax; Max-Age=${SESSIE_DAGEN * 86400}${secure ? "; Secure" : ""}`;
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

/** De ingelogde gebruiker, of null. Een geldige PORTAAL_API_TOKEN geldt als beheerder (scripts). */
export async function huidigeGebruiker(env: Env, request: Request): Promise<Gebruiker | null> {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ") && env.PORTAAL_API_TOKEN && env.PORTAAL_API_TOKEN.length >= 24) {
    if (gelijk(auth.slice(7), env.PORTAAL_API_TOKEN))
      return {
        id: "script",
        klant_id: null,
        email: "script",
        naam: "Script",
        rol: "beheer",
        meldingen: 0,
      };
    return null;
  }
  const token = cookieToken(request);
  if (!token) return null;
  return een<Gebruiker>(
    env,
    `SELECT g.id, g.klant_id, g.email, g.naam, g.rol, g.meldingen FROM sessies s
     JOIN gebruikers g ON g.id = s.gebruiker_id
     LEFT JOIN klanten k ON k.id = g.klant_id
     WHERE s.hash = ? AND s.verloopt > ? AND (g.rol = 'beheer' OR k.actief = 1)`,
    await sha256(token),
    Math.floor(Date.now() / 1000),
  );
}

export async function sluitSessie(env: Env, request: Request) {
  const token = cookieToken(request);
  if (token) await voer(env, "DELETE FROM sessies WHERE hash = ?", await sha256(token));
}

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
