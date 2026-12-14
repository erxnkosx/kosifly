/**
 * Koppeling met Billit (facturatie met Peppol). Je maakt en verstuurt facturen in Billit; het portaal haalt
 * de verstuurde verkoopfacturen op en zet ze bij de juiste klant, met de pdf, en zet ze op betaald zodra
 * Billit de betaling ziet. Het portaal stuurt de klant zelf niets: Billit verstuurt de factuur.
 *
 * Een Billit-klant komt pas in het portaal als beheer hem één keer aan een portaalklant koppelt; daarna gaat
 * het vanzelf. Zo komt een factuur nooit bij de verkeerde klant terecht door een gok.
 *
 * Instellen (Cloudflare, geheim): BILLIT_API_KEY. Optioneel BILLIT_OMGEVING=sandbox voor de testomgeving en
 * BILLIT_PARTY_ID als je Billit-account meerdere bedrijven heeft. API: https://docs.billit.be
 */
import {
  alle,
  bewaarBestand,
  controleerBestand,
  een,
  fout,
  HttpError,
  nieuwId,
  nu,
  voer,
  wisBestand,
  type Env,
  type Row,
} from "./server";

export const billitAan = (env: Env) => !!env.BILLIT_API_KEY;

export function billitBasis(env: Env) {
  // Enkel lokaal: een nagebootste Billit om te testen.
  if (env.PORTAAL_DEV === "1" && env.BILLIT_API_URL) return env.BILLIT_API_URL.replace(/\/+$/, "");
  return env.BILLIT_OMGEVING === "sandbox"
    ? "https://api.sandbox.billit.be"
    : "https://api.billit.be";
}
export const billitOmgeving = (env: Env) =>
  env.PORTAAL_DEV === "1" && env.BILLIT_API_URL
    ? "test"
    : env.BILLIT_OMGEVING === "sandbox"
      ? "sandbox"
      : "productie";

/* ───────────── Toestand (tabel billit_staat) ───────────── */
async function leesStaat<T>(env: Env, sleutel: string): Promise<T | null> {
  const rij = await een<{ waarde: string }>(
    env,
    "SELECT waarde FROM billit_staat WHERE sleutel = ?",
    sleutel,
  );
  if (!rij) return null;
  try {
    return JSON.parse(rij.waarde) as T;
  } catch {
    return null;
  }
}
async function zetStaat(env: Env, sleutel: string, waarde: unknown) {
  await voer(
    env,
    "INSERT INTO billit_staat (sleutel, waarde) VALUES (?, ?) ON CONFLICT (sleutel) DO UPDATE SET waarde = excluded.waarde",
    sleutel,
    JSON.stringify(waarde),
  );
}

interface Bedrijf {
  basis: string;
  partyId: string;
  naam: string;
}
export interface Webhook {
  id: string;
  type: string;
  geheim: string;
  url: string;
}
export interface SyncStaat {
  wanneer: string;
  volledig: boolean;
  nieuw: number;
  bijgewerkt: number;
  wachtend: number;
  fout: string | null;
}

/* ───────────── De API ───────────── */
interface Partij {
  PartyID?: number | string;
  Name?: string;
  DisplayName?: string;
  VATNumber?: string;
  Email?: string;
}
export interface BillitOrder {
  OrderID: number | string;
  OrderNumber?: string;
  OrderType?: string;
  OrderDirection?: string;
  OrderDate?: string;
  ExpiryDate?: string | null;
  TotalIncl?: number;
  Currency?: string;
  Paid?: boolean;
  PaidDate?: string | null;
  IsSent?: boolean;
  OrderStatus?: string;
  PaymentReference?: string | null;
  Reference?: string | null;
  LastModified?: string;
  CounterParty?: Partij | null;
  Customer?: Partij | null;
  OrderPDF?: { FileID?: string; FileName?: string } | null;
}

