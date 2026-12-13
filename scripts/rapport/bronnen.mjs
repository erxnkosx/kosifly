/**
 * Haalt de cijfers van één maand op, per bron. Elke bron is optioneel: zonder instelling of bij een fout
 * blijft die sectie leeg (null) en komt de reden in `waarschuwingen`. Er worden nooit cijfers verzonnen.
 *
 * - Search Console: weergaven, klikken, positie, klikken per dag, top-zoekopdrachten en gevolgde zoekwoorden
 * - Business Profile Performance API: weergaven van het profiel, oproepen, routes, websiteklikken
 * - My Business API v4: reviews (nieuw deze maand, gemiddelde, totaal)
 * - Google Analytics 4 (Data API): bezoekers, sessies, paginaweergaven, bezoekers per dag, kanalen
 * - PageSpeed Insights: snelheidsscore (meting op het moment van verzamelen)
 * - UptimeRobot: uptime en storingen in de maand
 */
import { google } from "./google.mjs";

const pad = (n) => String(n).padStart(2, "0");

/** "2026-11" → eerste en laatste dag; standaard de vorige maand. */
export function period(month) {
  const now = new Date();
  const [y, m] = month
    ? month.split("-").map(Number)
    : [now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear(), now.getMonth() || 12];
  if (!y || !m || m < 1 || m > 12)
    throw new Error(`ongeldige maand "${month}", gebruik bv. 2026-11`);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    key: `${y}-${pad(m)}`,
    year: y,
    month: m,
    start: `${y}-${pad(m)}-01`,
    end: `${y}-${pad(m)}-${pad(last)}`,
  };
}
export const previous = (p) =>
  period(p.month === 1 ? `${p.year - 1}-12` : `${p.year}-${pad(p.month - 1)}`);

const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/* ───────────── Search Console ───────────── */
async function gscQuery(site, p, extra = {}) {
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;
  const answer = await google(url, {
    startDate: p.start,
    endDate: p.end,
    dataState: "final",
    ...extra,
  });
  return answer.rows ?? [];
}
const gscTotals = (rows) => {
  const r = rows[0];
  return r
    ? {
        klikken: r.clicks,
        weergaven: r.impressions,
        ctr: round(r.ctr * 100),
        positie: round(r.position),
      }
    : { klikken: 0, weergaven: 0, ctr: 0, positie: null };
};

export async function searchConsole(cfg, p, prev) {
  const site = cfg.searchConsole;
  const [now, before, daily, queries] = await Promise.all([
    gscQuery(site, p),
    gscQuery(site, prev),
    gscQuery(site, p, { dimensions: ["date"], rowLimit: 31 }),
    gscQuery(site, p, { dimensions: ["query"], rowLimit: 8 }),
  ]);
  const result = {
    ...gscTotals(now),
    vorige: gscTotals(before),
    perDag: daily.map((r) => ({ datum: r.keys[0], klikken: r.clicks, weergaven: r.impressions })),
    zoekopdrachten: queries.map((r) => ({
      zoekopdracht: r.keys[0],
      klikken: r.clicks,
      weergaven: r.impressions,
      positie: round(r.position),
    })),
    gevolgd: [],
  };
  const words = cfg.zoekwoorden ?? [];
  if (words.length) {
    const regex = `^(${words.map((w) => w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})$`;
    const filter = {
      dimensions: ["query"],
      dimensionFilterGroups: [
        { filters: [{ dimension: "query", operator: "includingRegex", expression: regex }] },
      ],
    };
    const [a, b] = await Promise.all([gscQuery(site, p, filter), gscQuery(site, prev, filter)]);
    const pos = (rows, w) => rows.find((r) => r.keys[0] === w.toLowerCase());
    result.gevolgd = words.map((w) => ({
      zoekopdracht: w,
      positie: pos(a, w) ? round(pos(a, w).position) : null,
      vorige: pos(b, w) ? round(pos(b, w).position) : null,
      klikken: pos(a, w)?.clicks ?? 0,
    }));
  }
  return result;
}

/* ───────────── Google Bedrijfsprofiel ───────────── */
const GBP_METRICS = {
  BUSINESS_IMPRESSIONS_DESKTOP_MAPS: "weergaven",
  BUSINESS_IMPRESSIONS_DESKTOP_SEARCH: "weergaven",
  BUSINESS_IMPRESSIONS_MOBILE_MAPS: "weergaven",
  BUSINESS_IMPRESSIONS_MOBILE_SEARCH: "weergaven",
  CALL_CLICKS: "oproepen",
  BUSINESS_DIRECTION_REQUESTS: "routes",
  WEBSITE_CLICKS: "websiteklikken",
};
async function gbpTotals(location, p) {
  const q = new URLSearchParams();
  for (const m of Object.keys(GBP_METRICS)) q.append("dailyMetrics", m);
  const [sy, sm, sd] = p.start.split("-");
  const [ey, em, ed] = p.end.split("-");
  q.set("dailyRange.startDate.year", sy);
  q.set("dailyRange.startDate.month", String(+sm));
  q.set("dailyRange.startDate.day", String(+sd));
  q.set("dailyRange.endDate.year", ey);
  q.set("dailyRange.endDate.month", String(+em));
  q.set("dailyRange.endDate.day", String(+ed));
  const answer = await google(
    `https://businessprofileperformance.googleapis.com/v1/${location}:fetchMultiDailyMetricsTimeSeries?${q}`,
  );
  const totals = { weergaven: 0, oproepen: 0, routes: 0, websiteklikken: 0 };
  for (const group of answer.multiDailyMetricTimeSeries ?? [])
    for (const series of group.dailyMetricTimeSeries ?? [])
      for (const v of series.timeSeries?.datedValues ?? [])
        totals[GBP_METRICS[series.dailyMetric]] += Number(v.value ?? 0);
  return totals;
}
export async function businessProfile(cfg, p, prev) {
  const [now, before] = await Promise.all([
    gbpTotals(cfg.bedrijfsprofiel.locatie, p),
    gbpTotals(cfg.bedrijfsprofiel.locatie, prev),
  ]);
  return { ...now, vorige: before };
}

