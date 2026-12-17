import Link from "next/link";
import type { ReactNode } from "react";
import {
  AI_PLANS,
  MAINTENANCE_PLANS,
  SOFTWARE_PLANS,
  type Plan,
} from "@/components/pricing/monthly/MonthlyPlans.data";
import { WebsitePriceCards } from "@/components/home/HomePricing";
import { PlanGrid, packageCards, planCards } from "@/components/pricing/page/PlanCards";
import { BtnArrow } from "@/components/ui/BtnArrow";
import {
  AUTOMATIONS,
  CHATBOTS,
  euro,
  extra,
  extraPriceLabel,
  fmt,
  AI_ONDERHOUD,
  ONDERHOUD,
  SOFTWARE,
  SOFTWARE_DATA_GB,
  SOFTWARE_ONDERHOUD,
  SUBSCRIPTION_MONTHS,
  WEBSITES,
  type Package,
} from "@/lib/pricing";
import { services, serviceCtaHref, type ServiceSlug } from "@/lib/services";

/*
 * "Wat kost het?" per dienst (enkel mobiel). Alle bedragen komen uit dezelfde data als /prijzen, zodat de
 * prijzen overal gelijk zijn. Hier staan geen eigen bedragen.
 */

type Step = {
  kicker: string;
  title: string;
  price: string;
  meta: string[];
  includes?: readonly string[];
  featured?: boolean;
};
type Action = { label: string; href: string };
/** Pakketten met een eigen kop, zodat website-, AI- en software-onderhoud apart staan. */
type PlanGroup = {
  kicker: string;
  title: string;
  note: string;
  plans: readonly Plan[];
  more?: Action;
};
/** Projectpakketten van een dienst met een eigen kop (bv. automatisaties en chatbots). */
type PackageGroup = { kicker: string; title: string; packages: readonly Package[] };
type Compare = {
  title: string;
  intro: string;
  rows: [label: string, website: string, software: string][];
};
type Model = {
  heading: ReactNode;
  intro: string;
  /** De websitepakketten als kaarten, zoals op de homepage. */
  cards?: boolean;
  packageGroups?: PackageGroup[];
  steps?: Step[];
  groups?: PlanGroup[];
  compare?: Compare;
  footnote: string;
  primary: Action;
  secondary: Action;
};
/** Primaire knop van de dienst (zelfde label en doel als in de hero en de actiebalk). */
const primaryAction = (slug: ServiceSlug): Action => {
  const service = services.find((s) => s.slug === slug)!;
  return { label: service.cta, href: serviceCtaHref(service) };
};
/** Laagste maandprijs van een reeks onderhoudspakketten ("geen" telt niet mee). */
const lowest = (plans: readonly { price: number }[]) =>
  `€ ${fmt(Math.min(...plans.map((p) => p.price).filter((price) => price > 0)))}`;
const subscription = `Abonnementen worden vooraf gefactureerd, met een eerste looptijd van ${SUBSCRIPTION_MONTHS} maanden.`;

const WEBSITE_GROUP: PlanGroup = {
  kicker: "Voor websites",
  title: "Website hosting & onderhoud",
  note: "Hosting, SSL, back-ups en monitoring voor je site. Per website, per maand.",
  plans: MAINTENANCE_PLANS,
  more: { label: "Alle details", href: "/prijzen#onderhoud" },
};
const AI_GROUP: PlanGroup = {
  kicker: "Voor AI-systemen",
  title: "AI-beheer & onderhoud",
  note: "Monitoring en onderhoud van je automatisaties, chatbots en AI-agents. Per maand.",
  plans: AI_PLANS,
  more: { label: "Alle details", href: "/prijzen#ai-onderhoud" },
};
const SOFTWARE_GROUP: PlanGroup = {
  kicker: "Voor software op maat",
  title: "Software-onderhoud",
  note: `Voor web apps en platformen met een database, logins en koppelingen. Per app, met hosting in de EU tot ${SOFTWARE_DATA_GB} GB data.`,
  plans: SOFTWARE_PLANS,
  more: { label: "Alle details", href: "/prijzen#software-hosting" },
};

