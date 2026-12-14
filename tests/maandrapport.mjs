/**
 * Test van het maandrapport zonder netwerk: de bronnen lezen nagebootste antwoorden van Google en
 * UptimeRobot juist uit, het rapport toont enkel secties met cijfers en de mail heeft geen lege velden.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as bron from "../scripts/rapport/bronnen.mjs";
import { delta, headline, renderReport } from "../scripts/rapport/pdf.mjs";
import { sampleData } from "../scripts/rapport/voorbeeld.mjs";
import { fill, root, templateFields } from "../scripts/lib/mail.mjs";
import { portaalCijfers, portaalUrl, zoekPortaalKlant } from "../scripts/rapport/portaal.mjs";

process.env.GOOGLE_CLIENT_ID = "id";
process.env.GOOGLE_CLIENT_SECRET = "geheim";
process.env.GOOGLE_REFRESH_TOKEN = "token";
process.env.UPTIMEROBOT_API_KEY = "ur-test";

// Periode
assert.deepEqual(
  { ...bron.period("2026-02"), key: undefined },
  { key: undefined, year: 2026, month: 2, start: "2026-02-01", end: "2026-02-28" },
);
assert.equal(bron.previous(bron.period("2026-01")).key, "2025-12");
assert.throws(() => bron.period("2026-13"));

// Verschillen
assert.deepEqual(delta(110, 100), { tekst: "+10%", richting: 1 });
assert.deepEqual(delta(90, 100), { tekst: "−10%", richting: -1 });
assert.deepEqual(delta(5, 0), { tekst: "nieuw", richting: 1 });
assert.equal(delta(5, null), null);

// Nagebootste API's
const p = bron.period("2026-11");
const prev = bron.previous(p);
const calls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  const body =
    init.body && typeof init.body === "string" && init.body.startsWith("{")
      ? JSON.parse(init.body)
      : init.body;
  calls.push({ host: u.host, path: u.pathname, body });
  const json = (v, status = 200) => new Response(JSON.stringify(v), { status });
  if (u.host === "oauth2.googleapis.com") return json({ access_token: "at", expires_in: 3600 });
  if (u.host === "www.googleapis.com" && u.pathname.includes("searchAnalytics")) {
    const now = body.startDate === p.start;
    if (!body.dimensions)
      return json({
        rows: [
          {
            clicks: now ? 120 : 100,
            impressions: now ? 3000 : 2500,
            ctr: 0.04,
            position: now ? 5.26 : 6.1,
          },
        ],
      });
    if (body.dimensions[0] === "date")
      return json({ rows: [{ keys: ["2026-11-01"], clicks: 4, impressions: 90 }] });
    if (body.dimensionFilterGroups)
      return json({
        rows: [{ keys: ["taxi bornem"], clicks: 30, impressions: 200, position: now ? 1.2 : 2.4 }],
      });
    return json({ rows: [{ keys: ["taxi bornem"], clicks: 30, impressions: 200, position: 1.2 }] });
  }
  if (u.host === "businessprofileperformance.googleapis.com") {
    const now = u.searchParams.get("dailyRange.startDate.month") === "11";
    return json({
      multiDailyMetricTimeSeries: [
        {
          dailyMetricTimeSeries: [
            {
              dailyMetric: "CALL_CLICKS",
              timeSeries: { datedValues: [{ value: now ? "7" : "5" }, { value: "3" }, {}] },
            },
            {
              dailyMetric: "BUSINESS_IMPRESSIONS_MOBILE_MAPS",
              timeSeries: { datedValues: [{ value: "100" }] },
            },
            {
              dailyMetric: "BUSINESS_IMPRESSIONS_DESKTOP_SEARCH",
              timeSeries: { datedValues: [{ value: "50" }] },
            },
            { dailyMetric: "WEBSITE_CLICKS", timeSeries: { datedValues: [{ value: "12" }] } },
            { dailyMetric: "BUSINESS_DIRECTION_REQUESTS", timeSeries: {} },
          ],
        },
      ],
    });
  }
  if (u.host === "mybusiness.googleapis.com")
    return json({
      averageRating: 4.86,
      totalReviewCount: 52,
      reviews: [
        {
          starRating: "FIVE",
          createTime: "2026-11-20T10:00:00Z",
          updateTime: "2026-11-20T10:00:00Z",
        },
        {
          starRating: "FOUR",
          createTime: "2026-11-02T10:00:00Z",
          updateTime: "2026-11-02T10:00:00Z",
        },
        {
          starRating: "FIVE",
          createTime: "2026-10-28T10:00:00Z",
          updateTime: "2026-10-28T10:00:00Z",
        },
      ],
    });
  if (u.host === "analyticsdata.googleapis.com") {
    if (body.dimensions?.[0]?.name === "date")
      return json({
        rows: [{ dimensionValues: [{ value: "20261101" }], metricValues: [{ value: "40" }] }],
      });
    if (body.dimensions)
      return json({
        rows: [{ dimensionValues: [{ value: "Organic Search" }], metricValues: [{ value: "80" }] }],
      });
    const now = body.dateRanges[0].startDate === p.start;
    return json({
      rows: [
        { metricValues: [{ value: now ? "300" : "250" }, { value: "400" }, { value: "900" }] },
      ],
    });
  }
  if (u.host === "api.uptimerobot.com")
    return json({
      stat: "ok",
      monitors: [
        {
          custom_uptime_ranges: "99.950",
          logs: [
            { type: 1, duration: 600 },
            { type: 2, duration: 0 },
          ],
        },
      ],
    });
  if (u.host === "www.googleapis.com" && u.pathname.includes("pagespeed"))
    return json({
      lighthouseResult: {
        categories: {
          performance: { score: u.searchParams.get("strategy") === "mobile" ? 0.91 : 0.99 },
        },
        audits: { "largest-contentful-paint": { displayValue: "1,9 s" } },
      },
    });
  return json({ error: { message: `onverwacht: ${u.host}` } }, 500);
};

const client = {
  naam: "Test",
  website: "https://www.voorbeeld.be",
  searchConsole: "sc-domain:voorbeeld.be",
  zoekwoorden: ["Taxi Bornem", "taxi puurs"],
  analytics: "properties/123",
  bedrijfsprofiel: { account: "accounts/1", locatie: "locations/2" },
  uptimerobot: 9,
};

const zoeken = await bron.searchConsole(client, p, prev);
assert.equal(zoeken.klikken, 120);
assert.equal(zoeken.vorige.klikken, 100);
assert.equal(zoeken.positie, 5.3);
assert.equal(zoeken.ctr, 4);
assert.deepEqual(zoeken.gevolgd[0], {
  zoekopdracht: "Taxi Bornem",
  positie: 1.2,
  vorige: 2.4,
  klikken: 30,
});
assert.equal(zoeken.gevolgd[1].positie, null, "niet gevonden zoekwoord blijft leeg");
assert.ok(calls.some((c) => c.path.includes(encodeURIComponent("sc-domain:voorbeeld.be"))));

const profiel = await bron.businessProfile(client, p, prev);
assert.deepEqual(
  { ...profiel, vorige: undefined },
  { weergaven: 150, oproepen: 10, routes: 0, websiteklikken: 12, vorige: undefined },
);
assert.equal(profiel.vorige.oproepen, 8);

const reviews = await bron.reviews(client, p);
assert.deepEqual(reviews, { nieuw: 2, gemiddeldeNieuw: 4.5, gemiddelde: 4.9, totaal: 52 });

const bezoekers = await bron.analytics(client, p, prev);
assert.equal(bezoekers.bezoekers, 300);
assert.equal(bezoekers.vorige.bezoekers, 250);
assert.deepEqual(bezoekers.perDag, [{ datum: "2026-11-01", bezoekers: 40 }]);
assert.ok(calls.some((c) => c.path === "/v1beta/properties/123:runReport"));

assert.deepEqual(await bron.uptime(client, p), {
  procent: 99.95,
  storingen: 1,
  minutenOffline: 10,
});
const snelheid = await bron.pageSpeed(client);
assert.equal(snelheid.mobiel.score, 91);
assert.equal(snelheid.desktop.score, 99);

// Rapport met alle cijfers
const full = renderReport(
  sampleData(p),
  { naam: "Voorbeeldbedrijf", website: "https://www.voorbeeld.be" },
  { sample: true },
);
for (const text of [
  "November 2026",
  "In het kort",
  "Gevonden in Google",
  "Je Google-profiel",
  "Bezoekers op je website",
  "Gezondheid van je site",
  "Wat we deze maand deden",
  "Volgende maand",
  "VOORBEELD",
  "t.o.v. oktober",
])
  assert.ok(full.includes(text), `rapport mist "${text}"`);
assert.ok(!/undefined|NaN|\[object/.test(full), "geen lege waarden in het rapport");

// Rapport zonder bronnen: enkel wat er is, geen watermerk
const bare = renderReport(
  { periode: p, samenvatting: "Rustige maand.", gedaan: ["Updates"], volgende: [] },
  { naam: "Leeg", website: "https://leeg.be" },
);
assert.ok(bare.includes("Rustige maand.") && bare.includes("Updates"));
assert.ok(
  !/Gevonden in Google|Je Google-profiel|Bezoekers op je website|VOORBEELD|class="kpis"/.test(bare),
);
assert.deepEqual(headline({ periode: p }), []);

// Mailtemplate: alle velden die het script invult
const template = fs.readFileSync(path.join(root, "emails/templates/10-maandrapport.html"), "utf8");
const expected = [
  "site_url",
  "voorbeeldtekst",
  "maand",
  "voornaam",
  "website",
  "samenvatting",
].concat(
  [1, 2, 3].flatMap((i) => ["label", "waarde", "verschil", "kleur"].map((k) => `kpi_${i}_${k}`)),
);
assert.deepEqual(templateFields(template).sort(), expected.sort());
const mail = fill(
  template,
  Object.fromEntries(expected.map((k) => [k, k === "samenvatting" ? "<b>x</b>" : "v"])),
);
assert.ok(!mail.includes("{{") && mail.includes("&lt;b&gt;x&lt;/b&gt;"));

// Klantenportaal: tegels, de juiste klant en enkel https
{
  const d = sampleData(bron.period("2026-11"));
  const tegels = portaalCijfers(d);
  assert.ok(tegels.length >= 6 && tegels.length <= 24);
  for (const t of tegels) {
    assert.ok(t.label.length <= 60 && t.waarde.length <= 40, JSON.stringify(t));
    assert.ok(!t.uitleg || t.uitleg.length <= 160);
  }
  const klikken = tegels.find((t) => t.label === "Klikken uit Google");
  assert.equal(klikken.waarde, new Intl.NumberFormat("nl-BE").format(d.zoeken.klikken));
  assert.equal(klikken.vorige, new Intl.NumberFormat("nl-BE").format(d.zoeken.vorige.klikken));
  // Een positie krijgt geen "vorige": lager is beter, een procent zou het omgekeerde zeggen.
  assert.ok(tegels.filter((t) => t.waarde.startsWith("Plaats")).every((t) => !t.vorige));
  assert.deepEqual(portaalCijfers({ periode: d.periode }), []);
  const klanten = [
    { id: "1", naam: "Vteck", website: "https://vteck.be/" },
    { id: "2", naam: "Bakkerij De Testkorst", website: null },
  ];
  assert.equal(zoekPortaalKlant({ naam: "x", website: "https://www.vteck.be" }, klanten).id, "1");
  assert.equal(zoekPortaalKlant({ naam: "bakkerij de testkorst" }, klanten).id, "2");
  assert.equal(zoekPortaalKlant({ portaal: "Vteck" }, klanten).id, "1");
  assert.equal(zoekPortaalKlant({ naam: "Onbekend", website: "https://ander.be" }, klanten), null);
  assert.equal(portaalUrl("https://w3bvision.pages.dev/portaal"), "https://w3bvision.pages.dev");
  assert.equal(portaalUrl("http://127.0.0.1:8788"), "http://127.0.0.1:8788");
  assert.throws(() => portaalUrl("http://w3bvision.pages.dev"));
}

console.log("Maandrapport checks passed.");
