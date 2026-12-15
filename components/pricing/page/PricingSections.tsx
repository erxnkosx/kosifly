import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { fmt, ONDERHOUD, PACKAGES, SEO, SOFTWARE_DATA_GB, WEBSHOP_PRICE } from "@/lib/pricing";
import { COMPARISON_ROWS, type Cell } from "../comparison/Comparison.data";
import { MAATWERK_GROUPS } from "../custom/Services.data";
import { EXTRAS, INCLUDED } from "../extras/Extras.data";
import { ExtraIcon } from "../extras/ExtraIcon";
import { faqItems } from "../faq/PricingFaq.data";
import { PAYMENT_TERMS, STEPS } from "../how-it-works/HowItWorks.data";
import { MAINTENANCE_PLANS, SEO_PLANS, SOFTWARE_PLANS } from "../monthly/MonthlyPlans.data";
import { WEBSITE_PACKAGES } from "../websites/Websites.data";
import { PriceWizardLink } from "../wizard/PriceWizard";
import { MonthlyTabs } from "./MonthlyTabs";
import { CompareDetails } from "./CompareDetails";
import { PlanRow, planCards, SeoStartCard, websiteCards } from "./PlanCards";

const euro = (n: number) => `€ ${fmt(n)}`;
const lowest = (plans: readonly { price: number }[]) =>
  Math.min(...plans.map((p) => p.price).filter((price) => price > 0));

