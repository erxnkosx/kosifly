import Link from "next/link";
import type { ReactNode } from "react";
import { SwipeDots } from "@/components/services/SwipeDots";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { fmt } from "@/lib/pricing";
import { SEO_PLANS, type Plan } from "../monthly/MonthlyPlans.data";
import { WEBSITE_PACKAGES } from "../websites/Websites.data";
import { calculatorHref } from "../wizard/calculatorHref";
import { PlanCard } from "./PlanCard";

/*
 * De pakketkaarten van /prijzen, ook voor de homepage en de dienstpagina’s, zodat een pakket overal
 * dezelfde kaart is. De stijl hangt onder .prijs-page (prijzen.css en zilver-blauw.css).
 */

type RowProps = { children: ReactNode; className?: string };

/** Rij pakketkaarten; op de gsm swipe je erdoor, met bolletjes eronder. */
export function PlanRow({ children, className }: RowProps) {
  return (
    <div className="prijs-row">
      <div className={"prijs-grid" + (className ? " " + className : "")}>{children}</div>
      <SwipeDots selector=":scope > .prijs-grid" label="Pakket" />
    </div>
  );
}

/** Kaarten buiten /prijzen: in .prijs-page zodat ze dezelfde stijl krijgen. */
export function PlanGrid(props: RowProps) {
  return (
    <div className="prijs-page prijs-kaarten">
      <PlanRow {...props} />
    </div>
  );
}

/** De drie websitepakketten. */
export const websiteCards = () =>
  WEBSITE_PACKAGES.map((pkg) => (
    <PlanCard
      key={pkg.id}
      name={pkg.title}
      tagline={pkg.description}
      price={`€ ${fmt(pkg.price)}`}
      from
      note="eenmalig · excl. btw"
      delivery={pkg.delivery}
      features={pkg.features}
      featured={pkg.featured}
      chip={pkg.featured ? "Meest gekozen" : undefined}
      cta={{ label: `Kies ${pkg.title}`, href: calculatorHref({ pakket: pkg.id }) }}
    />
  ));

/** Maandpakketten (onderhoud, lokale SEO, software); het eenmalige opstartpakket staat apart. */
export const planCards = (plans: readonly Plan[], kind?: string) =>
  plans
    .filter((plan) => plan.tone !== "outline")
    .map((plan) => (
      <PlanCard
        key={plan.id}
        name={plan.name}
        kind={kind}
        tagline={plan.tagline}
        price={plan.price}
        unit={plan.unit}
        note={plan.note}
        features={plan.features}
        featured={plan.tone === "featured"}
        cta={plan.cta}
      />
    ));

const seoStart = SEO_PLANS.find((plan) => plan.id === "opstart")!;

/** Eenmalige opstart van lokale SEO, naast de maandpakketten. */
export function SeoStartCard() {
  return (
    <article className="prijs-card prijs-card-start">
      <p className="prijs-card-kind">Eenmalig, bij de start</p>
      <h3>{seoStart.name}</h3>
      <p className="prijs-card-tagline">{seoStart.tagline}</p>
      <p className="prijs-card-price">
        <b>{seoStart.price}</b>
      </p>
      <p className="prijs-card-note">{seoStart.note}</p>
      <ul className="prijs-check">
        {seoStart.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <Link href={seoStart.cta.href} className="sbtn sbtn-outline prijs-card-cta">
        {seoStart.cta.label} <BtnArrow />
      </Link>
    </article>
  );
}
