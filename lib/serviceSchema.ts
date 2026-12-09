import { OFFERS } from "@/components/pricing/custom/CustomWork.data";
import { ONDERHOUD, PACKAGES, SEO } from "@/lib/pricing";
import type { services, ServiceSlug } from "@/lib/services";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

const lowest = (plans: readonly { price: number }[]) =>
  Math.min(...plans.map((p) => p.price).filter((price) => price > 0));
/** "€ 2.500 – € 6.000" of "vanaf € 1.200" → [2500, 6000] of [1200] */
const amounts = (text: string) =>
  [...text.matchAll(/€\s?([\d.]+)/g)].map((m) => Number(m[1].replace(/\./g, "")));
const offer = (title: string) => OFFERS.find((o) => o.title === title)!;

/** Vanaf-prijs per dienst, uit dezelfde data als /prijzen. */
function priceSpecification(slug: ServiceSlug) {
  const monthly = (price: number) => ({
    "@type": "UnitPriceSpecification",
    minPrice: price,
    priceCurrency: "EUR",
    unitText: "per maand",
    referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
  });
  const once = (min: number, max?: number) => ({
    "@type": "PriceSpecification",
    minPrice: min,
    ...(max ? { maxPrice: max } : {}),
    priceCurrency: "EUR",
  });
  switch (slug) {
    case "webdesign":
      return once(lowest(PACKAGES));
    case "lokale-seo":
      return monthly(lowest(SEO));
    case "web-apps": {
      const [min, max] = amounts(offer("Web apps & maatwerksoftware").price);
      return once(min, max);
    }
    case "ai-automatisaties":
      return once(amounts(offer("AI & automatisaties").price)[0]);
    case "onderhoud-hosting":
      return monthly(lowest(ONDERHOUD));
  }
}

/** Service en BreadcrumbList (Home › Diensten › dienst) voor een dienstpagina. Geen beoordelingen. */
export function serviceSchema(service: (typeof services)[number]) {
  const url = `${SITE.url}/diensten/${service.slug}`;
  const spec = priceSpecification(service.slug);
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
      offers: {
        "@type": "Offer",
        url: `${url}#prijs`,
        price: spec.minPrice,
        priceCurrency: "EUR",
        priceSpecification: spec,
      },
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