/** Kop van een sectie: label, titel met accentwoord en een korte intro (zelfde opbouw als de homepage). */
function Heading({
  eyebrow,
  title,
  children,
  id,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  id: string;
}) {
  return (
    <div className="section-heading prijs-heading">
      <span className="section-eyebrow">{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

const OVERVIEW = [
  {
    href: "#websites",
    title: "Website",
    price: euro(PACKAGES[0].price),
    unit: "eenmalig",
    text: `Drie pakketten, klaar in ${PACKAGES[0].weeks} tot ${PACKAGES[2].weeksMax} weken`,
  },
  {
    href: "#onderhoud",
    title: "Onderhoud & hosting",
    price: euro(lowest(ONDERHOUD)),
    unit: "/\u00a0maand",
    text: "Veilig, snel en up-to-date, maandelijks opzegbaar",
  },
  {
    href: "#seo",
    title: "Lokale SEO",
    price: euro(lowest(SEO)),
    unit: "/\u00a0maand",
    text: "Gevonden worden in je eigen regio",
  },
  {
    href: "#maatwerk",
    title: "Software & AI",
    // Geen bedrag: maatwerk krijgt een offerte op maat.
    price: null,
    unit: "",
    text: "Een vaste prijs na een gratis kennismaking",
  },
];

export function PrijsHero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="portfolio-hero overview-hero prijs-hero"
    >
      <HeroBackdrop />
      <div className="portfolio-hero-copy page-content prijs-hero-inner">
        <Badge section="Prijzen" page="Tarieven" />
        <h1 id="hero-title">
          Een vaste prijs, vooraf en zonder <span>verrassingen</span>.
        </h1>
        <p>
          Wat een website, onderhoud of lokale SEO kost, op één pagina. Voor software en AI op maat
          krijg je een offerte op maat. Alle prijzen zijn exclusief btw. Je definitieve prijs krijg
          je na een gratis gesprek, en die verandert niet meer.
        </p>
        <div className="sbtn-row prijs-hero-actions">
          <PriceWizardLink className="sbtn sbtn-light sbtn-lg">
            Bereken je prijs <BtnArrow />
          </PriceWizardLink>
          <Link href="/contact" className="sbtn sbtn-outline-dark sbtn-lg">
            Plan een kennismaking <BtnArrow />
          </Link>
        </div>
        <ul className="prijs-overview" aria-label="Prijzen in één oogopslag">
          {OVERVIEW.map((item) => (
            <li key={item.href}>
              <a href={item.href}>
                <span className="prijs-overview-title">{item.title}</span>
                <span className="prijs-overview-price">
                  {item.price ? (
                    <>
                      <small>vanaf</small> {item.price} <small>{item.unit}</small>
                    </>
                  ) : (
                    "Op offerte"
                  )}
                </span>
                <span className="prijs-overview-text">{item.text}</span>
                <span className="prijs-overview-arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Websites ───────────────────────── */

function CompareCell({ cell }: { cell: Cell }) {
  if (cell === true)
    return (
      <span className="prijs-yes">
        <span className="sr-only">inbegrepen</span>
      </span>
    );
  if (cell === null)
    return (
      <span className="prijs-no" aria-label="niet inbegrepen">
        –
      </span>
    );
  if (typeof cell === "object")
    return (
      <>
        <span className="prijs-yes" aria-hidden="true" /> {cell.check}
      </>
    );
  return <>{cell}</>;
}

export function WebsitePlans() {
  return (
    <section
      id="websites"
      aria-labelledby="websites-title"
      className="service-section light-section prijs-section prijs-sheet"
    >
      <Heading
        id="websites-title"
        eyebrow="WEBSITES"
        title={
          <>
            Een website die <span>aanvragen</span> oplevert.
          </>
        }
      >
        Drie pakketten met een vaste vanaf-prijs. Design op maat, snel, mobiel eerst en vindbaar in
        Google, in elk pakket.
      </Heading>
      <PlanRow>{websiteCards()}</PlanRow>

      <div id="vergelijking" className="prijs-compare-wrap">
        <CompareDetails title="Alles naast elkaar">
          <div
            className="prijs-compare-scroll"
            role="region"
            aria-label="Pakketten vergelijken"
            tabIndex={0}
          >
            <table className="prijs-compare">
              <caption className="sr-only">Vergelijking van de websitepakketten</caption>
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">Kenmerk</span>
                  </th>
                  {WEBSITE_PACKAGES.map((pkg) => (
                    <th
                      key={pkg.id}
                      scope="col"
                      className={pkg.featured ? "is-featured" : undefined}
                    >
                      {/* Zacht afbreekstreepje: op de smalste gsm’s breekt "Professioneel" netjes af. */}
                      {pkg.title.replace("Professioneel", "Profes\u00adsioneel")}
                      <small>{euro(pkg.price)}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.cells.map((cell, i) => (
                      <td
                        key={i}
                        className={WEBSITE_PACKAGES[i].featured ? "is-featured" : undefined}
                      >
                        <CompareCell cell={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CompareDetails>
        <p className="prijs-footnote">
          Vanaf-prijzen, exclusief 21 % btw. Een webshop komt erbij vanaf {euro(WEBSHOP_PRICE)}.
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────── Maandpakketten ───────────────────────── */

export function MonthlySection() {
  return (
    <section
      id="maandpakketten"
      aria-labelledby="maandpakketten-title"
      className="service-section prijs-section prijs-sheet prijs-licht"
    >
      <Heading
        id="maandpakketten-title"
        eyebrow="MAANDPAKKETTEN"
        title={
          <>
            Elke maand <span>zorgeloos</span>.
          </>
        }
      >
        Een vast bedrag per maand voor onderhoud, lokale SEO of je software. Geen uurtjes achteraf,
        geen kleine lettertjes.
      </Heading>
      <MonthlyTabs
        tabs={[
          {
            id: "onderhoud",
            label: "Website-onderhoud",
            short: "Website",
            content: (
              <>
                <p className="prijs-tab-intro">
                  Voor elke website, ook als we ze niet zelf gebouwd hebben. Maandelijks opzegbaar.
                </p>
                <PlanRow>{planCards(MAINTENANCE_PLANS)}</PlanRow>
              </>
            ),
          },
          {
            id: "seo",
            label: "Lokale SEO",
            short: "Lokale SEO",
            content: (
              <>
                <p className="prijs-tab-intro">
                  Hoger in Google en Maps in je eigen gemeente en regio. Minimale looptijd van zes
                  maanden, want resultaten vragen tijd.
                </p>
                <PlanRow className="prijs-grid-seo">
                  {planCards(SEO_PLANS)}
                  <SeoStartCard />
                </PlanRow>
              </>
            ),
          },
          {
            id: "software-hosting",
            label: "Software-onderhoud",
            short: "Software",
            content: (
              <>
                <p className="prijs-tab-intro">
                  Voor web apps en platformen die we voor je bouwen, met een database, logins en
                  koppelingen. Per app, met hosting in de EU tot {SOFTWARE_DATA_GB} GB data.
                </p>
                <PlanRow>{planCards(SOFTWARE_PLANS)}</PlanRow>
              </>
            ),
          },
        ]}
      />
    </section>
  );
}

/* ───────────────────────── Maatwerk ───────────────────────── */

/**
 * Software en AI als menukaart: per dienst wat het is (Services.data.ts) en hoe je start, zonder bedrag. De prijs
 * komt in een offerte op maat na een gratis kennismaking (blok onder de kaarten).
 */
export function CustomSection() {
  return (
    <section
      id="maatwerk"
      aria-labelledby="maatwerk-title"
      className="service-section light-section prijs-section prijs-sheet"
    >
      <Heading
        id="maatwerk-title"
        eyebrow="MAATWERK"
        title={
          <>
            Software en AI <span>op maat</span>.
          </>
        }
      >
        Dit bouwen we voor je. Elk project is anders, daarom krijg je een offerte op maat met een
        vaste prijs.
      </Heading>
      <div className="prijs-menu">
        {MAATWERK_GROUPS.map((group) => (
          <article key={group.id} className="prijs-menu-card" aria-labelledby={`menu-${group.id}`}>
            <div className="prijs-menu-head">
              <span className="prijs-menu-kind">{group.kind}</span>
              <h3 id={`menu-${group.id}`}>{group.title}</h3>
              <p>{group.lead}</p>
            </div>
            <ul className="prijs-menu-list">
              {group.services.map((service) => (
                <li key={service.title}>
                  <ExtraIcon name={service.icon} />
                  <span className="prijs-menu-body">
                    <strong>{service.title}</strong>
                    <span>{service.description}</span>
                  </span>
                </li>
              ))}
            </ul>
            {"monthly" in group && (
              <p className="prijs-menu-monthly">
                <a href={group.monthly.href} className="prijs-textlink">
                  {group.monthly.text}
                </a>
              </p>
            )}
            <div className="prijs-menu-start">
              <span>
                <small>{group.start.kicker}</small>
                <strong>{group.start.title}</strong>
                <em>{group.start.note}</em>
              </span>
            </div>
            <Link href={group.more.href} className="prijs-textlink prijs-menu-more">
              {group.more.label} <BtnArrow />
            </Link>
          </article>
        ))}
      </div>
      <div className="prijs-cta prijs-menu-cta">
        <div>
          <h3>Een offerte op maat, met een vaste prijs.</h3>
          <p>
            Na een gratis kennismaking van 30 minuten krijg je binnen twee werkdagen een voorstel
            met een vaste prijs, exclusief btw.
          </p>
        </div>
        <div className="sbtn-row">
          <Link href="/contact" className="sbtn sbtn-primary sbtn-lg">
            Plan een kennismaking <BtnArrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Extra’s ───────────────────────── */

export function ExtrasSection() {
  return (
    <section
      id="extras"
      aria-labelledby="extras-title"
      className="service-section light-section prijs-section prijs-section-flat"
    >
      <Heading
        id="extras-title"
        eyebrow="EXTRA'S"
        title={
          <>
            Extra’s, wanneer je ze <span>nodig</span> hebt.
          </>
        }
      >
        Voeg ze toe bij de start of later. Altijd aan deze prijzen, exclusief btw.
      </Heading>
      <div className="prijs-extras">
        <ul className="prijs-extras-list">
          {EXTRAS.map((extra) => (
            <li key={extra.title}>
              <ExtraIcon name={extra.icon} />
              <span className="prijs-extras-body">
                <span className="prijs-extras-name">{extra.title}</span>
                <span className="prijs-extras-price">
                  {extra.price} <small>{extra.unit}</small>
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="prijs-included">
          <h3>Altijd inbegrepen</h3>
          <ul className="prijs-check">
            {INCLUDED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Werkwijze en betaling ───────────────────────── */

export function ProcessSection() {
  return (
    <section
      id="zo-werkt-het"
      aria-labelledby="werkwijze-title"
      className="service-section light-section prijs-section prijs-section-flat"
    >
      <Heading
        id="werkwijze-title"
        eyebrow="ZO WERKT HET"
        title={
          <>
            Van vraag tot <span>vaste prijs</span>.
          </>
        }
      >
        In drie stappen weet je precies wat je krijgt en wat het kost. Pas dan beslis je.
      </Heading>
      <ol className="prijs-process">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="prijs-process-n" aria-hidden="true">
              {i + 1}
            </span>
            <span className="prijs-process-when">{step.duration.toLowerCase()}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <ul className="prijs-terms">
        {PAYMENT_TERMS.map((term) => (
          <li key={term}>{term}</li>
        ))}
      </ul>
      <div className="prijs-cta">
        <div>
          <h3>Twijfel je tussen twee pakketten?</h3>
          <p>Beantwoord een paar korte vragen en zie meteen je prijsindicatie.</p>
        </div>
        <div className="sbtn-row">
          <PriceWizardLink className="sbtn sbtn-primary sbtn-lg">
            Bereken je prijs <BtnArrow />
          </PriceWizardLink>
          <Link href="/contact" className="sbtn sbtn-outline-dark sbtn-lg">
            Plan een kennismaking <BtnArrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */

export function PrijsFaq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="service-section light-section prijs-section prijs-section-flat"
    >
      <Heading
        id="faq-title"
        eyebrow="VEELGESTELDE VRAGEN"
        title={
          <>
            Alles wat je wil weten voor <span>we starten</span>.
          </>
        }
      />
      <div className="prijs-faq">
        {faqItems.map((item, i) => (
          <details key={item.question} open={i === 0}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
