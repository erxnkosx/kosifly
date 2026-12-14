"use client";

import { useState } from "react";

/** Deelknoppen onder de titel van een artikel: LinkedIn, Facebook, mail en de link kopiëren. */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Kopiëren niet toegelaten: de knop doet dan niets. */
    }
  };
  return (
    <div className="blog-share">
      <span>Delen</span>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Delen op LinkedIn"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.5 9.5v8M6.5 6.5v.01M10.5 17.5v-4.5a2.5 2.5 0 0 1 5 0v4.5M10.5 9.5v8" />
        </svg>
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Delen op Facebook"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 7.5h2V4.5h-2.5A3.5 3.5 0 0 0 10 8v2.5H8v3h2v6h3v-6h2.5l.5-3h-3V8.5a1 1 0 0 1 1-1Z" />
        </svg>
      </a>
      <a
        href={`mailto:?subject=${encodeURIComponent(title)}&body=${u}`}
        aria-label="Delen via e-mail"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="2" />
          <path d="m4.5 7 7.5 6 7.5-6" />
        </svg>
      </a>
      <button type="button" onClick={copy} aria-label="Link kopiëren">
        {copied ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
          </svg>
        )}
      </button>
      <span className="blog-share-note" aria-live="polite">
        {copied ? "Link gekopieerd" : ""}
      </span>
    </div>
  );
}
