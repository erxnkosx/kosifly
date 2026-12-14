import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/Badge";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { POSTS, coverFoto, datumLabel, leestijd } from "@/lib/blog";
import { ORGANIZATION_ID, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog: tips over websites, Google en AI voor KMO’s | W3BVISION",
  description:
    "Praktische artikels voor KMO’s: wat een website kost, bovenaan in Google Maps komen, software op maat, onderhoud en een eerste stap met AI.",
  alternates: { canonical: "/blog" },
};

function schema() {
  const url = `${SITE.url}/blog`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${url}#blog`,
        name: "W3BVISION Blog",
        url,
        inLanguage: "nl-BE",
        publisher: { "@id": ORGANIZATION_ID },
        blogPost: POSTS.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          url: `${url}/${p.slug}`,
          datePublished: p.date,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: url },
        ],
      },
    ],
  };
}

/** Blogoverzicht: de artikels uit lib/blog.tsx, het nieuwste uitgelicht (components/blog/BlogIndex.tsx). */
export default function BlogPage() {
  const cards = POSTS.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    date: p.date,
    dateLabel: datumLabel(p.date),
    minutes: leestijd(p),
    cover: p.cover,
    foto: coverFoto(p),
  }));
  return (
    <>
      <Navbar active="Blog" />
      <main id="main-content">
        <section className="portfolio-hero overview-hero blog-hero">
          <HeroBackdrop />
          <div className="portfolio-hero-copy page-content">
            <Badge section="Blog" page="W3BVISION" />
            <h1>
              Kennisbank
              <br />
              &amp; <span>blog.</span>
            </h1>
            <p>
              Tips en eerlijke antwoorden over websites, Google, software en AI.
              <br className="desktop-break" /> Voor KMO’s, zonder vakjargon.
            </p>
          </div>
        </section>
        <section className="portfolio-light page-section blog-list">
          <BlogIndex posts={cards} />
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema()).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