function model(slug: ServiceSlug): Model {
  switch (slug) {
    case "webdesign":
      return {
        heading: (
          <>
            Drie pakketten, <span>één vaste prijs</span>.
          </>
        ),
        intro:
          "Vaste prijzen, exclusief btw. Elk hoger pakket bevat ook alles van het pakket eronder.",
        cards: true,
        footnote: "Extra pagina’s, copywriting, SEO of een webshop vind je op de prijzenpagina.",
        primary: primaryAction("webdesign"),
        secondary: { label: "Bekijk alle pakketten", href: "/prijzen#websites" },
      };
    case "lokale-seo": {
      const [essential, business, premium] = WEBSITES;
      const setup = extra("seo-setup");
      const plus = extra("seo-plus");
      return {
        heading: (
          <>
            SEO zit <span>in je website</span>.
          </>
        ),
        intro:
          "Elke website krijgt SEO mee. Wil je meer, dan neem je een SEO setup of uitgebreide SEO erbij.",
        steps: [
          {
            kicker: "In elke website",
            title: "SEO-optimalisatie",
            price: "Inbegrepen",
            meta: [`Vanaf ${essential.name}, ${euro(essential.price)}`],
            includes: [
              `Basis SEO-optimalisatie bij ${essential.name}`,
              `SEO-optimalisatie bij ${business.name}`,
              `Geavanceerde SEO-structuur bij ${premium.name}`,
            ],
          },
          {
            kicker: "Eenmalig · extra dienst",
            title: setup.name,
            price: extraPriceLabel(setup),
            meta: ["Bij elke website of webshop"],
          },
          {
            kicker: "Eenmalig · extra dienst",
            title: plus.name,
            price: extraPriceLabel(plus),
            meta: ["De omvang bepaalt de prijs"],
            featured: true,
          },
        ],
        footnote: "Alle prijzen excl. btw.",
        primary: primaryAction("lokale-seo"),
        secondary: { label: "Alle prijzen", href: "/prijzen#extra-diensten" },
      };
    }
    case "web-apps":
      return {
        heading: (
          <>
            Software <span>op maat</span>.
          </>
        ),
        intro:
          "Voor complexe softwareprojecten werken we met offertes op maat. Dit zijn de vanaf-prijzen, exclusief btw.",
        packageGroups: [{ kicker: "Eenmalig · vanaf", title: "Wat we bouwen", packages: SOFTWARE }],
        groups: [
          {
            ...SOFTWARE_GROUP,
            kicker: "Na de oplevering · per maand",
            title: "Onderhoud & hosting voor je software",
            more: {
              label: "Verschil met website-onderhoud",
              href: "/diensten/onderhoud-hosting#prijs",
            },
          },
        ],
        footnote:
          "Na een gratis kennismaking krijg je een voorstel met de projectscope en de prijs. Onderhoud betaal je per maand. Alle prijzen excl. btw.",
        primary: primaryAction("web-apps"),
        secondary: { label: "Alle prijzen", href: "/prijzen#maatwerk" },
      };
    case "ai-automatisaties":
      return {
        heading: (
          <>
            AI met <span>een vaste prijs</span>.
          </>
        ),
        intro:
          "Automatisaties en AI-chatbots als pakket, eenmalig en exclusief btw. AI-gebruikskosten zijn niet inbegrepen.",
        packageGroups: [
          { kicker: "Eenmalig", title: "AI-automatisatie", packages: AUTOMATIONS },
          { kicker: "Eenmalig", title: "AI-chatbots & agents", packages: CHATBOTS },
        ],
        groups: [{ ...AI_GROUP, kicker: "Na de oplevering · per maand" }],
        footnote:
          "AI-gebruikskosten betaal je rechtstreeks aan de AI-provider. Alle prijzen excl. btw.",
        primary: primaryAction("ai-automatisaties"),
        secondary: { label: "Alle prijzen", href: "/prijzen#ai-automatisatie" },
      };
    case "onderhoud-hosting":
      return {
        heading: (
          <>
            Eén vast bedrag <span>per maand</span>.
          </>
        ),
        intro:
          "Een website onderhouden is iets anders dan AI-systemen of software op maat. Daarom zijn er drie soorten pakketten, elk met een vaste prijs per maand.",
        groups: [WEBSITE_GROUP, AI_GROUP, SOFTWARE_GROUP],
        compare: {
          title: "Welk onderhoud heb je nodig?",
          intro:
            "Software heeft een database, gebruikers en koppelingen die elke dag moeten werken. Daar is meer opvolging voor nodig dan voor een website.",
          rows: [
            ["Voor", "Je website", "Je web app of platform"],
            ["Hosting", "Hostingbeheer met SSL", `In de EU, tot ${SOFTWARE_DATA_GB} GB data`],
            ["Back-ups", "Inbegrepen", "Dagelijks, extern bewaard"],
            ["Opvolging", "Uptime en updates", "Beveiliging, bugfixes en koppelingen"],
            [
              "Prijs",
              `Vanaf ${lowest(ONDERHOUD)} per maand`,
              `Vanaf ${lowest(SOFTWARE_ONDERHOUD)} per app per maand`,
            ],
          ],
        },
        footnote: `Alle prijzen excl. btw. ${subscription} AI-beheer vanaf ${lowest(AI_ONDERHOUD)} per maand.`,
        primary: primaryAction("onderhoud-hosting"),
        secondary: { label: "Alle prijzen", href: "/prijzen#maandpakketten" },
      };
  }
}

