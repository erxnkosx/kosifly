/**
 * Gedeeld door scripts/send-email.mjs en scripts/maandrapport.mjs: .env.local lezen, een template uit
 * emails/templates invullen (zelfde regels als lib/email/render.ts) en een mail versturen via Resend.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const templateDir = path.join(root, "emails/templates");

/** .env.local (KEY=waarde per regel) zonder extra pakketten; de omgeving gaat voor. */
export function loadEnv() {
  const file = path.join(root, ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined)
      process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
}

export const escapeHtml = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const FIELD = /\{\{\s*([a-z0-9_]+)\s*\}\}/g;

export function fill(text, values, escape = true) {
  const out = values.btw_nummer ? text : text.replaceAll(" &middot; BTW {{btw_nummer}}", "");
  return out.replace(FIELD, (_, key) =>
    escape ? escapeHtml(values[key] ?? "") : (values[key] ?? ""),
  );
}

export const templateFields = (html) =>
  [...new Set([...html.matchAll(FIELD)].map((m) => m[1]))].filter((f) => f !== "btw_nummer");

/** Vaste waarden voor elke mail, uit .env.local of de omgeving. */
export const baseValues = () => ({
  site_url: (process.env.SITE_URL || "https://w3bvision.pages.dev").replace(/\/$/, ""),
  btw_nummer: process.env.BTW_NUMMER,
  iban: process.env.IBAN,
  bic: process.env.BIC,
});

/** Platte tekst voor mailprogramma's zonder HTML. */
export function toText(html) {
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

/** Verstuur via Resend; gooit een fout met de uitleg van Resend als het niet lukt. */
export async function sendViaResend({ to, subject, html, attachments = [], idempotencyKey }) {
  if (!process.env.RESEND_API_KEY)
    throw new Error("RESEND_API_KEY ontbreekt (zet hem in .env.local)");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || "W3BVISION <info@w3bvision.com>",
      to: Array.isArray(to) ? to : [to],
      reply_to: process.env.MAIL_TO || "info@w3bvision.com",
      subject,
      html,
      text: toText(html),
      ...(attachments.length ? { attachments } : {}),
    }),
  });
  const answer = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      `Resend antwoordde ${response.status}: ${answer.message || JSON.stringify(answer)}`,
    );
  return answer.id;
}

export const attachment = (file) => ({
  filename: path.basename(file),
  content: fs.readFileSync(file).toString("base64"),
});
