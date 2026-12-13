/** Verzonnen cijfers voor `npm run rapport -- voorbeeld` en de test; nooit voor een echte klant. */
export function sampleData(p) {
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const days = Array.from(
    { length: Number(p.end.slice(8)) },
    (_, i) => `${p.start.slice(0, 8)}${String(i + 1).padStart(2, "0")}`,
  );
  const perDag = days.map((datum, i) => ({
    datum,
    klikken: Math.round(18 + 10 * Math.sin(i / 3) + rnd() * 14),
    weergaven: 0,
  }));
  return {
    klant: "voorbeeld",
    periode: p,
    zoeken: {
      klikken: perDag.reduce((s, d) => s + d.klikken, 0),
      weergaven: 14820,
      ctr: 4.6,
      positie: 6.2,
      vorige: { klikken: 540, weergaven: 12960, ctr: 4.1, positie: 7.4 },
      perDag,
      zoekopdrachten: [
        { zoekopdracht: "loodgieter puurs", klikken: 112, weergaven: 1480, positie: 1.6 },
        { zoekopdracht: "voorbeeldbedrijf", klikken: 96, weergaven: 310, positie: 1 },
        { zoekopdracht: "loodgieter bornem", klikken: 61, weergaven: 1920, positie: 3.8 },
        { zoekopdracht: "ketel onderhoud puurs", klikken: 38, weergaven: 870, positie: 4.4 },
        { zoekopdracht: "lek herstellen", klikken: 22, weergaven: 2650, positie: 9.1 },
      ],
      gevolgd: [
        { zoekopdracht: "loodgieter puurs", positie: 1.6, vorige: 2.3, klikken: 112 },
        { zoekopdracht: "loodgieter bornem", positie: 3.8, vorige: 5.1, klikken: 61 },
        { zoekopdracht: "loodgieter willebroek", positie: 8.2, vorige: 7.9, klikken: 9 },
      ],
    },
    profiel: {
      weergaven: 3240,
      oproepen: 87,
      routes: 41,
      websiteklikken: 156,
      vorige: { weergaven: 2890, oproepen: 71, routes: 44, websiteklikken: 128 },
    },
    reviews: { nieuw: 6, gemiddeldeNieuw: 4.8, gemiddelde: 4.8, totaal: 64 },
    bezoekers: {
      bezoekers: 1420,
      sessies: 1890,
      paginaweergaven: 4310,
      vorige: { bezoekers: 1240, sessies: 1650, paginaweergaven: 3980 },
      perDag: perDag.map((d) => ({ datum: d.datum, bezoekers: Math.round(d.klikken * 2.1) })),
      kanalen: [
        { kanaal: "Organic Search", sessies: 980 },
        { kanaal: "Direct", sessies: 410 },
        { kanaal: "Organic Social", sessies: 260 },
        { kanaal: "Referral", sessies: 140 },
      ],
    },
    snelheid: {
      mobiel: { score: 94, lcp: "1,8 s" },
      desktop: { score: 99, lcp: "0,6 s" },
      gemeten: p.end,
    },
    uptime: { procent: 99.98, storingen: 1, minutenOffline: 9 },
    samenvatting:
      "Een sterke maand: meer mensen vonden je via Google en je profiel leverde 87 telefoontjes op. Op 'loodgieter bornem' stijg je naar plaats 4; met de nieuwe pagina voor Bornem mikken we volgende maand op de top 3.",
    gedaan: [
      "Nieuwe pagina 'Loodgieter in Bornem' gepubliceerd",
      "Twee berichten op je Google-profiel geplaatst",
      "Zes nieuwe reviews beantwoord",
      "WordPress en plugins bijgewerkt, back-ups nagekeken",
    ],
    volgende: [
      "Pagina voor Willebroek",
      "Foto's van recente werken op je profiel",
      "Snelheid van de contactpagina verbeteren",
    ],
    gesprek: "We bellen je in de eerste week van de maand om de cijfers samen te overlopen.",
  };
}
