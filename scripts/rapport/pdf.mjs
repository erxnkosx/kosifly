/**
 * Het maandrapport als A4-pdf in de huisstijl (inkt, zilver, blauw #2a3f96; Montserrat en Inter).
 * Elke sectie verschijnt alleen als er cijfers voor zijn; verschillen tonen we tegenover de maand ervoor.
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
import { escapeHtml as esc, root } from "../lib/mail.mjs";

const NL = new Intl.NumberFormat("nl-BE");
const num = (n) => (n == null ? "–" : NL.format(n));
const file = (p) => pathToFileURL(path.join(root, p)).href;

export const monthName = (p) =>
  new Intl.DateTimeFormat("nl-BE", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(p.year, p.month - 1, 1)),
  );
const shortDate = (iso) =>
  new Intl.DateTimeFormat("nl-BE", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );

/** Verschil tegenover vorige maand: { tekst, richting } of null als er niets te vergelijken valt. */
export function delta(now, before, { lowerIsBetter = false } = {}) {
  if (now == null || before == null) return null;
  if (before === 0)
    return now === 0 ? { tekst: "gelijk", richting: 0 } : { tekst: "nieuw", richting: 1 };
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return { tekst: "gelijk", richting: 0 };
  const better = lowerIsBetter ? pct < 0 : pct > 0;
  return { tekst: `${pct > 0 ? "+" : "−"}${Math.abs(pct)}%`, richting: better ? 1 : -1 };
}
/** Positie: lager is beter, en een percentage zegt weinig; toon dus de vorige positie. */
const positionDelta = (now, before) =>
  now == null || before == null
    ? null
    : {
        tekst: `was ${String(before).replace(".", ",")}`,
        richting: now < before ? 1 : now > before ? -1 : 0,
      };
const deltaHtml = (d) =>
  d
    ? `<span class="d ${d.richting > 0 ? "up" : d.richting < 0 ? "down" : ""}">${esc(d.tekst)}</span>`
    : "";

/** De belangrijkste cijfers, in volgorde van belang; ook gebruikt in de mail. */
export function headline(data) {
  const out = [];
  const z = data.zoeken;
  const pr = data.profiel;
  const b = data.bezoekers;
  if (z)
    out.push({
      label: "Klikken uit Google",
      waarde: z.klikken,
      d: delta(z.klikken, z.vorige?.klikken),
    });
  if (pr)
    out.push({
      label: "Oproepen via je Google-profiel",
      waarde: pr.oproepen,
      d: delta(pr.oproepen, pr.vorige?.oproepen),
    });
  if (pr)
    out.push({
      label: "Routeverzoeken",
      waarde: pr.routes,
      d: delta(pr.routes, pr.vorige?.routes),
    });
  if (z)
    out.push({
      label: "Keer gezien in Google",
      waarde: z.weergaven,
      d: delta(z.weergaven, z.vorige?.weergaven),
    });
  if (b)
    out.push({
      label: "Bezoekers op je site",
      waarde: b.bezoekers,
      d: delta(b.bezoekers, b.vorige?.bezoekers),
    });
  if (data.reviews) out.push({ label: "Nieuwe reviews", waarde: data.reviews.nieuw, d: null });
  if (data.uptime)
    out.push({
      label: "Online",
      waarde: `${String(data.uptime.procent).replace(".", ",")}%`,
      d: null,
    });
  return out;
}

/** Staafjes per dag als SVG; `series` = [{ datum, waarde }]. */
function chart(series, unit) {
  if (!series?.length) return "";
  const W = 640;
  const H = 150;
  const max = Math.max(1, ...series.map((s) => s.waarde));
  const step = W / series.length;
  const bar = Math.max(3, step * 0.62);
  const bars = series
    .map((s, i) => {
      const h = Math.max(s.waarde ? 3 : 1, (s.waarde / max) * (H - 18));
      return `<rect x="${(i * step + (step - bar) / 2).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${bar.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(3, bar / 2).toFixed(1)}" fill="url(#bar)"/>`;
    })
    .join("");
  const ticks = [0, Math.floor(series.length / 2), series.length - 1]
    .map(
      (i) =>
        `<span style="left:${((i + 0.5) / series.length) * 100}%">${esc(shortDate(series[i].datum))}</span>`,
    )
    .join("");
  return `<figure class="chart">
  <figcaption><b>${esc(unit)} per dag</b><span>hoogste dag: ${num(max)}</span></figcaption>
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" width="100%" height="${H}">
    <defs><linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b52b4"/><stop offset="1" stop-color="#2a3f96"/></linearGradient></defs>
    <line x1="0" y1="${H - 0.5}" x2="${W}" y2="${H - 0.5}" stroke="#dcdfe4"/>
    ${bars}
  </svg>
  <div class="ticks">${ticks}</div>
</figure>`;
}

