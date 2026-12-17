/** AI-gebruikskosten, zoals in de prijslijst (hoofdstuk 9). */
export const AI_USAGE = {
  intro:
    "AI-gebruikskosten zijn standaard niet inbegrepen in de eenmalige ontwikkelingsprijzen of onderhoudsabonnementen.",
  model: "W3BVISION werkt standaard met een Customer-Owned API Model. Dit betekent:",
  steps: [
    "W3BVISION ontwikkelt en configureert de AI-oplossing.",
    "De klant beschikt over een eigen API-account, bijvoorbeeld bij OpenAI.",
    "De klant koppelt zijn eigen betaalmethode.",
    "De AI-provider factureert het effectieve gebruik rechtstreeks aan de klant.",
    "W3BVISION factureert afzonderlijk voor ontwikkeling en eventueel maandelijks beheer.",
  ],
  usage:
    "De klant betaalt dus zelf de variabele kosten voor AI-gebruik, zoals tokens, berichten of gesprekken, afhankelijk van de gebruikte provider.",
  managed:
    "Indien gewenst kan W3BVISION ook een beheerd gebruiksmodel aanbieden met een vooraf afgesproken verbruiksbudget en duidelijke limieten.",
  external:
    "Externe licenties, API-kosten, hosting en softwareabonnementen worden afzonderlijk aangerekend, tenzij anders overeengekomen.",
} as const;
