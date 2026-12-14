/** Domein en bedrijfsgegevens: de enige bron voor metadata, structured data en contactgegevens op de site. */
export const SITE = {
  name: "W3BVISION",
  /* Voorlopig het adres waarop de site echt staat. w3bvision.be is gekocht maar nog niet aan de site gekoppeld;
   * zolang dat zo is, moeten canonieke adressen, sitemap, deelknoppen en deelbeeld naar een adres wijzen dat opent.
   * Zet dit terug op https://w3bvision.be zodra het domein aan Cloudflare Pages gekoppeld is. */
  url: "https://w3bvision.pages.dev",
  description:
    "Websites die klanten opleveren, software op maat en AI-automatisaties die je tijd besparen. Vaste prijs vooraf en één aanspreekpunt.",
  email: "info@w3bvision.be",
  phone: "+32 483 69 04 26",
  phoneHref: "tel:+32483690426",
  locality: "Puurs-Sint-Amands",
  country: "België",
  hours: "ma–zo, 9–18u",
} as const;

/** @id van de ProfessionalService (app/layout.tsx), zodat andere structured data ernaar kan verwijzen. */
export const ORGANIZATION_ID = `${SITE.url}/#organization`;