const CHANNELS = {
  "Organic Search": "Google en andere zoekmachines",
  Direct: "Rechtstreeks",
  "Organic Social": "Sociale media",
  "Paid Social": "Betaalde sociale media",
  "Paid Search": "Advertenties in Google",
  Referral: "Via andere websites",
  "Organic Maps": "Kaarten",
  Email: "E-mail",
  Unassigned: "Onbekend",
  Display: "Banners",
};

const section = (title, body, cls = "") =>
  `<section class="${cls}"><h2>${title}</h2>${body}</section>`;
const stat = (label, value, d, note = "") =>
  `<div class="stat"><div class="l">${esc(label)}</div><div class="v">${value}${deltaHtml(d)}</div>${note ? `<div class="n">${esc(note)}</div>` : ""}</div>`;

export function renderReport(data, client, { sample = false } = {}) {
  const p = data.periode;
  const month = monthName(p);
  const prevName = new Intl.DateTimeFormat("nl-BE", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(p.year, p.month - 2, 1)),
  );
  const kpis = headline(data).slice(0, 4);
  const z = data.zoeken;
  const pr = data.profiel;
  const rv = data.reviews;
  const b = data.bezoekers;
  const parts = [];

  if (data.samenvatting)
    parts.push(
      section(
        "In het kort",
        `<p class="lead">${esc(data.samenvatting).replace(/\n/g, "<br>")}</p>`,
        "kort",
      ),
    );

  if (kpis.length)
    parts.push(
      `<div class="kpis">${kpis
        .map(
          (k) =>
            `<div class="kpi"><div class="l">${esc(k.label)}</div><div class="v">${typeof k.waarde === "number" ? num(k.waarde) : esc(k.waarde)}</div>${k.d ? `<div class="dd">${deltaHtml(k.d)} <span>t.o.v. ${esc(prevName)}</span></div>` : ""}</div>`,
        )
        .join("")}</div>`,
    );

  if (z?.perDag?.length)
    parts.push(
      chart(
        z.perDag.map((d) => ({ datum: d.datum, waarde: d.klikken })),
        "Klikken uit Google",
      ),
    );
  else if (b?.perDag?.length)
    parts.push(
      chart(
        b.perDag.map((d) => ({ datum: d.datum, waarde: d.bezoekers })),
        "Bezoekers",
      ),
    );

  if (z) {
    const tracked = z.gevolgd?.length
      ? `<h3>Jouw zoekwoorden</h3><table><thead><tr><th>Zoekwoord</th><th>Positie</th><th>Vorige maand</th><th>Klikken</th></tr></thead><tbody>${z.gevolgd
          .map((g) => {
            const better = g.positie != null && g.vorige != null && g.positie < g.vorige;
            const worse = g.positie != null && g.vorige != null && g.positie > g.vorige;
            return `<tr><td>${esc(g.zoekopdracht)}</td><td><b>${g.positie == null ? "niet gevonden" : String(g.positie).replace(".", ",")}</b>${better ? ' <span class="d up">↑</span>' : worse ? ' <span class="d down">↓</span>' : ""}</td><td>${g.vorige == null ? "–" : String(g.vorige).replace(".", ",")}</td><td>${num(g.klikken)}</td></tr>`;
          })
          .join(
            "",
          )}</tbody></table><p class="note">Positie = gemiddelde plaats in de gewone Google-resultaten (1 is bovenaan).</p>`
      : "";
    const top = z.zoekopdrachten?.length
      ? `<h3>Waarop mensen je vonden</h3><table><thead><tr><th>Zoekopdracht</th><th>Klikken</th><th>Gezien</th><th>Positie</th></tr></thead><tbody>${z.zoekopdrachten
          .map(
            (q) =>
              `<tr><td>${esc(q.zoekopdracht)}</td><td><b>${num(q.klikken)}</b></td><td>${num(q.weergaven)}</td><td>${String(q.positie).replace(".", ",")}</td></tr>`,
          )
          .join("")}</tbody></table>`
      : "";
    parts.push(
      section(
        "Gevonden in Google",
        `<div class="stats">${stat("Keer gezien", num(z.weergaven), delta(z.weergaven, z.vorige?.weergaven))}${stat("Klikken", num(z.klikken), delta(z.klikken, z.vorige?.klikken))}${stat("Doorklikratio", `${String(z.ctr).replace(".", ",")}%`, null)}${stat("Gem. positie", z.positie == null ? "–" : String(z.positie).replace(".", ","), positionDelta(z.positie, z.vorige?.positie), "1 is bovenaan")}</div>${tracked}${top}`,
      ),
    );
  }

  if (pr || rv) {
    const profile = pr
      ? `<div class="stats">${stat("Profiel bekeken", num(pr.weergaven), delta(pr.weergaven, pr.vorige?.weergaven))}${stat("Oproepen", num(pr.oproepen), delta(pr.oproepen, pr.vorige?.oproepen))}${stat("Routeverzoeken", num(pr.routes), delta(pr.routes, pr.vorige?.routes))}${stat("Naar je website", num(pr.websiteklikken), delta(pr.websiteklikken, pr.vorige?.websiteklikken))}</div>`
      : "";
    const revs = rv
      ? `<div class="stats three">${stat("Nieuwe reviews", num(rv.nieuw), null, rv.gemiddeldeNieuw ? `gemiddeld ${String(rv.gemiddeldeNieuw).replace(".", ",")} sterren` : "")}${stat("Gemiddelde score", rv.gemiddelde == null ? "–" : `${String(rv.gemiddelde).replace(".", ",")} ★`, null)}${stat("Reviews in totaal", num(rv.totaal), null)}</div>`
      : "";
    parts.push(section("Je Google-profiel", profile + revs));
  }

  if (b) {
    const total = b.kanalen?.reduce((s, k) => s + k.sessies, 0) || 0;
    const channels = b.kanalen?.length
      ? `<h3>Waar je bezoekers vandaan kwamen</h3><div class="bars">${b.kanalen
          .map(
            (k) =>
              `<div class="barrow"><span>${esc(CHANNELS[k.kanaal] ?? k.kanaal)}</span><i><b style="width:${total ? Math.round((k.sessies / total) * 100) : 0}%"></b></i><em>${num(k.sessies)}</em></div>`,
          )
          .join("")}</div>`
      : "";
    const chartHere =
      z?.perDag?.length && b.perDag?.length
        ? chart(
            b.perDag.map((d) => ({ datum: d.datum, waarde: d.bezoekers })),
            "Bezoekers",
          )
        : "";
    parts.push(
      section(
        "Bezoekers op je website",
        `<div class="stats three">${stat("Bezoekers", num(b.bezoekers), delta(b.bezoekers, b.vorige?.bezoekers))}${stat("Bezoeken", num(b.sessies), delta(b.sessies, b.vorige?.sessies))}${stat("Pagina's bekeken", num(b.paginaweergaven), delta(b.paginaweergaven, b.vorige?.paginaweergaven))}</div>${chartHere}${channels}`,
      ),
    );
  }

  if (data.uptime || data.snelheid) {
    const u = data.uptime;
    const s = data.snelheid;
    parts.push(
      section(
        "Gezondheid van je site",
        `<div class="stats">${u ? stat("Online", `${String(u.procent).replace(".", ",")}%`, null) + stat("Storingen", num(u.storingen), null, u.storingen ? `${num(u.minutenOffline)} minuten offline` : "geen onderbreking") : ""}${s ? stat("Snelheid gsm", `${s.mobiel.score}<small>/100</small>`, null, s.mobiel.lcp ? `zichtbaar na ${s.mobiel.lcp}` : "") + stat("Snelheid computer", `${s.desktop.score}<small>/100</small>`, null, s.desktop.lcp ? `zichtbaar na ${s.desktop.lcp}` : "") : ""}</div>${s ? `<p class="note">Snelheid gemeten met Google PageSpeed op ${esc(shortDate(s.gemeten))}.</p>` : ""}`,
      ),
    );
  }

  const list = (items) =>
    `<ul class="check">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const done = data.gedaan?.length ? section("Wat we deze maand deden", list(data.gedaan)) : "";
  const next = data.volgende?.length ? section("Volgende maand", list(data.volgende), "next") : "";
  if (done || next) parts.push(`<div class="cols">${done}${next}</div>`);
  if (data.gesprek) parts.push(section("Ons maandgesprek", `<p>${esc(data.gesprek)}</p>`));

  const font = (name, weight, f) =>
    `@font-face{font-family:"${name}";font-weight:${weight};src:url("${file(f)}") format("woff2");}`;
  return `<!doctype html><html lang="nl-BE"><head><meta charset="utf-8"><title>Maandrapport ${esc(month)} – ${esc(client.naam)}</title><style>
