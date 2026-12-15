import { ONDERHOUD, PACKAGES, SEO } from "@/lib/pricing";
import type { services, ServiceSlug } from "@/lib/services";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

const lowest = (plans: readonly { price: number }[]) =>
  Math.min(...plans.map((p) => p.price).filter((price) => price > 0));

/** Vanaf-prijs per dienst, uit dezelfde data als /prijzen. Maatwerk (web apps, AI) krijgt een offerte: geen prijs. */
function priceSpecification(slug: ServiceSlug) {
  const monthly = (price: number) => ({
    "@type": "UnitPriceSpecification",
    minPrice: price,
    priceCurrency: "EUR",
    unitText: "per maand",
    referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
  });
  const once = (min: number) => ({
    "@type": "PriceSpecification",
    minPrice: min,
    priceCurrency: "EUR",
  });
  switch (slug) {
    case "webdesign":
      return once(lowest(PACKAGES));
    case "lokale-seo":
      return monthly(lowest(SEO));
    case "web-apps":
    case "ai-automatisaties":
      return null;
    case "onderhoud-hosting":
      return monthly(lowest(ONDERHOUD));
  }
}

/** Service en BreadcrumbList (Home › Diensten › dienst) voor een dienstpagina. Geen beoordelingen. */
export function serviceSchema(service: (typeof services)[number]) {
  const url = `${SITE.url}/diensten/${service.slug}`;
  const spec = priceSpecification(service.slug);
  const offers = spec && {
    "@type": "Offer",
    url: `${url}#prijs`,
    price: spec.minPrice,
    priceCurrency: "EUR",
    priceSpecification: spec,
  };
  return [
    {
      "@type": "Service",
      "@id": `${url}#service`,
      name: service.label,
      serviceType: service.label,
      description: service.meta,
      url,
      provider: { "@id": ORGANIZATION_ID },
      areaServed: "BE",
      ...(offers ? { offers } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
        { "@type": "ListItem", position: 2, name: "Diensten", item: `${SITE.url}/#diensten` },
        { "@type": "ListItem", position: 3, name: service.label, item: url },
      ],
    },
  ];
}
