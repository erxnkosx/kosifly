import { ONDERHOUD, extra, lowestPrice } from "@/lib/pricing";
import type { services, ServiceSlug } from "@/lib/services";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

const lowest = (plans: readonly { price: number }[]) =>
  Math.min(...plans.map((p) => p.price).filter((price) => price > 0));

/** Vanaf-prijs per dienst, uit dezelfde data als /prijzen. */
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
      return once(lowestPrice("website"));
    // De SEO-basis zit in elke website; lokale SEO apart start bij SEO setup.
    case "lokale-seo":
      return once(extra("seo-setup").price);
    case "web-apps":
      return once(lowestPrice("software"));
    // Automatisaties en chatbots: de goedkoopste van de twee.
    case "ai-automatisaties":
      return once(Math.min(lowestPrice("automatisatie"), lowestPrice("chatbot")));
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