${font("Inter", 400, "node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2")}
${font("Inter", 500, "node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2")}
${font("Inter", 600, "node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2")}
${font("Inter", 700, "node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2")}
${font("Montserrat", 700, "node_modules/@fontsource/montserrat/files/montserrat-latin-700-normal.woff2")}
${font("Montserrat", 800, "node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2")}
@page { size: A4; margin: 16mm 0 18mm; }
@page :first { margin-top: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; }
body { font-family: Inter, Arial, sans-serif; color: #15171b; font-size: 10.5pt; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.wrap { padding: 0 16mm; }
header { position: relative; overflow: hidden; color: #fff; padding: 16mm 16mm 13mm; margin-bottom: 9mm;
  background: radial-gradient(120% 140% at 100% 0%, rgba(42,63,150,.75) 0%, rgba(42,63,150,.18) 45%, rgba(18,20,27,0) 72%), #12141b; }
header::after { content: ""; position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,.07) 1px, transparent 1px); background-size: 14px 14px; }
header > * { position: relative; z-index: 1; }
.top { display: flex; justify-content: space-between; align-items: center; }
.top img { height: 8.5mm; }
.top span { font-size: 8pt; letter-spacing: .14em; text-transform: uppercase; color: #b9bec7; }
.eyebrow { margin-top: 14mm; font-size: 8.5pt; letter-spacing: .18em; text-transform: uppercase; color: #9aa9e6; font-weight: 600; }
h1 { margin: 2mm 0 0; font-family: Montserrat, Inter, sans-serif; font-weight: 800; font-size: 30pt; line-height: 1.05; letter-spacing: -.02em; }
h1 em { font-style: normal; color: #9aa9e6; }
.meta { margin-top: 4mm; color: #c9cdd5; font-size: 10.5pt; }
.meta b { color: #fff; font-weight: 600; }
section { margin-top: 8mm; break-inside: avoid; }
h2 { margin: 0 0 3.5mm; font-family: Montserrat, Inter, sans-serif; font-weight: 800; font-size: 14pt; letter-spacing: -.01em; display: flex; align-items: center; gap: 3mm; }
h2::before { content: ""; width: 2.2mm; height: 2.2mm; border-radius: 50%; background: #2a3f96; }
h3 { margin: 6mm 0 2mm; font-size: 10pt; font-weight: 700; color: #3c4049; }
.kort { margin-top: 0; }
.lead { margin: 0; font-size: 11.5pt; line-height: 1.6; color: #2b2e35; }
.kpis { display: grid; grid-template-columns: repeat(${Math.max(kpis.length, 1)}, 1fr); gap: 3.5mm; margin-top: 7mm; break-inside: avoid; }
.kpi { border: 1px solid #e4e6ea; border-radius: 4mm; padding: 4.5mm 4.5mm 4mm; background: linear-gradient(180deg, #fff, #f6f7f9); }
.kpi .l { font-size: 8.5pt; color: #6b7079; line-height: 1.3; min-height: 2.6em; }
.kpi .v { font-family: Montserrat, Inter, sans-serif; font-weight: 800; font-size: 21pt; letter-spacing: -.02em; margin-top: 1mm; }
.kpi .dd { margin-top: 1mm; font-size: 8pt; color: #8a8f98; }
.d { font-weight: 700; font-size: 8.5pt; padding: .4mm 1.6mm; border-radius: 99px; background: #eef0f4; color: #4a4e57; margin-left: 1.5mm; white-space: nowrap; }
.kpi .d { margin-left: 0; }
.d.up { background: #e8ecf8; color: #2a3f96; }
.d.down { background: #eef0f4; color: #4a4e57; }
.chart { margin: 7mm 0 0; padding: 4.5mm 5mm 3mm; border: 1px solid #e4e6ea; border-radius: 4mm; break-inside: avoid; }
.chart figcaption { display: flex; justify-content: space-between; font-size: 9pt; color: #6b7079; margin-bottom: 3mm; }
.chart figcaption b { color: #15171b; }
.chart svg { display: block; }
.ticks { position: relative; height: 5mm; font-size: 7.5pt; color: #8a8f98; }
.ticks span { position: absolute; top: 1.2mm; transform: translateX(-50%); white-space: nowrap; }
.ticks span:first-child { transform: none; left: 0 !important; }
.ticks span:last-child { transform: translateX(-100%); left: 100% !important; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid #e4e6ea; border-radius: 4mm; overflow: hidden; }
.stats.three { grid-template-columns: repeat(3, 1fr); }
.stats + .stats { margin-top: 3mm; }
.stat { padding: 3.6mm 4mm; border-left: 1px solid #e4e6ea; }
.stat:first-child { border-left: 0; }
.stat .l { font-size: 8.5pt; color: #6b7079; }
.stat .v { font-size: 15pt; font-weight: 700; letter-spacing: -.01em; margin-top: .6mm; display: flex; align-items: center; flex-wrap: wrap; }
.stat .v small { font-size: 9pt; color: #8a8f98; font-weight: 500; }
.stat .n { font-size: 8pt; color: #8a8f98; margin-top: .5mm; }
table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
th { text-align: left; font-weight: 600; font-size: 8pt; letter-spacing: .06em; text-transform: uppercase; color: #8a8f98; padding: 0 0 1.8mm; border-bottom: 1px solid #e4e6ea; }
td { padding: 2.1mm 0; border-bottom: 1px solid #eef0f2; }
th:not(:first-child), td:not(:first-child) { text-align: right; width: 22%; }
.note { font-size: 8pt; color: #8a8f98; margin: 2mm 0 0; }
.bars { display: grid; gap: 2mm; }
.barrow { display: grid; grid-template-columns: 52mm 1fr 14mm; align-items: center; gap: 3mm; font-size: 9.5pt; }
.barrow i { height: 2.6mm; border-radius: 99px; background: #eef0f4; overflow: hidden; }
.barrow b { display: block; height: 100%; border-radius: 99px; background: #2a3f96; }
.barrow em { font-style: normal; text-align: right; font-weight: 600; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; break-inside: avoid; }
.cols section:only-child { grid-column: 1 / -1; }
.next ul.check li::before { content: "→"; background: #eef0f7; color: #2a3f96; }
ul.check { list-style: none; margin: 0; padding: 0; display: grid; gap: 2.2mm; }
ul.check li { position: relative; padding-left: 7mm; color: #2b2e35; }
ul.check li::before { content: "✓"; position: absolute; left: 0; top: .2mm; width: 4.4mm; height: 4.4mm; border-radius: 50%; background: #2a3f96; color: #fff; font-size: 7pt; font-weight: 700; display: grid; place-items: center; }
.sign { margin-top: 10mm; padding-top: 5mm; border-top: 1px solid #e4e6ea; display: flex; justify-content: space-between; font-size: 9pt; color: #6b7079; break-inside: avoid; }
.sign b { color: #15171b; }
.sample { position: fixed; top: 40%; left: 0; right: 0; text-align: center; transform: rotate(-24deg); font: 800 64pt Montserrat, sans-serif; color: rgba(42,63,150,.08); letter-spacing: .1em; pointer-events: none; z-index: 9; }
</style></head><body>
${sample ? '<div class="sample">VOORBEELD</div>' : ""}
<header>
  <div class="top"><img src="${file("public/brand/w3bvision-logo-wit.svg")}" alt="W3BVISION"><span>${esc(client.website.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</span></div>
  <div class="eyebrow">Maandrapport</div>
  <h1>${esc(month.charAt(0).toUpperCase() + month.slice(1))}<em>.</em></h1>
  <div class="meta"><b>${esc(client.naam)}</b> · ${esc(shortDate(p.start))} tot ${esc(shortDate(p.end))} ${p.year}</div>
</header>
<div class="wrap">
${parts.join("\n")}
<div class="sign"><span>Vragen over dit rapport? Antwoord op de mail of bel ons.<br><b>info@w3bvision.com</b> · <b>+32 483 69 04 26</b></span><span style="text-align:right">Het team van<br><b>W3BVISION</b></span></div>
</div>
</body></html>`;
}

/** HTML → pdf met de Chrome die op deze computer staat (Playwright). */
export async function toPdf(html, out) {
  const { chromium } = await import("@playwright/test");
  const fs = await import("node:fs");
  const tmp = out.replace(/\.pdf$/, ".html");
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(tmp).href, { waitUntil: "networkidle" });
    await page.pdf({
      path: out,
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate:
        '<div style="width:100%;padding:0 16mm;font:7.5pt Arial,sans-serif;color:#8a8f98;display:flex;justify-content:space-between"><span>W3BVISION · Maandrapport</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    });
  } finally {
    await browser.close();
    fs.rmSync(tmp, { force: true });
  }
  return out;
}
