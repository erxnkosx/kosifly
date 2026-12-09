export const services = [
  {
    slug: "webdesign",
    label: "Webdesign & development",
    short: "Webdesign",
    /** Korte titel voor de vaste actiebalk op de gsm. */
    bar: "Webdesign",
    description: "Websites die bezoekers omzetten in klanten",
    title: "Webdesign & development voor KMO’s | Kosifly",
    meta: "Snelle websites op maat van je KMO, met een strategie die van bezoekers aanvragen maakt. Live in vijf weken, met een vaste prijs.",
    lines: ["Een website die", "bezoekers omzet in"],
    accent: "klanten",
    body: "We ontwerpen en bouwen snelle websites op maat van je KMO, met een strategie die van bezoekers aanvragen maakt.",
    cta: "Vraag je gratis website-audit",
    ctaHref: "/website-audit",
    /** Korte versie voor de vaste actiebalk op de gsm. */
    barAction: "Gratis audit",
    secondary: { label: "Bekijk de case", href: "#etalage" },
  },
  {
    slug: "lokale-seo",
    label: "Lokale SEO",
    short: "Lokale SEO",
    bar: "Lokale SEO",
    description: "Gevonden worden in je eigen regio",
    title: "Lokale SEO voor KMO’s | Gevonden in je regio | Kosifly",
    meta: "Beter vindbaar in Google en Google Maps voor wie in je regio zoekt wat jij aanbiedt. Opstart in twee weken, elke maand een rapport.",
    lines: ["Wie in je regio", "zoekt, vindt"],
    accent: "jou",
    body: "We maken je beter vindbaar in Google en Google Maps voor wie in je regio zoekt wat jij aanbiedt. Elke maand zie je wat het oplevert.",
    cta: "Vraag je gratis SEO-check",
    barAction: "Gratis SEO-check",
    secondary: { label: "Bekijk de case", href: "#etalage" },
  },
  {
    slug: "web-apps",
    label: "Web apps & maatwerksoftware",
    short: "Web apps & maatwerk",
    bar: "Web apps",
    description: "Software die past bij hoe jij werkt",
    title: "Web apps & maatwerksoftware voor KMO’s | Kosifly",
    meta: "Klantenportalen, dashboards en boekingssystemen op maat. Software die zich aanpast aan je bedrijf, met een klikbaar prototype na vier weken.",
    lines: ["Software die", "past bij hoe jij"],
    accent: "werkt",
    body: "Klantenportalen, dashboards en boekingssystemen op maat. Software die zich aanpast aan je bedrijf, niet omgekeerd.",
    cta: "Bespreek je idee",
    barAction: "Bespreek je idee",
    secondary: { label: "Bekijk de case", href: "#etalage" },
  },
  {
    slug: "ai-automatisaties",
    label: "AI & automatisaties",
    short: "AI & automatisaties",
    bar: "Automatisaties",
    description: "Minder handwerk, meer tijd om te groeien",
    title: "AI & automatisaties voor KMO’s | Kosifly",
    meta: "Automatiseer leadopvolging, offertes en opvolgmails. Bereken zelf hoeveel uur je wint en draai binnen zes weken live.",
    lines: ["Minder handwerk.", "Meer tijd om te"],
    accent: "groeien",
    body: "We automatiseren het repetitieve werk, van leadopvolging tot offertes, zodat jij tijd overhoudt voor je klanten.",
    cta: "Bespreek je idee",
    barAction: "Bespreek je idee",
    secondary: { label: "Bereken wat je verliest", href: "#rekentool" },
  },
  {
    slug: "onderhoud-hosting",
    label: "Onderhoud & hosting",
    short: "Onderhoud & hosting",
    bar: "Onderhoud",
    description: "Snel, veilig en altijd online",
    title: "Website-onderhoud & hosting voor KMO’s | Kosifly",
    meta: "Snelle hosting, updates, dagelijkse back-ups en 24/7 monitoring voor één vast bedrag per maand. Overstappen in vijf werkdagen.",
    lines: ["Snel, veilig", "en altijd"],
    accent: "online",
    body: "Updates, back-ups, beveiliging en snelle hosting voor één vast bedrag per maand. Problemen lossen we op voor jij ze merkt.",
    cta: "Vraag een gratis check",
    barAction: "Gratis check",
    secondary: { label: "Bekijk de pakketten", href: "#prijs" },
  },
] as const;
export type ServiceSlug = (typeof services)[number]["slug"];
export function serviceHref(label: string) {
  return (
    "/diensten/" +
    (services.find((s) => s.label === label || s.short === label)?.slug || "webdesign")
  );
}

/** Doel van de primaire knop van een dienst: een eigen pagina, of het contactformulier met die dienst gekozen. */
export function serviceCtaHref(service: (typeof services)[number]) {
  return "ctaHref" in service
    ? service.ctaHref
    : "/contact?dienst=" + encodeURIComponent(service.short);
}
