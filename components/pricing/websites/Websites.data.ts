import { WEBSITES } from "@/lib/pricing";

/**
 * Welke pakketkaarten uitgelicht zijn (donkere kaart). Het label "Onze aanrader" staat enkel bij het
 * aangeraden websitepakket. Inhoud en prijzen komen uit lib/pricing.ts.
 */
export const FEATURED: ReadonlySet<string> = new Set([
  "business",
  "shop-business",
  "auto-business",
  "assistant",
]);
export const RECOMMENDED = "business";

/** De drie websitepakketten (prijzenpagina, homepage, dienstpagina webdesign en de prototypes). */
export const WEBSITE_PACKAGES = WEBSITES.map((pkg) => ({
  id: pkg.id,
  title: pkg.name,
  description: pkg.audience,
  price: pkg.price,
  features: pkg.features,
  featured: pkg.id === RECOMMENDED,
  /** Oplevertermijnen worden per project overeengekomen. */
  delivery: "",
}));

export type WebsitePackage = (typeof WEBSITE_PACKAGES)[number];