const STARS = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
export async function reviews(cfg, p) {
  const { account, locatie } = cfg.bedrijfsprofiel;
  const base = `https://mybusiness.googleapis.com/v4/${account}/${locatie}/reviews`;
  let token = "";
  let first = null;
  const fresh = [];
  for (let page = 0; page < 10; page++) {
    const answer = await google(
      `${base}?${new URLSearchParams({ pageSize: "50", orderBy: "updateTime desc", ...(token ? { pageToken: token } : {}) })}`,
    );
    first ??= answer;
    const list = answer.reviews ?? [];
    for (const r of list) {
      const day = r.createTime.slice(0, 10);
      if (day >= p.start && day <= p.end) fresh.push(STARS[r.starRating] ?? null);
    }
    const oldest = list.at(-1)?.updateTime?.slice(0, 10);
    token = answer.nextPageToken;
    if (!token || (oldest && oldest < p.start)) break;
  }
  const rated = fresh.filter(Boolean);
  return {
    nieuw: fresh.length,
    gemiddeldeNieuw: rated.length ? round(rated.reduce((a, b) => a + b, 0) / rated.length) : null,
    gemiddelde: first?.averageRating ? round(first.averageRating) : null,
    totaal: first?.totalReviewCount ?? null,
  };
}

/* ───────────── Google Analytics 4 ───────────── */
const ga = (property, body) =>
  google(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, body);
async function gaTotals(property, p) {
  const answer = await ga(property, {
    dateRanges: [{ startDate: p.start, endDate: p.end }],
    metrics: [{ name: "activeUsers" }, { name: "sessions" }, { name: "screenPageViews" }],
  });
  const v = answer.rows?.[0]?.metricValues?.map((m) => Number(m.value)) ?? [0, 0, 0];
  return { bezoekers: v[0], sessies: v[1], paginaweergaven: v[2] };
}
export async function analytics(cfg, p, prev) {
  const property = String(cfg.analytics).replace(/^properties\//, "");
  const [now, before, daily, channels] = await Promise.all([
    gaTotals(property, p),
    gaTotals(property, prev),
    ga(property, {
      dateRanges: [{ startDate: p.start, endDate: p.end }],
      dimensions: [{ name: "date" }],
      metrics: [{ name: "activeUsers" }],
      orderBys: [{ dimension: { dimensionName: "date" } }],
    }),
    ga(property, {
      dateRanges: [{ startDate: p.start, endDate: p.end }],
      dimensions: [{ name: "sessionDefaultChannelGroup" }],
      metrics: [{ name: "sessions" }],
      limit: 5,
    }),
  ]);
  const date = (d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
  return {
    ...now,
    vorige: before,
    perDag: (daily.rows ?? []).map((r) => ({
      datum: date(r.dimensionValues[0].value),
      bezoekers: Number(r.metricValues[0].value),
    })),
    kanalen: (channels.rows ?? []).map((r) => ({
      kanaal: r.dimensionValues[0].value,
      sessies: Number(r.metricValues[0].value),
    })),
  };
}

/* ───────────── Snelheid en uptime ───────────── */
export async function pageSpeed(cfg) {
  const run = async (strategy) => {
    const q = new URLSearchParams({ url: cfg.website, strategy, category: "performance" });
    if (process.env.PAGESPEED_API_KEY) q.set("key", process.env.PAGESPEED_API_KEY);
    const response = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`);
    const answer = await response.json();
    if (!response.ok)
      throw new Error(`PageSpeed antwoordde ${response.status}: ${answer.error?.message ?? ""}`);
    const lh = answer.lighthouseResult;
    return {
      score: Math.round((lh.categories.performance.score ?? 0) * 100),
      lcp: lh.audits["largest-contentful-paint"]?.displayValue ?? null,
    };
  };
  const [mobiel, desktop] = await Promise.all([run("mobile"), run("desktop")]);
  return { mobiel, desktop, gemeten: new Date().toISOString().slice(0, 10) };
}

export async function uptime(cfg, p) {
  const key = process.env.UPTIMEROBOT_API_KEY;
  if (!key) throw new Error("UPTIMEROBOT_API_KEY ontbreekt in .env.local");
  const from = Math.floor(Date.parse(`${p.start}T00:00:00Z`) / 1000);
  const to = Math.floor(Date.parse(`${p.end}T23:59:59Z`) / 1000);
  const response = await fetch("https://api.uptimerobot.com/v2/getMonitors", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      api_key: key,
      format: "json",
      monitors: String(cfg.uptimerobot),
      custom_uptime_ranges: `${from}_${to}`,
      logs: "1",
      logs_start_date: String(from),
      logs_end_date: String(to),
    }),
  });
  const answer = await response.json();
  const monitor = answer.monitors?.[0];
  if (answer.stat !== "ok" || !monitor)
    throw new Error(`UptimeRobot: ${answer.error?.message ?? "geen monitor gevonden"}`);
  const downs = (monitor.logs ?? []).filter((l) => l.type === 1);
  return {
    procent: Number(monitor.custom_uptime_ranges),
    storingen: downs.length,
    minutenOffline: Math.round(downs.reduce((s, l) => s + (l.duration ?? 0), 0) / 60),
  };
}
