/**
 * Cloudflare Pages Function: POST /api/contact, gebruikt door het contact- en het auditformulier.
 * Controleert herkomst, omvang en verplichte velden, weigert spam (honeypot) en bezorgt de aanvraag:
 * - via Resend (RESEND_API_KEY): een melding naar MAIL_TO en daarna de bevestigingsmail
 *   (emails/templates/01-aanvraag-ontvangen.html) naar de klant;
 * - en/of via CONTACT_WEBHOOK_URL (mailbox- of CRM-koppeling).
 * Alle waarden staan als omgevingsvariabelen in Cloudflare Pages (zie .env.example).
 */
import { confirmationMail, newReference, teamMail, type Lead } from "../../lib/email/lead-mail";

interface Env {
  CONTACT_WEBHOOK_URL?: string;
  RESEND_API_KEY?: string;
  /** Afzender, op een domein dat in Resend geverifieerd is. */
  MAIL_FROM?: string;
  /** Wie de melding van een nieuwe aanvraag krijgt. */
  MAIL_TO?: string;
  /** Adres waarvoor de afbeeldingen en links in de mails gelden, bv. https://w3bvision.be. */
  SITE_URL?: string;
  BTW_NUMMER?: string;
  /** De statische bestanden van de site (Cloudflare Pages), voor de logo's in de bevestiging. */
  ASSETS?: { fetch(input: Request | string): Promise<Response> };
}
interface Context {
  request: Request;
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
}

const MAX_BODY_BYTES = 20_000;
const WEBHOOK_TIMEOUT_MS = 8_000;
const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "W3BVISION <info@w3bvision.be>";
const DEFAULT_TO = "info@w3bvision.be";
const FALLBACK = "Mail je aanvraag naar info@w3bvision.be of bel +32 483 69 04 26.";

/** Tekstvelden die we doorsturen, met hun maximale lengte. Andere velden worden genegeerd. */
const TEXT_FIELDS: Record<string, number> = {
  name: 120,
  email: 200,
  telefoon: 40,
  bedrijf: 160,
  website: 300,
  bericht: 5_000,
  type: 20,
  budget: 20,
  planning: 40,
};
/** Gestructureerde velden uit de calculators; ze vallen binnen MAX_BODY_BYTES. */
const OBJECT_FIELDS = ["quote", "calculation"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body: unknown, status: number) => Response.json(body, { status });

interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo: string;
  attachments?: { filename: string; content: string; content_id: string }[];
}

/** Haalt de afbeeldingen op die als bijlage (cid:) in de mail komen; een die ontbreekt, slaan we over. */
async function inlineAttachments(env: Env, origin: string, names: string[]) {
  const files = await Promise.all(
    names.map(async (name) => {
      try {
        const url = `${origin}/email/${name}`;
        const response = await (env.ASSETS ? env.ASSETS.fetch(url) : fetch(url));
        if (!response.ok) return null;
        let binary = "";
        for (const byte of new Uint8Array(await response.arrayBuffer()))
          binary += String.fromCharCode(byte);
        return { filename: name, content: btoa(binary), content_id: name };
      } catch {
        return null;
      }
    }),
  );
  return files.filter((f) => f !== null);
}

/** Eén mail via Resend; de sleutel voorkomt dat dezelfde mail twee keer vertrekt bij een herhaalde poging. */
async function sendMail(env: Env, mail: Mail, key: string) {
  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": key,
    },
    body: JSON.stringify({
      from: env.MAIL_FROM || DEFAULT_FROM,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      reply_to: mail.replyTo,
      ...(mail.attachments?.length ? { attachments: mail.attachments } : {}),
    }),
    signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
  });
  if (!response.ok) {
    console.error(
      "contact: Resend antwoordde",
      response.status,
      await response.text().catch(() => ""),
    );
  }
  return response.ok;
}

