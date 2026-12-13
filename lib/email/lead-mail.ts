/**
 * De twee mails bij een nieuwe aanvraag via het contact- of auditformulier (functions/api/contact.ts):
 * een melding voor het team en de bevestiging voor de klant (template 01-aanvraag-ontvangen).
 * In de bevestiging komt geen vrije tekst van het formulier, enkel waarden uit vaste lijsten en een
 * gecontroleerde voornaam, zodat niemand het formulier kan gebruiken om eigen tekst naar een ander te mailen.
 */
import { AANVRAAG_ONTVANGEN } from "./aanvraag-ontvangen";
import { escapeHtml, fillTemplate } from "./render";

export type Lead = Record<string, unknown>;

/** Dezelfde keuzes als in components/contact/ContactForm.tsx, met de naam die de klant zag. */
const TOPIC_NAMES: Record<string, string> = {
  Website: "Website",
  "Web app": "Software op maat",
  Automatisatie: "AI & automatisatie",
  "Lokale SEO": "Lokale SEO",
  Onderhoud: "Onderhoud & hosting",
  "Weet ik nog niet": "Nog te bespreken",
  "Website-audit": "Gratis website-audit",
};
const BUDGET_NAMES: Record<string, string> = {
  "<2000": "< € 2.000",
  "2000-5000": "€ 2.000 – 5.000",
  "5000-15000": "€ 5.000 – 15.000",
  ">15000": "> € 15.000",
  onbekend: "Nog te bespreken",
};
const PLANNING = [
  "Zo snel mogelijk",
  "Binnen 1 à 3 maanden",
  "Later dit jaar",
  "Ik oriënteer me nog",
];
const OPEN = "Nog te bespreken";

/** Korte referentie zoals W3B-7F3A2C, ook gebruikt als sleutel tegen dubbel versturen. */
export const newReference = () =>
  `W3B-${crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;

/** Enkel een gewone voornaam (letters, apostrof of koppelteken); anders laten we hem weg. */
function firstName(name: unknown): string | null {
  const first = typeof name === "string" ? name.trim().split(/\s+/)[0] : "";
  return /^\p{L}[\p{L}'’-]{0,29}$/u.test(first) ? first : null;
}

export function confirmationMail(
  lead: Lead,
  opts: { reference: string; siteUrl: string; btw?: string },
) {
  const topics = Array.isArray(lead.topics) ? (lead.topics as string[]) : [];
  const names = [...new Set(topics.map((t) => TOPIC_NAMES[t]).filter(Boolean))];
  const audit = lead.type === "audit";
  const voornaam = firstName(lead.name);
  const template = voornaam
    ? AANVRAAG_ONTVANGEN
    : AANVRAAG_ONTVANGEN.replace("Bedankt, {{voornaam}}.", "Bedankt.");

  const html = fillTemplate(template, {
    site_url: opts.siteUrl,
    referentie: opts.reference,
    voornaam: voornaam ?? "",
    projecttype: names.join(", ") || OPEN,
    budget: audit ? "Gratis" : (BUDGET_NAMES[String(lead.budget)] ?? OPEN),
    gewenste_start: PLANNING.includes(String(lead.planning)) ? String(lead.planning) : OPEN,
    btw_nummer: opts.btw,
  });
  return {
    subject: `We hebben je aanvraag ontvangen (${opts.reference})`,
    html,
    text: [
      voornaam ? `Bedankt, ${voornaam}. We hebben je aanvraag.` : "Bedankt. We hebben je aanvraag.",
      "",
      "Een van onze ontwikkelaars leest je aanvraag zelf door. Binnen 1 werkdag krijg je een persoonlijk antwoord.",
      `Referentie: ${opts.reference}`,
      "",
      "Iets vergeten te vermelden? Antwoord gewoon op deze e-mail.",
      "",
      "Tot snel,",
      "Het team van W3BVISION",
    ].join("\n"),
  };
}

const LABELS: Record<string, string> = {
  name: "Naam",
  email: "E-mail",
  telefoon: "Telefoon",
  bedrijf: "Bedrijf",
  website: "Website",
  type: "Soort",
  topics: "Onderwerpen",
  budget: "Budget",
  planning: "Planning",
  bericht: "Bericht",
  ontvangen: "Ontvangen",
};

export function teamMail(lead: Lead, reference: string) {
  const rows = Object.entries(LABELS)
    .filter(([key]) => lead[key] !== undefined && lead[key] !== "")
    .map(([key, label]) => {
      const value = Array.isArray(lead[key])
        ? (lead[key] as string[]).join(", ")
        : String(lead[key]);
      return [label, value] as const;
    });
  const extra = ["quote", "calculation"].filter((k) => lead[k]);
  const kind =
    lead.type === "audit" ? "Website-audit" : lead.type === "offerte" ? "Offerte" : "Aanvraag";

  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:22px;color:#15171b">` +
    `<p style="margin:0 0 16px"><b>${escapeHtml(kind)} via de website</b> &middot; ${reference}</p>` +
    `<table cellpadding="0" cellspacing="0" style="border-collapse:collapse">` +
    rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:6px 16px 6px 0;color:#7c818b;vertical-align:top">${label}</td>` +
          `<td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
      )
      .join("") +
    `</table>` +
    extra
      .map(
        (k) =>
          `<p style="margin:20px 0 6px;color:#7c818b">${k === "quote" ? "Berekende prijs" : "Berekening"}</p>` +
          `<pre style="margin:0;padding:12px;background:#f3f4f6;border-radius:8px;font-size:12px;white-space:pre-wrap">${escapeHtml(JSON.stringify(lead[k], null, 2))}</pre>`,
      )
      .join("") +
    `<p style="margin:20px 0 0;color:#7c818b">Antwoord op deze mail om de klant rechtstreeks te antwoorden.</p></div>`;

  const text = [
    `${kind} via de website · ${reference}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...extra.map((k) => `\n${k}:\n${JSON.stringify(lead[k], null, 2)}`),
  ].join("\n");

  return { subject: `${kind}: ${String(lead.name)} (${reference})`, html, text };
}