/** Inhoud van het prijsblok (pakketten of prijsladder, opties, voetnoot en knoppen). */
function PricingBody({ m }: { m: Model }) {
  return (
    <>
      {m.cards && <WebsitePriceCards />}
      {m.packageGroups?.map((g) => (
        <div key={g.title} className="price-group">
          <div className="price-group-head">
            <span className="price-group-kicker">{g.kicker}</span> <h3>{g.title}</h3>
          </div>
          <PlanGrid>{packageCards(g.packages)}</PlanGrid>
        </div>
      ))}
      {m.steps && (
        <ol className="price-ladder">
          {m.steps.map((s) => (
            <li key={s.title} className={"price-step" + (s.featured ? " is-featured" : "")}>
              <span className="price-step-kicker">{s.kicker}</span> <h3>{s.title}</h3>{" "}
              <p className="price-step-amount">{s.price}</p>
              <ul className="price-step-meta">
                {s.meta.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              {s.includes && s.includes.length > 0 && (
                <ul className="price-step-includes">
                  {s.includes.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
      {m.groups?.map((g) => (
        <div key={g.title} className="price-group">
          <div className="price-group-head">
            <span className="price-group-kicker">{g.kicker}</span> <h3>{g.title}</h3>{" "}
            <p>{g.note}</p>
          </div>
          <PlanGrid>{planCards(g.plans)}</PlanGrid>
          {g.more && (
            <Link href={g.more.href} className="price-group-more">
              {g.more.label} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      ))}
      {m.compare && (
        <div className="price-compare">
          <h3>{m.compare.title}</h3> <p>{m.compare.intro}</p>
          <table>
            <thead>
              <tr>
                <td />
                <th scope="col">Website-onderhoud</th>
                <th scope="col">Software-onderhoud</th>
              </tr>
            </thead>
            <tbody>
              {m.compare.rows.map(([label, website, software]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{website}</td>
                  <td>{software}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="price-footnote">{m.footnote}</p>{" "}
      <div className="price-actions">
        <Link href={m.primary.href} className="button primary">
          {m.primary.label} <BtnArrow />
        </Link>{" "}
        <Link href={m.secondary.href} className="btn-outline">
          {m.secondary.label} <BtnArrow />
        </Link>
      </div>
    </>
  );
}

/** "Wat kost het?" als volledige sectie op een dienstpagina (enkel mobiel). */
export function ServicePricing({ slug }: { slug: ServiceSlug }) {
  const m = model(slug);
  return (
    <section className="service-section light-section service-pricing" id="prijs">
      <div className="section-heading">
        <span className="section-eyebrow">WAT KOST HET?</span> <h2>{m.heading}</h2> <p>{m.intro}</p>
      </div>
      <PricingBody m={m} />
    </section>
  );
}
