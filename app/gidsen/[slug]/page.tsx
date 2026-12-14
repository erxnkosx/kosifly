import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidElement, type ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/Badge";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { GIDSEN, gids, type Gids } from "@/lib/gidsen";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return GIDSEN.map((g) => ({ slug: g.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = gids((await params).slug);
  if (!g) return {};
  return {
    title: `${g.seoTitle} | W3BVISION`,
    description: g.description,
    alternates: { canonical: `/gidsen/${g.slug}` },
    openGraph: { type: "article", title: g.seoTitle, description: g.description },
  };
}

/** Alle tekst in een stuk JSX, om de woorden te tellen voor de leestijd. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}
function leestijd(g: Gids) {
  const text = [g.intro, ...g.sections.map((s) => s.title + " " + textOf(s.content))].join(" ");
  return Math.max(2, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}
const datum = (iso: string) =>
  new Date(iso).toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" });

function schema(g: Gids) {
  const url = `${SITE.url}/gidsen/${g.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: g.title,
        description: g.description,
        url,
        mainEntityOfPage: url,
        inLanguage: "nl-BE",
        datePublished: g.updated,
        dateModified: g.updated,
        author: { "@id": ORGANIZATION_ID },
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
          { "@type": "ListItem", position: 2, name: "Gidsen", item: `${SITE.url}/gidsen` },
          { "@type": "ListItem", position: 3, name: g.title, item: url },
        ],
      },
    ],
  };
}

/**
 * Een kennisgids (lib/gidsen.tsx): titel, inhoudstafel en tekst in de opmaak van de juridische pagina’s,
 * daarna een blok naar de audit of een kennismaking en de andere gidsen.
 */
export default async function GidsPage({ params }: Props) {
  const g = gids((await params).slug);
  if (!g) notFound();
  const andere = GIDSEN.filter((o) => o.slug !== g.slug);
  const cta =
    g.cta === "audit"
      ? {
          title: "Weten waar jouw site staat?",
          text: "In een gratis website-audit bekijken we je site en je Google-profiel. Je krijgt de belangrijkste verbeterpunten op een rij, zonder verplichtingen.",
          label: "Vraag je gratis website-audit",
          href: "/website-audit",
        }
      : {
          title: "Benieuwd wat het voor jouw zaak oplevert?",
          text: "In een kennismaking van 30 minuten kijken we samen naar hoe je vandaag werkt en wat de eerste stap kost. Vrijblijvend.",
          label: "Plan een kennismaking",
          href: "/contact",
        };

  return (
    <>
      <Navbar active="" />
      <main id="main-content">
        <section className="portfolio-hero legal-hero gids-hero">
          <HeroBackdrop />
          <div className="portfolio-hero-copy page-content">
            <Badge section="Gidsen" page={g.label} />
            <h1>{g.title}</h1>
            <p>{g.intro}</p>
            <p className="gids-meta">
              {leestijd(g)} min lezen · Bijgewerkt op{" "}
              <time dateTime={g.updated}>{datum(g.updated)}</time>
            </p>
          </div>
        </section>
        <section className="portfolio-light page-section legal-content gids-content">
          <aside className="legal-toc">
            <h2>In deze gids</h2>
            <nav aria-label={`Inhoud ${g.title}`}>
              {g.sections.map((s) => (
                <a href={`#${s.id}`} key={s.id}>
                  {s.title}
                </a>
              ))}
            </nav>
            <Link href={cta.href}>{cta.label} →</Link>
          </aside>
          <article className="legal-article">
            {/* Alleen mobiel: inklapbare inhoudstafel in plaats van de zijkolom. */}
            <details className="legal-jump">
              <summary>
                <span>In deze gids</span>
                <small>{g.sections.length} onderdelen</small>
              </summary>
              <nav aria-label={`Inhoud ${g.title} (mobiel)`}>
                {g.sections.map((s) => (
                  <a href={`#${s.id}`} key={s.id}>
                    {s.title}
                  </a>
                ))}
              </nav>
            </details>
            {g.sections.map((s) => (
              <section id={s.id} key={s.id}>
                <h2>{s.title}</h2>
                {s.content}
              </section>
            ))}
            <aside className="gids-cta">
              <p className="gids-cta-title">{cta.title}</p>
              <p>{cta.text}</p>
              <div className="gids-cta-actions">
                <Link href={cta.href} className="button primary">
                  {cta.label} <BtnArrow />
                </Link>
                <Link href={`/diensten/${g.service.slug}`} className="gids-cta-link">
                  Meer over {g.service.label} <BtnArrow />
                </Link>
              </div>
            </aside>
          </article>
        </section>
        <section className="portfolio-light page-section regio-group gidsen-more">
          <div className="portfolio-heading">
            <span className="section-eyebrow">MEER GIDSEN</span>
            <h2>
              Lees ook <span>deze gidsen.</span>
            </h2>
          </div>
          <ul className="regio-cards">
            {andere.map((o) => (
              <li key={o.slug}>
                <Link href={`/gidsen/${o.slug}`}>
                  <span className="regio-card-meta">{o.label}</span>
                  <strong>{o.title}</strong>
                  <span className="regio-card-text">{o.teaser}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(g)).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