async function vraag<T>(
  env: Env,
  pad: string,
  opties: { method?: string; body?: unknown; zonderParty?: boolean } = {},
): Promise<T | null> {
  if (!env.BILLIT_API_KEY) throw fout(503, "Billit is nog niet gekoppeld.");
  const headers: Record<string, string> = {
    ApiKey: env.BILLIT_API_KEY,
    Accept: "application/json",
  };
  if (!opties.zonderParty) headers.PartyID = (await bedrijf(env)).partyId;
  if (opties.body !== undefined) headers["Content-Type"] = "application/json";
  let antwoord: Response;
  try {
    antwoord = await fetch(`${billitBasis(env)}${pad}`, {
      method: opties.method ?? "GET",
      headers,
      body: opties.body === undefined ? undefined : JSON.stringify(opties.body),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw fout(502, "Billit antwoordt niet. Probeer het straks opnieuw.");
  }
  if (antwoord.status === 404) return null;
  if (antwoord.status === 401)
    throw fout(502, "Billit weigert de sleutel. Kijk BILLIT_API_KEY in Cloudflare na.");
  if (antwoord.status === 403)
    throw fout(
      502,
      "Deze Billit-sleutel heeft geen toegang tot dat bedrijf. Kijk BILLIT_PARTY_ID na.",
    );
  if (antwoord.status === 429)
    throw fout(503, "Billit vraagt om even te wachten. Probeer het over een minuut opnieuw.");
  if (!antwoord.ok) throw fout(502, `Billit gaf een fout (${antwoord.status}).`);
  if (antwoord.status === 204) return null;
  const tekst = await antwoord.text();
  return tekst ? (JSON.parse(tekst) as T) : null;
}

/** Het bedrijf in Billit (PartyID); per omgeving opgeslagen, want sandbox en productie verschillen. */
export async function bedrijf(env: Env): Promise<Bedrijf> {
  const basis = billitBasis(env);
  const bewaard = await leesStaat<Bedrijf>(env, "bedrijf");
  if (env.BILLIT_PARTY_ID) {
    if (bewaard?.basis === basis && bewaard.partyId === env.BILLIT_PARTY_ID) return bewaard;
  } else if (bewaard?.basis === basis) return bewaard;

  // Ander bedrijf of andere omgeving (bv. van de sandbox naar je echte Billit): klanten en facturen uit
  // de vorige horen hier niet meer; je koppelt de klanten opnieuw.
  if (bewaard) await wisAllesVanBillit(env);

  const info = await vraag<{ Companies?: Partij[] }>(env, "/v1/account/accountInformation", {
    zonderParty: true,
  });
  const bedrijven = (info?.Companies ?? []).filter((c) => c.PartyID != null);
  const gekozen = env.BILLIT_PARTY_ID
    ? bedrijven.find((c) => String(c.PartyID) === env.BILLIT_PARTY_ID)
    : bedrijven.length === 1
      ? bedrijven[0]
      : undefined;
  if (!gekozen) {
    if (env.BILLIT_PARTY_ID) throw fout(502, "BILLIT_PARTY_ID hoort niet bij deze Billit-sleutel.");
    throw fout(
      409,
      bedrijven.length
        ? "Je Billit-account heeft meerdere bedrijven. Zet BILLIT_PARTY_ID in Cloudflare."
        : "Billit gaf geen bedrijf terug voor deze sleutel.",
    );
  }
  const uit: Bedrijf = {
    basis,
    partyId: String(gekozen.PartyID),
    naam: gekozen.DisplayName || gekozen.Name || "Billit",
  };
  await zetStaat(env, "bedrijf", uit);
  return uit;
}

const FILTER = "OrderType eq 'Invoice' and OrderDirection eq 'Income'";
const PAGINA = 120;

async function pagina(env: Env, skip: number) {
  const q = `$filter=${encodeURIComponent(FILTER)}&$orderby=${encodeURIComponent("LastModified desc")}&$top=${PAGINA}&$skip=${skip}`;
  const uit = await vraag<{ Items?: BillitOrder[] } | BillitOrder[]>(env, `/v1/orders?${q}`);
  return Array.isArray(uit) ? uit : (uit?.Items ?? []);
}

export const haalOrder = (env: Env, id: string) =>
  vraag<BillitOrder>(env, `/v1/orders/${encodeURIComponent(id)}`);

/* ───────────── Een order verwerken ───────────── */
const dag = (iso: string | null | undefined) =>
  typeof iso === "string" && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : null;
const kort = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

/** Verstuurd (of al betaald): enkel dan hoort de klant hem te zien. Concepten in Billit blijven weg. */
const isVerstuurd = (o: BillitOrder) =>
  o.IsSent === true ||
  o.Paid === true ||
  ["Sent", "ToPay", "Paid", "Credited"].includes(String(o.OrderStatus ?? ""));

const statusVan = (o: BillitOrder) =>
  o.Paid === true || o.OrderStatus === "Paid"
    ? "betaald"
    : o.OrderStatus === "Canceled" || o.OrderStatus === "Credited"
      ? "geannuleerd"
      : "open";

type Resultaat = "nieuw" | "bijgewerkt" | "gelijk" | "wacht" | "overgeslagen";

async function bewaarPartij(env: Env, p: Partij) {
  const id = String(p.PartyID);
  await voer(
    env,
    `INSERT INTO billit_partijen (party_id, naam, btw, email, gezien) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (party_id) DO UPDATE SET naam = excluded.naam, btw = excluded.btw, email = excluded.email, gezien = excluded.gezien`,
    id,
    kort(p.DisplayName, 120) ?? kort(p.Name, 120) ?? `Billit-klant ${id}`,
    kort(p.VATNumber, 30),
    kort(p.Email, 160)?.toLowerCase() ?? null,
    nu(),
  );
  return een<{ klant_id: string | null; genegeerd: number }>(
    env,
    "SELECT klant_id, genegeerd FROM billit_partijen WHERE party_id = ?",
    id,
  );
}

/** Zet één Billit-factuur in het portaal (of werkt ze bij). */
export async function verwerkOrder(env: Env, o: BillitOrder): Promise<Resultaat> {
  if (o.OrderType && o.OrderType !== "Invoice") return "overgeslagen";
  if (o.OrderDirection && o.OrderDirection !== "Income") return "overgeslagen";
  const partij = o.CounterParty ?? o.Customer;
  if (!partij || partij.PartyID == null || o.OrderID == null) return "overgeslagen";
  // Concepten in Billit (en vreemde munten) blijven buiten het portaal, ook hun klant.
  if (!isVerstuurd(o) || (o.Currency && o.Currency !== "EUR")) return "overgeslagen";
  const orderId = String(o.OrderID);
  const p = await bewaarPartij(env, partij);
  if (!p?.klant_id || p.genegeerd) {
    await voer(
      env,
      "INSERT INTO billit_wachtend (order_id, party_id) VALUES (?, ?) ON CONFLICT (order_id) DO NOTHING",
      orderId,
      String(partij.PartyID),
    );
    return "wacht";
  }
  await voer(env, "DELETE FROM billit_wachtend WHERE order_id = ?", orderId);

  // De lijst van Billit is een samenvatting; voor een nieuwe factuur halen we ze volledig op (omschrijving).
  const bestaatAl = await een(env, "SELECT 1 FROM facturen WHERE extern_id = ?", orderId);
  if (!bestaatAl && o.Reference === undefined) {
    const volledig = await haalOrder(env, orderId);
    if (volledig) o = { ...o, ...volledig };
  }

  const datum = dag(o.OrderDate) ?? nu().slice(0, 10);
  const velden = {
    nummer: kort(o.OrderNumber, 40) ?? `Billit ${orderId}`,
    omschrijving: kort(o.Reference, 300),
    datum,
    vervaldag: dag(o.ExpiryDate),
    bedrag: Math.round(Number(o.TotalIncl ?? 0) * 100),
    status: statusVan(o),
    betaaldOp: statusVan(o) === "betaald" ? (dag(o.PaidDate) ?? nu().slice(0, 10)) : null,
    mededeling: kort(o.PaymentReference, 40),
    gewijzigd: kort(o.LastModified, 40),
  };
  if (!Number.isFinite(velden.bedrag)) return "overgeslagen";

  let bestaand = await een<{
    id: string;
    klant_id: string;
    bestand_id: string | null;
    extern_gewijzigd: string | null;
  }>(
    env,
    "SELECT id, klant_id, bestand_id, extern_gewijzigd FROM facturen WHERE extern_id = ?",
    orderId,
  );
  if (bestaand && bestaand.klant_id !== p.klant_id) {
    // De Billit-klant hangt nu aan een andere portaalklant: weg bij de oude.
    await wisFactuurRij(env, bestaand.id, bestaand.bestand_id);
    bestaand = null;
  }
  let resultaat: Resultaat;
  let factuurId: string;
  if (bestaand) {
    factuurId = bestaand.id;
    if (
      bestaand.extern_gewijzigd &&
      bestaand.extern_gewijzigd === velden.gewijzigd &&
      bestaand.bestand_id
    )
      return "gelijk";
    await voer(
      env,
      `UPDATE facturen SET nummer = ?, omschrijving = COALESCE(?, omschrijving), datum = ?, vervaldag = ?, bedrag = ?, status = ?, betaald_op = ?,
       mededeling = ?, extern_gewijzigd = ? WHERE id = ?`,
      velden.nummer,
      velden.omschrijving,
      velden.datum,
      velden.vervaldag,
      velden.bedrag,
      velden.status,
      velden.betaaldOp,
      velden.mededeling,
      velden.gewijzigd,
      factuurId,
    );
    resultaat = "bijgewerkt";
  } else {
    factuurId = nieuwId();
    // In één stap: als een melding van Billit en Nu ophalen tegelijk lopen, komt de factuur er maar één keer.
    const uit = await voer(
      env,
      `INSERT INTO facturen (id, klant_id, nummer, omschrijving, datum, vervaldag, bedrag, status, betaald_op, mededeling,
         bestand_id, aangemaakt, bron, extern_id, extern_partij, extern_gewijzigd)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, 'billit', ?, ?, ?
       WHERE NOT EXISTS (SELECT 1 FROM facturen WHERE extern_id = ?)`,
      factuurId,
      p.klant_id,
      velden.nummer,
      velden.omschrijving,
      velden.datum,
      velden.vervaldag,
      velden.bedrag,
      velden.status,
      velden.betaaldOp,
      velden.mededeling,
      nu(),
      orderId,
      String(partij.PartyID),
      velden.gewijzigd,
      orderId,
    );
    if (!uit.meta?.changes) return "gelijk";
    resultaat = "nieuw";
  }
  await koppelPdf(env, o, factuurId, p.klant_id);
  return resultaat;
}

/** Haalt de pdf uit Billit als de factuur er nog geen heeft. Lukt het niet, dan volgende keer opnieuw. */
async function koppelPdf(env: Env, o: BillitOrder, factuurId: string, klantId: string) {
  const rij = await een<{ bestand_id: string | null }>(
    env,
    "SELECT bestand_id FROM facturen WHERE id = ?",
    factuurId,
  );
  if (!rij || rij.bestand_id) return;
  let fileId = o.OrderPDF?.FileID;
  if (!fileId) fileId = (await haalOrder(env, String(o.OrderID)))?.OrderPDF?.FileID;
  if (!fileId) return;
  const bestand = await vraag<{ FileName?: string; MimeType?: string; FileContent?: string }>(
    env,
    `/v1/files/${encodeURIComponent(fileId)}`,
  );
  if (!bestand?.FileContent) return;
  let buffer: ArrayBuffer;
  try {
    const ruw = atob(bestand.FileContent);
    buffer = new ArrayBuffer(ruw.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < ruw.length; i++) bytes[i] = ruw.charCodeAt(i);
  } catch {
    return;
  }
  const naam = `Factuur ${String(o.OrderNumber ?? o.OrderID).replace(/[^\w.-]+/g, "-")}.pdf`;
  const file = new File([buffer], naam, { type: "application/pdf" });
  const { naam: veiligeNaam, type } = controleerBestand(file);
  const id = nieuwId();
  const sleutel = `${klantId}/${id}`;
  await bewaarBestand(env, sleutel, buffer, type);
  await voer(
    env,
    `INSERT INTO bestanden (id, klant_id, auteur_id, naam, grootte, type, sleutel, soort, aanvraag_id, bericht_id, aangemaakt)
     VALUES (?, ?, NULL, ?, ?, ?, ?, 'factuur', NULL, NULL, ?)`,
    id,
    klantId,
    veiligeNaam,
    file.size,
    type,
    sleutel,
    nu(),
  );
  const uit = await voer(
    env,
    "UPDATE facturen SET bestand_id = ? WHERE id = ? AND bestand_id IS NULL",
    id,
    factuurId,
  );
  if (!uit.meta?.changes) {
    // Iemand anders was ons voor.
    await wisBestand(env, sleutel);
    await voer(env, "DELETE FROM bestanden WHERE id = ?", id);
  }
}

async function wisFactuurRij(env: Env, id: string, bestandId: string | null) {
  if (bestandId) {
    const b = await een<{ sleutel: string }>(
      env,
      "SELECT sleutel FROM bestanden WHERE id = ?",
      bestandId,
    );
    if (b) await wisBestand(env, b.sleutel);
    await voer(env, "DELETE FROM bestanden WHERE id = ?", bestandId);
  }
  await voer(env, "DELETE FROM facturen WHERE id = ?", id);
}

async function wisAllesVanBillit(env: Env) {
  const rijen = await alle<{ id: string; bestand_id: string | null }>(
    env,
    "SELECT id, bestand_id FROM facturen WHERE bron = 'billit'",
  );
  for (const f of rijen) await wisFactuurRij(env, f.id, f.bestand_id);
  await voer(env, "DELETE FROM billit_wachtend");
  await voer(env, "DELETE FROM billit_partijen");
  await voer(env, "DELETE FROM billit_staat");
}

/** Een factuur die in Billit verwijderd is: ook weg uit het portaal. */
export async function verwijderOrder(env: Env, orderId: string) {
  const f = await een<{ id: string; bestand_id: string | null }>(
    env,
    "SELECT id, bestand_id FROM facturen WHERE extern_id = ?",
    orderId,
  );
  if (f) await wisFactuurRij(env, f.id, f.bestand_id);
  await voer(env, "DELETE FROM billit_wachtend WHERE order_id = ?", orderId);
}

/** Ontkoppelen: de facturen van deze Billit-klant verdwijnen uit het portaal (in Billit blijven ze). */
export async function wisFacturenVanPartij(env: Env, partyId: string) {
  const rijen = await alle<{ id: string; bestand_id: string | null; extern_id: string }>(
    env,
    "SELECT id, bestand_id, extern_id FROM facturen WHERE bron = 'billit' AND extern_partij = ?",
    partyId,
  );
  for (const f of rijen) {
    await wisFactuurRij(env, f.id, f.bestand_id);
    // Ze wachten opnieuw op een koppeling.
    await voer(
      env,
      "INSERT INTO billit_wachtend (order_id, party_id) VALUES (?, ?) ON CONFLICT (order_id) DO NOTHING",
      String(f.extern_id),
      partyId,
    );
  }
  return rijen.length;
}

/* ───────────── Ophalen ───────────── */
const MAX_PAGINAS_VOLLEDIG = 20;
const MAX_PAGINAS_SNEL = 3;

/**
 * Haalt de verkoopfacturen op, nieuwste wijziging eerst. Snel: stopt bij wat de vorige keer al gezien was
 * (met een dag marge). Volledig: alles (na het koppelen van een Billit-klant).
 */
export async function haalFacturenOp(env: Env, volledig = false): Promise<SyncStaat> {
  const vorige = await leesStaat<{ tot: string }>(env, "gezien_tot");
  const grens =
    !volledig && vorige?.tot
      ? new Date(new Date(vorige.tot).getTime() - 864e5).toISOString().slice(0, 19)
      : null;
  const teller = { nieuw: 0, bijgewerkt: 0 };
  let nieuwste: string | null = null;
  let fouten = 0;
  try {
    const max = grens ? MAX_PAGINAS_SNEL : MAX_PAGINAS_VOLLEDIG;
    paginas: for (let i = 0; i < max; i++) {
      const items = await pagina(env, i * PAGINA);
      for (const o of items) {
        const gewijzigd = kort(o.LastModified, 40);
        if (gewijzigd && (!nieuwste || gewijzigd > nieuwste)) nieuwste = gewijzigd;
        if (grens && gewijzigd && gewijzigd.slice(0, 19) < grens) break paginas;
        try {
          const r = await verwerkOrder(env, o);
          if (r === "nieuw") teller.nieuw++;
          if (r === "bijgewerkt") teller.bijgewerkt++;
        } catch (e) {
          if (!(e instanceof HttpError)) console.error("billit: order", o.OrderID, e);
          fouten++;
        }
      }
      if (items.length < PAGINA) break;
    }
  } catch (e) {
    const staat: SyncStaat = {
      wanneer: nu(),
      volledig,
      ...teller,
      wachtend: await telWachtend(env),
      fout: e instanceof HttpError ? e.message : "Ophalen uit Billit mislukte.",
    };
    await zetStaat(env, "sync", staat);
    throw e;
  }
  if (nieuwste && (!vorige?.tot || nieuwste > vorige.tot))
    await zetStaat(env, "gezien_tot", { tot: nieuwste });
  const staat: SyncStaat = {
    wanneer: nu(),
    volledig,
    ...teller,
    wachtend: await telWachtend(env),
    fout: fouten
      ? `${fouten} ${fouten === 1 ? "factuur lukte" : "facturen lukten"} niet; volgende keer opnieuw.`
      : null,
  };
  await zetStaat(env, "sync", staat);
  return staat;
}

async function telWachtend(env: Env) {
  return (
    (
      await een<{ n: number }>(
        env,
        `SELECT COUNT(*) AS n FROM billit_wachtend w JOIN billit_partijen p ON p.party_id = w.party_id
         WHERE p.klant_id IS NULL AND p.genegeerd = 0`,
      )
    )?.n ?? 0
  );
}

/** Even bijwerken als het een tijd geleden is (achter de schermen, bij het openen van Beheer of Facturen). */
export async function werkBijIndienOud(env: Env, minuten: number) {
  if (!billitAan(env)) return;
  const sync = await leesStaat<SyncStaat>(env, "sync");
  if (sync && Date.now() - new Date(sync.wanneer).getTime() < minuten * 60_000) return;
  // Meteen het tijdstip zetten, zodat twee bezoekers niet tegelijk ophalen.
  await zetStaat(env, "sync", {
    ...(sync ?? { volledig: false, nieuw: 0, bijgewerkt: 0, wachtend: 0, fout: null }),
    wanneer: nu(),
  });
  await haalFacturenOp(env).catch(() => undefined);
}

/* ───────────── Overzicht voor beheer ───────────── */
export async function billitOverzicht(env: Env) {
  const [b, sync, hooks] = await Promise.all([
    bedrijf(env).catch((e) => (e instanceof HttpError ? e.message : "Billit antwoordt niet.")),
    leesStaat<SyncStaat>(env, "sync"),
    leesStaat<Webhook[]>(env, "webhooks"),
  ]);
  const partijen = await alle<Row>(
    env,
    `SELECT p.party_id, p.naam, p.btw, p.email, p.klant_id, p.genegeerd, k.naam AS klant_naam,
       (SELECT COUNT(*) FROM billit_wachtend w WHERE w.party_id = p.party_id) AS wachtend,
       (SELECT COUNT(*) FROM facturen f WHERE f.extern_partij = p.party_id) AS facturen
     FROM billit_partijen p LEFT JOIN klanten k ON k.id = p.klant_id
     ORDER BY p.klant_id IS NOT NULL, p.genegeerd, p.naam`,
  );
  const voorstellen = await voorstellenVoor(
    env,
    partijen.filter((p) => !p.klant_id),
  );
  return {
    aan: true,
    omgeving: billitOmgeving(env),
    bedrijf: typeof b === "string" ? null : b.naam,
    verbindingsfout: typeof b === "string" ? b : null,
    sync,
    automatisch: !!hooks?.length,
    partijen: partijen.map((p) => ({
      partyId: String(p.party_id),
      naam: String(p.naam),
      btw: (p.btw as string) ?? null,
      email: (p.email as string) ?? null,
      klantId: (p.klant_id as string) ?? null,
      klant: (p.klant_naam as string) ?? null,
      genegeerd: !!p.genegeerd,
      wachtend: Number(p.wachtend ?? 0),
      facturen: Number(p.facturen ?? 0),
      voorstel: voorstellen.get(String(p.party_id)) ?? null,
    })),
  };
}

/** Welke portaalklant het wellicht is: zelfde e-mailadres, zelfde naam of e-mail op het domein van de website. */
async function voorstellenVoor(env: Env, partijen: Row[]) {
  const uit = new Map<string, string>();
  if (!partijen.length) return uit;
  const klanten = await alle<{ id: string; naam: string; website: string | null }>(
    env,
    "SELECT id, naam, website FROM klanten WHERE actief = 1",
  );
  const adressen = await alle<{ email: string; klant_id: string }>(
    env,
    "SELECT email, klant_id FROM gebruikers WHERE klant_id IS NOT NULL",
  );
  const schoon = (s: string) =>
    s.toLowerCase().replace(/\b(bv|bvba|nv|vof|comm\.?v|srl|sprl)\b|[^\p{L}\p{N}]+/gu, "");
  const domein = (w: string | null) => {
    try {
      return w
        ? new URL(/^https?:/.test(w) ? w : `https://${w}`).hostname.replace(/^www\./, "")
        : null;
    } catch {
      return null;
    }
  };
  for (const p of partijen) {
    const email = (p.email as string | null)?.toLowerCase() ?? null;
    const opMail = email && adressen.find((a) => a.email.toLowerCase() === email)?.klant_id;
    const opNaam = klanten.find(
      (k) => schoon(k.naam) && schoon(k.naam) === schoon(String(p.naam)),
    )?.id;
    const opDomein =
      email &&
      klanten.find((k) => domein(k.website) && email.endsWith(`@${domein(k.website)}`))?.id;
    const keuze = opMail || opNaam || opDomein;
    if (keuze) uit.set(String(p.party_id), keuze);
  }
  return uit;
}

export async function koppelPartij(
  env: Env,
  partyId: string,
  actie: { klantId: string } | { ontkoppel: true } | { negeer: boolean },
) {
  const p = await een<{ klant_id: string | null }>(
    env,
    "SELECT klant_id FROM billit_partijen WHERE party_id = ?",
    partyId,
  );
  if (!p) throw fout(404, "Deze Billit-klant ken ik niet.");
  if ("klantId" in actie) {
    if (!(await een(env, "SELECT id FROM klanten WHERE id = ?", actie.klantId)))
      throw fout(404, "Klant niet gevonden.");
    if (p.klant_id && p.klant_id !== actie.klantId) await wisFacturenVanPartij(env, partyId);
    await voer(
      env,
      "UPDATE billit_partijen SET klant_id = ?, genegeerd = 0 WHERE party_id = ?",
      actie.klantId,
      partyId,
    );
    return { verwijderd: 0 };
  }
  const verwijderd = await wisFacturenVanPartij(env, partyId);
  await voer(
    env,
    "UPDATE billit_partijen SET klant_id = NULL, genegeerd = ? WHERE party_id = ?",
    "negeer" in actie && actie.negeer ? 1 : 0,
    partyId,
  );
  return { verwijderd };
}

/* ───────────── Webhooks: Billit meldt nieuwe en gewijzigde facturen meteen ───────────── */
const SOORTEN = ["I", "U", "D"] as const;

export async function zetAutomatisch(env: Env, aan: boolean, webhookUrl: string) {
  const bestaand = (await leesStaat<Webhook[]>(env, "webhooks")) ?? [];
  // Oude meldingen naar dit adres weg: hun geheim kennen we niet meer.
  const inBillit =
    (await vraag<
      | Array<{ WebhookID?: number | string; WebhookURL?: string }>
      | { Items?: Array<{ WebhookID?: number | string; WebhookURL?: string }> }
    >(env, "/v1/webhooks")) ?? [];
  const lijst = Array.isArray(inBillit) ? inBillit : (inBillit.Items ?? []);
  const teWissen = new Set([
    ...bestaand.map((w) => w.id),
    ...lijst
      .filter((w) => w.WebhookURL === webhookUrl && w.WebhookID != null)
      .map((w) => String(w.WebhookID)),
  ]);
  for (const id of teWissen)
    await vraag(env, `/v1/webhooks/${encodeURIComponent(id)}`, { method: "DELETE" }).catch(
      () => undefined,
    );
  if (!aan) {
    await zetStaat(env, "webhooks", []);
    return [];
  }
  const nieuw: Webhook[] = [];
  for (const soort of SOORTEN) {
    const uit = await vraag<{ WebhookID?: number | string; Secret?: string }>(env, "/v1/webhooks", {
      method: "POST",
      body: { EntityType: "Order", EntityUpdateType: soort, WebhookURL: webhookUrl },
    });
    if (uit?.WebhookID == null || !uit.Secret)
      throw fout(502, "Billit gaf geen geheim terug voor de melding. Probeer het opnieuw.");
    nieuw.push({ id: String(uit.WebhookID), type: soort, geheim: uit.Secret, url: webhookUrl });
    await zetStaat(env, "webhooks", nieuw);
  }
  return nieuw;
}

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
function gelijk(a: string, b: string) {
  if (a.length !== b.length) return false;
  let verschil = 0;
  for (let i = 0; i < a.length; i++) verschil |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return verschil === 0;
}

/** Controleert de handtekening (Billit-Signature: t=<tijd>,s=<HMAC-SHA256 van "t.body">). */
export async function echteMelding(env: Env, kop: string | null, body: string) {
  if (!kop) return false;
  const delen = Object.fromEntries(
    kop.split(",").map((d) => {
      const i = d.indexOf("=");
      return [d.slice(0, i).trim(), d.slice(i + 1).trim()];
    }),
  );
  const t = Number(delen.t);
  const s = String(delen.s ?? "").toLowerCase();
  if (!Number.isFinite(t) || !/^[0-9a-f]{64}$/.test(s)) return false;
  if (Math.abs(Date.now() / 1000 - t) > 3600) return false;
  const hooks = (await leesStaat<Webhook[]>(env, "webhooks")) ?? [];
  for (const h of hooks) {
    const sleutel = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(h.geheim),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const handtekening = hex(
      await crypto.subtle.sign("HMAC", sleutel, new TextEncoder().encode(`${delen.t}.${body}`)),
    );
    if (gelijk(handtekening, s)) return true;
  }
  return false;
}

/** Na een melding: de factuur opnieuw bij Billit opvragen (we vertrouwen enkel wat Billit zelf antwoordt). */
export async function verwerkMelding(env: Env, orderId: string) {
  const o = await haalOrder(env, orderId);
  if (!o) await verwijderOrder(env, orderId);
  else await verwerkOrder(env, o);
}
