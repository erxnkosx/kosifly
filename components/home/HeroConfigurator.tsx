"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { PACKAGES, deliveryLabel, fmt } from "@/lib/pricing";

/**
 * Hero-CTA van de homepage: kies wat je wil laten maken en zie meteen de instapprijs (software en AI: offerte op maat). De knop opent de
 * prijsberekenaar op /prijzen met die keuze al ingevuld (?dienst=…#prijsberekenaar).
 */
const OPTIONS = [
  {
    id: "website",
    label: "Website",
    price: `Vanaf €\u00a0${fmt(PACKAGES[0].price)}`,
    note: `excl. btw · live in ${deliveryLabel(PACKAGES[0]).replace(" ", "\u00a0")}`,
  },
  {
    id: "software",
    label: "Software",
    price: "Offerte op maat",
    note: "vaste prijs na een gratis kennismaking",
  },
  {
    id: "ai",
    label: "AI",
    price: "Offerte op maat",
    note: "vaste prijs per automatisatie, vooraf",
  },
] as const;

export function HeroConfigurator() {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const option = OPTIONS[active];

  // Pijltjestoetsen wisselen tussen de keuzes, zoals bij een gewone radiogroep.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + OPTIONS.length) % OPTIONS.length;
    setActive(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="hg-conf">
      <p className="hg-conf-q" id="hg-conf-q">
        Wat wil je laten maken?
      </p>
      <div
        className="hg-conf-seg"
        role="radiogroup"
        aria-labelledby="hg-conf-q"
        onKeyDown={onKeyDown}
      >
        {OPTIONS.map((o, i) => (
          <button
            key={o.id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="hg-conf-result">
        <p aria-live="polite">
          <strong>{option.price}</strong>
          <span>{option.note}</span>
        </p>
        <a href={`/prijzen?dienst=${option.id}#prijsberekenaar`} className="sbtn sbtn-primary">
          Bereken je prijs <BtnArrow />
        </a>
      </div>
      <a href="/website-audit" className="hg-conf-alt">
        of vraag eerst een gratis website-audit →
      </a>
    </div>
  );
}
