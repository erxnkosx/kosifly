"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type MonthlyTab = { id: string; label: string; short: string; content: ReactNode };

/**
 * Tabs voor de maandpakketten (website-onderhoud, lokale SEO, software-onderhoud). Elke tab heeft het id van zijn
 * anker, zodat bestaande links zoals /prijzen#seo of /prijzen#software-hosting meteen de juiste tab tonen.
 */
export function MonthlyTabs({ tabs }: { tabs: MonthlyTab[] }) {
  const [active, setActive] = useState(tabs[0].id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (!tabs.some((tab) => tab.id === id)) return;
      setActive(id);
      // Het paneel was verborgen, dus de browser kon er niet naartoe scrollen.
      requestAnimationFrame(() => root.current?.scrollIntoView({ block: "start" }));
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tabs]);

  return (
    <div ref={root} className="prijs-tabs-root">
      <div className="prijs-tabs" role="tablist" aria-label="Soort maandpakket">
        {tabs.map((tab, n) => (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[n] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={tab.id === active}
            aria-controls={tab.id}
            tabIndex={tab.id === active ? 0 : -1}
            onClick={() => setActive(tab.id)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (n + step + tabs.length) % tabs.length;
              setActive(tabs[next].id);
              refs.current[next]?.focus();
            }}
          >
            <span className="prijs-tab-long">{tab.label}</span>
            <span className="prijs-tab-short" aria-hidden="true">
              {tab.short}
            </span>
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={tab.id}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== active}
          className="prijs-tab-panel"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
