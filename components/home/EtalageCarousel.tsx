"use client";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { EtalageLabel, type EtalageKind } from "./etalage/Shell";

/**
 * Swipebare etalage: native scroll-snap (vegen op gsm/trackpad), pijlen, tabs met een naam, toetsenbord
 * en slepen met de muis. `tabs`: naam en soort per slide, in dezelfde volgorde.
 * De labels ("De etalage" en klantcase/voorbeeld) staan buiten de track: ze blijven staan terwijl je veegt,
 * enkel de tekst van het soort wisselt mee met de actieve slide.
 */
export function EtalageCarousel({
  slides,
  tabs,
}: {
  slides: ReactNode[];
  tabs: { label: string; kind: EtalageKind }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [i, setI] = useState(0);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const select = (n: number) => {
    setI(n);
    go(n);
  };

  // Op de gsm is de tabrij scrollbaar: hou de actieve tab in beeld (enkel horizontaal, de pagina blijft staan).
  useEffect(() => {
    const list = tabList.current;
    const tab = tabRefs.current[i];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [i]);
  const go = (n: number) => {
    const el = ref.current;
    if (el)
      el.scrollTo({
        left: Math.max(0, Math.min(slides.length - 1, n)) * el.clientWidth,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const active = el.children[i] as HTMLElement | undefined;
      if (active) el.style.height = `${active.offsetHeight}px`;
    });
    const active = el.children[i];
    if (active) observer.observe(active);
    return () => observer.disconnect();
  }, [i]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    drag.current = { x: e.clientX, left: ref.current.scrollLeft };
    ref.current.style.scrollSnapType = "none";
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current && ref.current)
      ref.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const up = () => {
    const el = ref.current;
    if (!drag.current || !el) return;
    drag.current = null;
    el.style.scrollSnapType = "";
    go(Math.round(el.scrollLeft / el.clientWidth));
  };

  const arrow = (label: string, d: -1 | 1, path: string) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => go(i + d)}
      disabled={(d < 0 && i === 0) || (d > 0 && i === slides.length - 1)}
      className={`etalage-arrow etalage-arrow-${d < 0 ? "prev" : "next"} absolute flex size-[56px] items-center justify-center rounded-full border border-white/16 bg-white/6 text-white backdrop-blur-[12px] transition-opacity disabled:opacity-25`}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d={path}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );

  return (
    <div className="etalage-carousel relative w-full">
      <div className="etalage-podium">
        <div className="etalage-vast">
          {/* Enkel op de gsm; vanaf tablet staat dit label in de sectiekop. */}
          <span className="section-eyebrow">DE ETALAGE</span>
          <EtalageLabel kind={tabs[i].kind} />
        </div>
        <div
          ref={ref}
          tabIndex={0}
          role="region"
          aria-roledescription="carrousel"
          aria-label="Etalages"
          onScroll={(e) => {
            const el = e.currentTarget;
            if (el.clientWidth)
              setI(
                Math.max(
                  0,
                  Math.min(slides.length - 1, Math.round(el.scrollLeft / el.clientWidth)),
                ),
              );
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              go(i + (e.key === "ArrowRight" ? 1 : -1));
            }
          }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          className="etalage-track flex h-full w-full cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [-ms-overflow-style:none] [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              className="etalage-item"
              role="tabpanel"
              id={`etalage-panel-${index}`}
              aria-labelledby={`etalage-tab-${index}`}
              aria-hidden={index !== i}
              inert={index !== i}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      {/*
        Pijlen en tabs. De wrapper is display: contents: op de gsm staan de tabs bovenaan en de pijlen onderaan,
        vanaf tablet staan de tabs boven de etalage en vallen de pijlen weg (zie home-refine.css).
      */}
      <div className="etalage-nav">
        {arrow("Vorige", -1, "M12 4 6 10l6 6")}
        {/* Tabs met een naam in plaats van puntjes; pijltjestoetsen, Home en End wisselen van tab. */}
        <div ref={tabList} className="etalage-tabs" role="tablist" aria-label="Kies een etalage">
          {tabs.map(({ label }, n) => (
            <button
              key={label}
              ref={(el) => {
                tabRefs.current[n] = el;
              }}
              type="button"
              role="tab"
              id={`etalage-tab-${n}`}
              aria-selected={n === i}
              aria-controls={`etalage-panel-${n}`}
              tabIndex={n === i ? 0 : -1}
              onClick={() => select(n)}
              onKeyDown={(e) => {
                const last = tabs.length - 1;
                const next =
                  e.key === "ArrowRight"
                    ? (n + 1) % tabs.length
                    : e.key === "ArrowLeft"
                      ? (n - 1 + tabs.length) % tabs.length
                      : e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? last
                          : null;
                if (next === null) return;
                e.preventDefault();
                select(next);
                tabRefs.current[next]?.focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {arrow("Volgende", 1, "M8 4l6 6-6 6")}
      </div>
      <p className="sr-only" aria-live="polite">
        Etalage {tabs[i].label}, {i + 1} van {slides.length}
      </p>
    </div>
  );
}
