import Link from "next/link";
import { BtnArrow } from "@/components/ui/BtnArrow";

export type PlanCardProps = {
  name: string;
  /** Soort pakket boven de naam, bv. "Software-onderhoud". */
  kind?: string;
  tagline: string;
  /** Bedrag zonder "vanaf", bv. "€ 2.750". */
  price: string;
  /** "vanaf" vóór het bedrag (eenmalige vanaf-prijzen). */
  from?: boolean;
  /** Na het bedrag, bv. "/ maand". */
  unit?: string;
  note: string;
  delivery?: string;
  features: readonly string[];
  cta: { label: string; href: string };
  featured?: boolean;
  /** Label boven de kaart; enkel bij het pakket dat de meeste klanten kiezen. */
  chip?: string;
};

/** Pakketkaart van de prijzenpagina: naam, prijs, levertijd, knop en wat erin zit. */
export function PlanCard({
  name,
  kind,
  tagline,
  price,
  from,
  unit,
  note,
  delivery,
  features,
  cta,
  featured,
  chip,
}: PlanCardProps) {
  return (
    <article className={"prijs-card" + (featured ? " is-featured" : "")}>
      {chip && <span className="prijs-card-chip">{chip}</span>}
      {kind && <p className="prijs-card-kind">{kind}</p>}
      <h3>{name}</h3>
      <p className="prijs-card-tagline">{tagline}</p>
      <p className="prijs-card-price">
        {from && <span className="prijs-card-from">vanaf</span>}
        <b>{price}</b>
        {unit && <span className="prijs-card-unit">{unit}</span>}
      </p>
      <p className="prijs-card-note">{note}</p>
      {delivery && <p className="prijs-card-delivery">Klaar in {delivery}</p>}
      <Link
        href={cta.href}
        className={"sbtn " + (featured ? "sbtn-light" : "sbtn-primary") + " prijs-card-cta"}
      >
        {cta.label} <BtnArrow />
      </Link>
      <ul className="prijs-check">
        {features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
    </article>
  );
}
