import Link from "next/link";
import { SwipeRow } from "@/components/about/SwipeRow";
import {
  IconDashboard,
  IconLayout,
  IconMapPin,
  IconServer,
  IconSparkles,
} from "@/components/about/Icons";
import { services } from "@/lib/services";

const icons = [IconLayout, IconMapPin, IconDashboard, IconSparkles, IconServer];
const copy = [
  "Websites op maat die bezoekers omzetten in klanten.",
  "Gevonden worden door klanten in je eigen regio.",
  "Software die past bij hoe je bedrijf werkt.",
  "Repetitief werk dat zichzelf afhandelt.",
  "Snel, veilig en altijd up-to-date.",
];

/** De vijf diensten als kaarten, met dezelfde opmaak als op /over-ons. */
export function RegioServices({ naam }: { naam: string }) {
  return (
    <section className="about-expertise page-section expertise-licht">
      <div className="portfolio-heading">
        <span className="section-eyebrow">WAT WE DOEN</span>
        <h2>
          Voor bedrijven in <span>{naam}.</span>
        </h2>
      </div>
      <SwipeRow className="about-expertise-grid" label="Onze diensten" itemLabel="dienst">
        {services.map((s, index) => {
          const Icon = icons[index];
          return (
            <Link key={s.slug} href={`/diensten/${s.slug}`} className="about-expertise-card">
              <span className="about-icon-tile" aria-hidden="true">
                <Icon />
              </span>
              <h3>{s.label}</h3>
              <p>{copy[index]}</p>
              <span className="about-service-link">
                Bekijk de dienst <span aria-hidden="true">→</span>
              </span>
            </Link>
          );
        })}
      </SwipeRow>
    </section>
  );
}
