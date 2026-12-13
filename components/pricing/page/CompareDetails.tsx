"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * De vergelijkingstabel van de websitepakketten als uitklapblok. Op de gsm staat ze dicht (de tabel is
 * daar een volle schermlengte); vanaf 900px gaat ze bij het laden open, zoals vroeger.
 */
export function CompareDetails({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ref.current && window.matchMedia("(min-width: 900px)").matches) ref.current.open = true;
  }, []);
  return (
    <details ref={ref} className="prijs-compare-details">
      <summary>
        <h3 className="prijs-subtitle">{title}</h3>
        <span className="prijs-compare-toggle" aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
