import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { BlogCover } from "@/components/blog/BlogCover";
import { ShareLinks } from "@/components/blog/ShareLinks";
import { ServiceFaq } from "@/components/services/Interactions";
import { POSTS, coverFoto, datumLabel, leestijd, post, type Post } from "@/lib/blog";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = post((await params).slug);
  if (!p) return {};
  return {
    title: `${p.seoTitle} | W3BVISION`,
    description: p.description,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.seoTitle,
      description: p.description,
      publishedTime: p.date,
      ...(p.foto && {
        images: [
          {
            url: `/images/blog/${p.slug}-1600w.webp`,
            width: 1600,
            height: Math.round((1600 * p.foto.height) / p.foto.width),
          },
        ],
      }),
    },
  };
}

function schema(p: Post) {
  const url = `${SITE.url}/blog/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: p.title,
        description: p.description,
        url,
        mainEntityOfPage: url,
        inLanguage: "nl-BE",
        datePublished: p.date,
        dateModified: p.date,
        articleSection: p.category,
        ...(p.foto && { image: `${SITE.url}/images/blog/${p.slug}-1600w.webp` }),
        keywords: p.tags.join(", "),
        author: { "@id": ORGANIZATION_ID },
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "FAQPage",
        mainEntity: p.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE.url}/blog` },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
}

/** Eerst artikels uit hetzelfde onderwerp, daarna de nieuwste andere; drie in totaal. */
function related(p: Post) {
  const others = POSTS.filter((o) => o.slug !== p.slug);
  return [
    ...others.filter((o) => o.category === p.category),
    ...others.filter((o) => o.category !== p.category),
  ].slice(0, 3);
}

/**
 * Een blogartikel (lib/blog.tsx): de omslag als donkere band, daarover een witte kaart met titel, datum,
 * leestijd en delen, de tekst, veelgestelde vragen, een blok naar de audit of een kennismaking en de tags.
 * Daaronder drie gerelateerde artikels.
 */
export default async function BlogPostPage({ params }: Props) {
  const p = post((await params).slug);
  if (!p) notFound();
  const url = `${SITE.url}/blog/${p.slug}`;
  const cta =
    p.cta === "audit"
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
      <Navbar active="Blog" />
      <main id="main-content" className="blog-post-page">
        <div className="blog-post-band">
          <BlogCover cover={p.cover} foto={coverFoto(p)} sizes="100vw" priority />
        </div>
        <div className="blog-post-wrap">
          <article className="blog-post">
            <div className="blog-post-top">
              <Link href="/blog" className="blog-back">
                <span aria-hidden="true">←</span> Alle artikels
              </Link>
              <span className="blog-pill">{p.category}</span>
            </div>
            <h1>{p.title}</h1>
            <div className="blog-post-meta">
              <p className="blog-meta">
                <time dateTime={p.date}>{datumLabel(p.date)}</time>
                <span aria-hidden="true">·</span>
                {leestijd(p)} min lezen
              </p>
              <ShareLinks url={url} title={p.title} />
            </div>
            <div className="blog-post-body">
              <p className="blog-lead">{p.excerpt}</p>
              {p.sections.map((s) => (
                <section id={s.id} key={s.id}>
                  <h2>{s.title}</h2>
                  {s.content}
                </section>
              ))}
              <section className="blog-faq" aria-labelledby="blog-faq-title">
                <h2 id="blog-faq-title">Veelgestelde vragen</h2>
                <ServiceFaq items={p.faq} initialOpen={null} />
              </section>
            </div>
            <aside className="blog-cta">
              <p className="blog-cta-title">{cta.title}</p>
              <p>{cta.text}</p>
              <div className="blog-cta-actions">
                <Link href={cta.href} className="button primary">
                  {cta.label} <BtnArrow />
                </Link>
                <Link href={`/diensten/${p.service.slug}`} className="blog-cta-link">
                  Meer over {p.service.label} <BtnArrow />
                </Link>
              </div>
            </aside>
            <div className="blog-tags">
              <span>Tags</span>
              <ul>
                {p.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </article>
        </div>
        <section className="portfolio-light page-section blog-related">
          <div className="portfolio-heading">
            <span className="section-eyebrow">VERDER LEZEN</span>
            <h2>
              Gerelateerde <span>artikels.</span>
            </h2>
          </div>
          <ul className="blog-grid">
            {related(p).map((o) => (
              <li key={o.slug}>
                <Link href={`/blog/${o.slug}`} className="blog-card">
                  <BlogCover cover={o.cover} foto={coverFoto(o)} />
                  <div className="blog-card-body">
                    <span className="blog-pill">{o.category}</span>
                    <h3>{o.title}</h3>
                    <p>{o.excerpt}</p>
                    <p className="blog-meta">
                      <time dateTime={o.date}>{datumLabel(o.date)}</time>
                      <span aria-hidden="true">·</span>
                      {leestijd(o)} min lezen
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(p)).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
