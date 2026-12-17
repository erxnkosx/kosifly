import type { ReactNode } from "react";
import { SwipeDots } from "@/components/services/SwipeDots";
import { fmt, WEBSITES, type Package } from "@/lib/pricing";
import type { Plan } from "../monthly/MonthlyPlans.data";
import { FEATURED, RECOMMENDED } from "../websites/Websites.data";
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

/** Projectpakketten van één dienst (websites, webshops, AI, software), met hun inhoud uit de prijslijst. */
export const packageCards = (packages: readonly Package[]) =>
  packages.map((pkg) => (
    <PlanCard
      key={pkg.id}
      name={pkg.name}
      tagline={pkg.audience}
      price={`€ ${fmt(pkg.price)}`}
      from={pkg.from}
      note="eenmalig · excl. btw"
      features={pkg.features}
      featured={FEATURED.has(pkg.id)}
      chip={pkg.id === RECOMMENDED ? "Onze aanrader" : undefined}
      cta={{ label: `Kies ${pkg.name}`, href: calculatorHref({ pakket: pkg.id }) }}
    />
  ));

/** De drie websitepakketten. */
export const websiteCards = () => packageCards(WEBSITES);

/** Maandpakketten (website-, AI- en software-onderhoud). */
export const planCards = (plans: readonly Plan[], kind?: string) =>
  plans.map((plan) => (
    <PlanCard
      key={plan.id}
      name={plan.name}
      kind={kind}
      tagline={plan.tagline}
      price={plan.price}
      from={plan.from}
      unit={plan.unit}
      note={plan.note}
      features={plan.features}
      featured={plan.tone === "featured"}
      cta={plan.cta}
    />
  ));
