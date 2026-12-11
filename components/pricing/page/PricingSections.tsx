import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import {
  fmt,
  MAATWERK_START,
  ONDERHOUD,
  PACKAGES,
  SEO,
  SOFTWARE_DATA_GB,
  WEBSHOP_PRICE,
} from "@/lib/pricing";
import { COMPARISON_ROWS, type Cell } from "../comparison/Comparison.data";
import { OFFERS } from "../custom/CustomWork.data";
import { EXTRAS, INCLUDED } from "../extras/Extras.data";
import { faqItems } from "../faq/PricingFaq.data";
import { PAYMENT_TERMS, STEPS } from "../how-it-works/HowItWorks.data";
import {
  MAINTENANCE_PLANS,
  SEO_PLANS,
  SOFTWARE_PLANS,
  type Plan,
} from "../monthly/MonthlyPlans.data";
import { WEBSITE_PACKAGES } from "../websites/Websites.data";
import { calculatorHref } from "../wizard/calculatorHref";
import { PriceWizardLink } from "../wizard/PriceWizard";
import { MonthlyTabs } from "./MonthlyTabs";
import { PlanCard } from "./PlanCard";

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
    unit: "/ maand",
    text: "Veilig, snel en up-to-date, maandelijks opzegbaar",
  },
  {
    href: "#seo",
    title: "Lokale SEO",
    price: euro(lowest(SEO)),
    unit: "/ maand",
    text: "Gevonden worden in je eigen regio",
  },
  {
    href: "#maatwerk",
    title: "Software & AI",
    price: euro(MAATWERK_START.Automatisatie.from),
    unit: "eerste stap",
    text: "Start met een analyse aan een vaste prijs",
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
          Wat een website, onderhoud, lokale SEO of software op maat kost, op één pagina. Alle
          prijzen zijn exclusief btw. Je definitieve prijs krijg je na een gratis gesprek, en die
          verandert niet meer.
        </p>
        <div className="sbtn-row prijs-hero-actions">
          <PriceWizardLink className="sbtn sbtn-light sbtn-lg">
            Bereken je prijs <BtnArrow />
          </PriceWizardLink>
          <Link href="/contact" className="sbtn sbtn-outline-dark sbtn-lg">
            Plan een gratis gesprek
          </Link>
        </div>
        <ul className="prijs-overview" aria-label="Prijzen in één oogopslag">
          {OVERVIEW.map((item) => (
            <li key={item.href}>
              <a href={item.href}>
                <span className="prijs-overview-title">{item.title}</span>
                <span className="prijs-overview-price">
                  <small>vanaf</small> {item.price} <small>{item.unit}</small>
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
      <div className="prijs-grid">
        {WEBSITE_PACKAGES.map((pkg) => (
          <PlanCard
            key={pkg.id}
            name={pkg.title}
            tagline={pkg.description}
            price={euro(pkg.price)}
            from
            note="eenmalig · excl. btw"
            delivery={pkg.delivery}
            features={pkg.features}
            featured={pkg.featured}
            chip={pkg.featured ? "Meest gekozen" : undefined}
            cta={{ label: `Kies ${pkg.title}`, href: calculatorHref({ pakket: pkg.id }) }}
          />
        ))}
      </div>

      <div id="vergelijking" className="prijs-compare-wrap">
        <h3 className="prijs-subtitle">Alles naast elkaar</h3>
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
                  <th key={pkg.id} scope="col" className={pkg.featured ? "is-featured" : undefined}>
                    {/* Zacht afbreekstreepje: op de smalste gsm's breekt "Professioneel" netjes af. */}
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
        <p className="prijs-footnote">
          Vanaf-prijzen, exclusief 21 % btw. Een webshop komt erbij vanaf {euro(WEBSHOP_PRICE)}.
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────── Maandpakketten ───────────────────────── */

const planCards = (plans: readonly Plan[], kind?: string) =>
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

export function MonthlySection() {
  return (
    <section
      id="maandpakketten"
      aria-labelledby="maandpakketten-title"
      className="service-section hero-surface prijs-section prijs-dark prijs-sheet"
    >
      <HeroBackdrop />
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
                <div className="prijs-grid">{planCards(MAINTENANCE_PLANS)}</div>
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
                <div className="prijs-grid prijs-grid-seo">
                  {planCards(SEO_PLANS)}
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
                </div>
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
                <div className="prijs-grid">{planCards(SOFTWARE_PLANS)}</div>
              </>
            ),
          },
        ]}
      />
    </section>
  );
}

/* ───────────────────────── Maatwerk ───────────────────────── */

const MAATWERK_LINKS = [
  { href: "/diensten/web-apps", label: "Meer over web apps" },
  { href: "/diensten/ai-automatisaties", label: "Meer over AI & automatisaties" },
];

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
        Elk project is anders. Daarom start je met een korte analyse aan een vaste prijs. Daarna
        weet je precies wat je project kost, nog voor je verder beslist.
      </Heading>
      <div className="prijs-custom">
        {OFFERS.map((offer, i) => {
          const [startPrice, startTime] = offer.entry.price.split(" · ");
          return (
            <article key={offer.title} className="prijs-custom-card">
              <h3>{offer.title}</h3>
              <p className="prijs-custom-lead">{offer.description}</p>
              <ol className="prijs-steps">
                <li>
                  <span className="prijs-step-kicker">Stap 1 · vaste prijs · {startTime}</span>
                  <span className="prijs-step-title">{offer.entry.title}</span>
                  <b className="prijs-step-price">{startPrice}</b>
                  <span className="prijs-step-note">{offer.entry.note}</span>
                </li>
                <li className="is-build">
                  <span className="prijs-step-kicker">
                    Stap 2 · {offer.priceLabel.toLowerCase()}
                  </span>
                  <span className="prijs-step-title">
                    {i === 0 ? "Bouw van je software" : "Je automatisatie, gebouwd en getest"}
                  </span>
                  <b className="prijs-step-price">{offer.price.replace(/^vanaf/, "Vanaf")}</b>
                  <span className="prijs-step-note">
                    {offer.priceNote.replace(/^excl\. btw · /, "Excl. btw, ")}
                  </span>
                </li>
              </ol>
              <ul className="prijs-check">
                {offer.included.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="prijs-custom-actions">
                <Link href={offer.cta.href} className="sbtn sbtn-primary">
                  {offer.cta.label} <BtnArrow />
                </Link>
                <Link href={MAATWERK_LINKS[i].href} className="prijs-textlink">
                  {MAATWERK_LINKS[i].label} <BtnArrow />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      <p className="prijs-footnote">
        Hosting en onderhoud van je software betaal je per maand:{" "}
        <a href="#software-hosting" className="prijs-textlink">
          bekijk het software-onderhoud
        </a>
        .
      </p>
    </section>
  );
}

/* ───────────────────────── Extra's ───────────────────────── */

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
            Extra&apos;s, wanneer je ze <span>nodig</span> hebt.
          </>
        }
      >
        Voeg ze toe bij de start of later. Altijd aan deze prijzen, exclusief btw.
      </Heading>
      <div className="prijs-extras">
        <ul className="prijs-extras-list">
          {EXTRAS.map((extra) => (
            <li key={extra.title}>
              <span className="prijs-extras-name">{extra.title}</span>
              <span className="prijs-extras-price">
                {extra.price} <small>{extra.unit}</small>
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
          <PriceWizardLink className="sbtn sbtn-light sbtn-lg">
            Bereken je prijs <BtnArrow />
          </PriceWizardLink>
          <Link href="/contact" className="sbtn sbtn-outline-dark sbtn-lg">
            Plan een gesprek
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