async function postWebhook(endpoint: string, lead: Lead) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
  });
  if (!response.ok) console.error("contact: webhook antwoordde", response.status);
  return response.ok;
}

export const onRequestPost = async ({ request, env, waitUntil }: Context) => {
  // Alleen aanvragen vanaf de eigen site (ook op preview-domeinen: zelfde host als de aanvraag).
  const origin = request.headers.get("Origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) {
    return json({ ok: false, error: "Ongeldige aanvraag." }, 403);
  }
  if (!request.headers.get("Content-Type")?.includes("application/json")) {
    return json({ ok: false, error: "Ongeldige aanvraag." }, 415);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ ok: false, error: `Je bericht is te lang. ${FALLBACK}` }, 413);
  }
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "Ongeldige aanvraag." }, 400);
  }
  if (!body || typeof body !== "object") {
    return json({ ok: false, error: "Ongeldige aanvraag." }, 400);
  }

  // Honeypot (components/ui/Honeypot.tsx): ingevuld = bot. Antwoord met succes zodat de bot niets leert.
  if (typeof body.bedrijfsfax === "string" && body.bedrijfsfax.trim()) {
    return json({ ok: true }, 200);
  }

  const lead: Record<string, unknown> = { ontvangen: new Date().toISOString() };
  for (const [field, max] of Object.entries(TEXT_FIELDS)) {
    const value = body[field];
    if (typeof value === "string" && value.trim()) lead[field] = value.trim().slice(0, max);
  }
  if (Array.isArray(body.topics)) {
    lead.topics = body.topics
      .filter((t): t is string => typeof t === "string")
      .slice(0, 12)
      .map((t) => t.slice(0, 60));
  }
  for (const field of OBJECT_FIELDS) {
    if (body[field] && typeof body[field] === "object") lead[field] = body[field];
  }

  if (!lead.name || typeof lead.email !== "string" || !EMAIL.test(lead.email)) {
    return json({ ok: false, error: "Vul je naam en een geldig e-mailadres in." }, 400);
  }

  const endpoint = env.CONTACT_WEBHOOK_URL;
  const resend = Boolean(env.RESEND_API_KEY);
  if (!endpoint && !resend) {
    console.error("contact: geen RESEND_API_KEY en geen CONTACT_WEBHOOK_URL");
    return json(
      { ok: false, error: `Het contactformulier is nog niet aangesloten. ${FALLBACK}` },
      503,
    );
  }

  const reference = newReference();
  lead.referentie = reference;
  const owner = env.MAIL_TO || DEFAULT_TO;
  try {
    const delivered = await Promise.all([
      resend
        ? sendMail(
            env,
            { to: owner, replyTo: lead.email, ...teamMail(lead, reference) },
            `${reference}-team`,
          )
        : false,
      endpoint ? postWebhook(endpoint, lead) : false,
    ]);
    if (!delivered.some(Boolean)) {
      return json({ ok: false, error: `Je aanvraag kon niet verstuurd worden. ${FALLBACK}` }, 502);
    }
  } catch (error) {
    console.error("contact: versturen mislukt", error);
    return json({ ok: false, error: `Er ging iets mis bij het versturen. ${FALLBACK}` }, 502);
  }

  // De aanvraag is binnen; de bevestiging voor de klant mag na het antwoord vertrekken.
  if (resend) {
    const customer = lead.email;
    const { inlineImages, ...mail } = confirmationMail(lead, {
      reference,
      siteUrl: (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, ""),
      btw: env.BTW_NUMMER,
    });
    waitUntil(
      inlineAttachments(env, new URL(request.url).origin, inlineImages)
        .then((attachments) =>
          sendMail(
            env,
            { to: customer, replyTo: owner, ...mail, attachments },
            `${reference}-klant`,
          ),
        )
        .catch((error) => console.error("contact: bevestiging mislukt", error)),
    );
  }
  return json({ ok: true, referentie: reference }, 200);
};
