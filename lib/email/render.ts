/**
 * Vult een e-mailtemplate uit emails/templates/ in: elke {{veld}} wordt vervangen door de waarde,
 * HTML-veilig gemaakt. Zonder btw-nummer valt "· BTW {{btw_nummer}}" in de voettekst weg.
 * scripts/send-email.mjs gebruikt dezelfde regels (daar staat een kopie in gewoon JavaScript).
 */
export type MailValues = Record<string, string | undefined>;

export const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function fillTemplate(html: string, values: MailValues): string {
  const out = values.btw_nummer ? html : html.replaceAll(" &middot; BTW {{btw_nummer}}", "");
  return out.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/g, (_, key: string) =>
    escapeHtml(values[key] ?? ""),
  );
}

/** De velden {{...}} die een template nog nodig heeft. */
export const templateFields = (html: string) => [
  ...new Set([...html.matchAll(/\{\{\s*([a-z0-9_]+)\s*\}\}/g)].map((m) => m[1])),
];
