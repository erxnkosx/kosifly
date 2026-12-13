/**
 * Gedeelde donkere achtergrond van de zilver × blauw-huisstijl (Figma): basis #12141b, een kleine blauwe gloed
 * linksboven (#22388f), een grote gloed rechtsonder (#2845ad) en een wit stippenraster van 20px op 11% dekking.
 * Alles in CSS (app/styles/zilver-blauw.css), zonder afbeeldingen buiten het stippentegeltje.
 * Plaats hem als eerste kind in een donkere sectie. `variant="footer"`: de gloeden van de footer (midden, links, rechtsonder).
 * `priority` bestaat nog voor oudere aanroepen, maar doet niets meer: er valt niets vooraf te laden.
 */
export function HeroBackdrop({
  variant = "hero",
}: { priority?: boolean; variant?: "hero" | "footer" } = {}) {
  return <div className="hero-backdrop" data-variant={variant} aria-hidden="true" />;
}
