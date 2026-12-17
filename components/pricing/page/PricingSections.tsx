import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import {
  AUTOMATION_EXAMPLES,
  AUTOMATIONS,
  CHATBOTS,
  euro,
  lowestPrice,
  ONDERHOUD,
  SOFTWARE,
  SOFTWARE_DATA_GB,
  SUBSCRIPTION_MONTHS,
  WEBSHOPS,
  WEBSITES,
  type Package,
} from "@/lib/pricing";
import { AI_USAGE } from "../ai-usage/AiUsage.data";
import { COMPARISON_ROWS, type Cell } from "../comparison/Comparison.data";
import { EXTRA_ITEMS } from "../extras/Extras.data";
import { ExtraIcon } from "../extras/ExtraIcon";
import { faqItems } from "../faq/PricingFaq.data";
import { PAYMENT_TERMS, PROJECT_TERMS, STEPS } from "../how-it-works/HowItWorks.data";
import { AI_PLANS, MAINTENANCE_PLANS, SOFTWARE_PLANS } from "../monthly/MonthlyPlans.data";
import { PriceWizardLink } from "../wizard/PriceWizard";
import { MonthlyTabs } from "./MonthlyTabs";
import { CompareDetails } from "./CompareDetails";
import { PlanRow, packageCards, planCards, websiteCards } from "./PlanCards";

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

type OverviewItem = {
  href: string;
  title: string;
  /** Bedrag met "vanaf" ervoor. */
  price: string;
  unit?: string;
  text: string;
};

