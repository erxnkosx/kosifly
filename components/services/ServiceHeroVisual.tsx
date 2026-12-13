import type { ServiceSlug } from "@/lib/services";

/*
 * Beeld rechts in de hero van een dienstpagina (Figma, pagina Diensten). Elke dienst krijgt zijn eigen
 * beeld; een dienst zonder beeld houdt de gecentreerde hero met één rij pillen (zie ServicePage).
 */

/** Webdesign (Figma 126:1053 en gsm 127:1007): de laptop en gsm van Taxi Bornem met twee resultaten. */
function WebdesignVisual() {
  return (
    <div className="shv shv-web">
      <div className="shv-web-stage">
        <span className="shv-web-glow" aria-hidden="true" />
        {/* Zelfde schermen als de etalage en de case, in hoge resolutie. */}
        <img
          className="shv-web-laptop"
          src="/images/projects/taxi-desktop.webp"
          alt="De website van Taxi Bornem op een laptop"
          width={2509}
          height={1552}
          fetchPriority="high"
        />
        <img
          className="shv-web-phone"
          src="/images/projects/taxi-mobiel.webp"
          alt="Het reservatieformulier van Taxi Bornem op een gsm"
          width={712}
          height={1452}
        />
      </div>
      <ul className="shv-results" aria-label="Resultaten voor Taxi Bornem">
        <li className="shv-result shv-result-google">
          <strong>4,9 / 5</strong>
          <span>Google-score · 50+ reviews</span>
        </li>
        <li className="shv-result shv-result-online">
          <strong>24/7</strong>
          <span>online een rit aanvragen</span>
        </li>
      </ul>
    </div>
  );
}

export function ServiceHeroVisual({ slug }: { slug: ServiceSlug }) {
  if (slug === "webdesign") return <WebdesignVisual />;
  return null;
}

/** Of een dienst al een eigen herobeeld heeft (dan krijgt de hero twee kolommen). */
export function hasServiceHeroVisual(slug: ServiceSlug) {
  return slug === "webdesign";
}
