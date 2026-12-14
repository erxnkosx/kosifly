"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BlogCover } from "./BlogCover";
import { CATEGORIEEN, type Categorie, type Cover, type CoverFoto } from "@/lib/blog";

export type PostCard = {
  slug: string;
  title: string;
  excerpt: string;
  category: Categorie;
  date: string;
  dateLabel: string;
  minutes: number;
  cover: Cover;
  foto?: CoverFoto;
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function Meta({ post }: { post: PostCard }) {
  return (
    <p className="blog-meta">
      <time dateTime={post.date}>{post.dateLabel}</time>
      <span aria-hidden="true">·</span>
      {post.minutes} min lezen
    </p>
  );
}

/**
 * Overzicht op /blog: zoekveld, filters per onderwerp, het nieuwste artikel uitgelicht en daaronder de rest
 * in een raster. Zoeken kijkt in titel, samenvatting en onderwerp.
 */
export function BlogIndex({ posts }: { posts: PostCard[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Categorie | "Alle">("Alle");
  const used = CATEGORIEEN.filter((c) => posts.some((p) => p.category === c));

  const shown = useMemo(() => {
    const q = norm(query.trim());
    return posts.filter(
      (p) =>
        (filter === "Alle" || p.category === filter) &&
        (!q || norm(`${p.title} ${p.excerpt} ${p.category}`).includes(q)),
    );
  }, [posts, query, filter]);
  const plain = filter === "Alle" && !query.trim();
  // Zonder filter: het nieuwste artikel groot, de twee volgende ernaast en de rest in het raster.
  const featured = plain ? shown[0] : undefined;
  const side = plain ? shown.slice(1, 3) : [];
  const rest = plain ? shown.slice(3) : shown;

  return (
    <>
      <div className="blog-tools">
        <label className="blog-search">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="9" cy="9" r="6" />
            <path d="m14 14 4 4" />
          </svg>
          <span className="sr-only">Zoek artikels</span>
          <input
            type="search"
            placeholder="Zoek artikels…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="blog-filters" role="group" aria-label="Filter op onderwerp">
          {(["Alle", ...used] as const).map((c) => (
            <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "artikel" : "artikels"}
      </p>

      {featured && (
        <div className="blog-top">
          <article className="blog-featured">
            <Link href={`/blog/${featured.slug}`} className="blog-featured-link">
              <BlogCover
                cover={featured.cover}
                foto={featured.foto}
                sizes="(max-width: 1023px) 100vw, 66vw"
                priority
              />
              <div className="blog-featured-body">
                <span className="blog-pill">{featured.category}</span>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <div className="blog-featured-foot">
                  <Meta post={featured} />
                  <span className="blog-read">
                    Lees het artikel <span aria-hidden="true">→</span>
                  </span>
                </div>
              </div>
            </Link>
          </article>
          {side.length > 0 && (
            <ul className="blog-side">
              {side.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="blog-card blog-card-small">
                    <BlogCover cover={p.cover} foto={p.foto} />
                    <div className="blog-card-body">
                      <span className="blog-pill">{p.category}</span>
                      <h3>{p.title}</h3>
                      <Meta post={p} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {rest.length > 0 && (
        <ul className="blog-grid">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="blog-card">
                <BlogCover cover={p.cover} foto={p.foto} />
                <div className="blog-card-body">
                  <span className="blog-pill">{p.category}</span>
                  <h3>{p.title}</h3>
                  <p>{p.excerpt}</p>
                  <Meta post={p} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {shown.length === 0 && (
        <div className="blog-empty">
          <p>Geen artikels gevonden{query.trim() ? ` voor ‘${query.trim()}’` : ""}.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("Alle");
            }}
          >
            Toon alle artikels
          </button>
        </div>
      )}
    </>
  );
}