const OVERVIEW: OverviewItem[] = [
  {
    href: "#websites",
    title: "Websites",
    price: euro(lowestPrice("website")),
    unit: "eenmalig",
    text: "Drie pakketten, van one-page tot 12 pagina’s",
  },
  {
    href: "#webshops",
    title: "Webshops",
    price: euro(lowestPrice("webshop")),
    unit: "eenmalig",
    text: "Van een eerste webshop tot volledig maatwerk",
  },
  {
    href: "#ai-automatisatie",
    title: "AI-automatisatie",
    price: euro(lowestPrice("automatisatie")),
    unit: "eenmalig",
    text: "Workflows die je handwerk overnemen",
  },
  {
    href: "#ai-chatbots",
    title: "AI-chatbots & agents",
    price: euro(lowestPrice("chatbot")),
    unit: "eenmalig",
    text: "Van een chatbot op je site tot een AI-agent",
  },
  {
    href: "#maatwerk",
    title: "Software op maat",
    price: euro(lowestPrice("software")),
    unit: "eenmalig",
    text: "Dashboards, portalen en webapplicaties",
  },
  {
    href: "#maandpakketten",
    title: "Onderhoud",
    price: euro(lowest(ONDERHOUD)),
    unit: "/\u00a0maand",
    text: "Hosting, updates en ondersteuning",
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
          Websites, webshops, AI en software op maat: wat het kost, op één pagina. Pakketten hebben
          een vaste prijs, maatwerk een vanaf-prijs. Alle prijzen zijn exclusief btw.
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
        Drie pakketten met een vaste prijs, eenmalig en exclusief btw. Elk hoger pakket bevat ook
        alles van het pakket eronder.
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
                  {WEBSITES.map((pkg) => (
                    <th
                      key={pkg.id}
                      scope="col"
                      className={pkg.id === "business" ? "is-featured" : undefined}
                    >
                      {pkg.name}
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
                        className={WEBSITES[i].id === "business" ? "is-featured" : undefined}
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
          Vaste prijzen, exclusief 21 % btw. Extra pagina’s, copywriting of SEO neem je erbij als{" "}
          <a href="#extra-diensten">extra dienst</a>.
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────── Webshops, AI en software ───────────────────────── */

/** Pakketten van één dienst, met dezelfde kaarten als de websites. */
function PackageSection({
  id,
  eyebrow,
  title,
  intro,
  packages,
  tone,
  children,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  packages: readonly Package[];
  /** "sheet": witte kaart op de pagina; "flat": op de achtergrond. */
  tone: "sheet" | "licht" | "flat";
  children?: ReactNode;
}) {
  const toneClass =
    tone === "flat"
      ? "light-section prijs-section-flat"
      : tone === "licht"
        ? "prijs-sheet prijs-licht"
        : "light-section prijs-sheet";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`service-section prijs-section ${toneClass}`}
    >
      <Heading id={`${id}-title`} eyebrow={eyebrow} title={title}>
        {intro}
      </Heading>
      <PlanRow className={packages.length > 3 ? "prijs-grid-many" : undefined}>
        {packageCards(packages)}
      </PlanRow>
      {children}
    </section>
  );
}

export function WebshopPlans() {
  return (
    <PackageSection
      id="webshops"
      eyebrow="WEBSHOPS"
      tone="flat"
      title={
        <>
          Online verkopen, <span>op maat</span>.
        </>
      }
      intro="Drie pakketten voor je webshop, eenmalig en exclusief btw."
      packages={WEBSHOPS}
    />
  );
}

export function AutomationPlans() {
  return (
    <PackageSection
      id="ai-automatisatie"
      eyebrow="AI-AUTOMATISATIE"
      tone="licht"
      title={
        <>
          Minder handwerk, <span>meer tijd</span>.
        </>
      }
      intro="Workflows die taken vanzelf afhandelen, eenmalig en exclusief btw. AI-gebruikskosten zijn niet inbegrepen."
      packages={AUTOMATIONS}
    >
      <div className="prijs-included">
        <h3>Voorbeelden</h3>
        <ul className="prijs-check">
          {AUTOMATION_EXAMPLES.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </PackageSection>
  );
}

export function ChatbotPlans() {
  return (
    <PackageSection
      id="ai-chatbots"
      eyebrow="AI-CHATBOTS & AGENTS"
      tone="flat"
      title={
        <>
          Een AI-assistent <span>voor je klanten</span>.
        </>
      }
      intro="Van een chatbot op je website tot een AI-agent die acties uitvoert. Eenmalig en exclusief btw; AI-gebruikskosten zijn niet inbegrepen."
      packages={CHATBOTS}
    />
  );
}

/** Software op maat: vanaf-prijzen. Het anker blijft #maatwerk voor bestaande links. */
export function SoftwarePlans() {
  return (
    <PackageSection
      id="maatwerk"
      eyebrow="SOFTWARE OP MAAT"
      tone="sheet"
      title={
        <>
          Software <span>op maat</span>.
        </>
      }
      intro="Voor complexe softwareprojecten werken we met offertes op maat. Dit zijn de vanaf-prijzen, exclusief btw."
      packages={SOFTWARE}
    >
      <div className="prijs-cta prijs-menu-cta">
        <div>
          <h3>Een offerte op maat.</h3>
          <p>
            Na een gratis kennismaking van 30 minuten krijg je binnen twee werkdagen een voorstel
            met de projectscope en de prijs, exclusief btw.
          </p>
        </div>
        <div className="sbtn-row">
          <Link href="/contact" className="sbtn sbtn-primary sbtn-lg">
            Plan een kennismaking <BtnArrow />
          </Link>
        </div>
      </div>
    </PackageSection>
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
        eyebrow="ONDERHOUD"
        title={
          <>
            Elke maand <span>zorgeloos</span>.
          </>
        }
      >
        Een vast bedrag per maand voor je website, je AI-systemen of je software. Vooraf
        gefactureerd, met een eerste looptijd van {SUBSCRIPTION_MONTHS} maanden.
      </Heading>
      <MonthlyTabs
        tabs={[
          {
            id: "onderhoud",
            label: "Website hosting & onderhoud",
            short: "Website",
            content: (
              <>
                <p className="prijs-tab-intro">
                  Voor elke website, ook als we ze niet zelf gebouwd hebben.
                </p>
                <PlanRow>{planCards(MAINTENANCE_PLANS)}</PlanRow>
              </>
            ),
          },
          {
            id: "ai-onderhoud",
            label: "AI-beheer & onderhoud",
            short: "AI",
            content: (
              <>
                <p className="prijs-tab-intro">
                  Voor automatisaties, chatbots en AI-agents. AI-gebruikskosten zijn niet
                  inbegrepen.
                </p>
                <PlanRow>{planCards(AI_PLANS)}</PlanRow>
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

/* ───────────────────────── Extra diensten ───────────────────────── */

const EXTRA_GROUPS = [
  { title: "Website & SEO", items: EXTRA_ITEMS.slice(0, 5) },
  { title: "Techniek & planning", items: EXTRA_ITEMS.slice(5) },
];

export function ExtrasSection() {
  return (
    <section
      id="extra-diensten"
      aria-labelledby="extra-diensten-title"
      className="service-section light-section prijs-section prijs-section-flat"
    >
      <Heading
        id="extra-diensten-title"
        eyebrow="EXTRA DIENSTEN"
        title={
          <>
            Wat je <span>erbij</span> kan nemen.
          </>
        }
      >
        Bij elk pakket, bij de start of later. Eenmalig en exclusief btw, tenzij anders vermeld.
      </Heading>
      <div className="prijs-blocks prijs-extra-list">
        {EXTRA_GROUPS.map((group) => (
          <div key={group.title} className="prijs-block-group">
            <h3>{group.title}</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item.id}>
                  <ExtraIcon name={item.icon} />
                  <span className="prijs-block-body">
                    <span className="prijs-block-head">
                      <span className="prijs-block-name">{item.title}</span>
                      <span className="prijs-block-price">{item.price}</span>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── AI-gebruikskosten ───────────────────────── */

export function AiUsageSection() {
  return (
    <section
      id="ai-gebruik"
      aria-labelledby="ai-gebruik-title"
      className="service-section light-section prijs-section prijs-section-flat"
    >
      <Heading
        id="ai-gebruik-title"
        eyebrow="AI-GEBRUIKSKOSTEN"
        title={
          <>
            Je AI-gebruik betaal je <span>rechtstreeks</span>.
          </>
        }
      >
        {AI_USAGE.intro}
      </Heading>
      <div className="prijs-ai-usage">
        <p>{AI_USAGE.model}</p>
        <ol>
          {AI_USAGE.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p>{AI_USAGE.usage}</p>
        <p>{AI_USAGE.managed}</p>
        <p className="prijs-ai-usage-note">{AI_USAGE.external}</p>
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
      <div className="prijs-included prijs-conditions">
        <h3>Projectvoorwaarden</h3>
        <ul className="prijs-check">
          {PROJECT_TERMS.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </div>
      <div className="prijs-cta">
        <div>
          <h3>Weet je niet welk pakket past?</h3>
          <p>Kies je dienst, je pakket en wat je erbij wil, en zie meteen wat het kost.</p>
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
