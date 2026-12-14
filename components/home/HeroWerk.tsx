"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { caseHref, projects } from "@/lib/projects";
import { srcSet } from "@/lib/responsive";

/**
 * Homepage-hero: links het label WEB. SOFTWARE. AI. en de titel, rechts de tekst en de knoppen, en daaronder
 * per woord van het label één echt project als tegel (Web: de site van Taxi Bornem, Software: de 3D-visualiser
 * van Vteck, AI: de Decor Studio van Bloem & Belofte). De gsm van elk project steekt onderaan uit de tegel en
 * ligt schuin achterover; de drie tegels lopen op als een trap (van idee tot voorsprong).
 * Om de beurt komt één gsm rechtop staan en loopt de lijn onder het bijhorende woord in het label vol. Over een
 * tegel bewegen of erop focussen zet die gsm rechtop en houdt de wissel stil; met de muis kantelt de tegel mee.
 * Elke tegel linkt naar de case. Titels komen uit lib/projects.ts.
 * De kinderen (de klantenstrook) staan onder het donkere vlak, op de lichte achtergrond.
 */

const WORDS = ["Web.", "Software.", "AI."];
const STEP_MS = 3800;

const ICONS = {
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  software: (
    <>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  ai: (
    <>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
      <path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />
    </>
  ),
};

function find(slug: string) {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`Onbekende case: ${slug}`);
  return project;
}

const taxi = find("taxi-bornem");
const vteck = find("vteck");
const bloem = find("bloem-en-belofte");

const WORK: {
  icon: keyof typeof ICONS;
  service: string;
  client: string;
  title: string;
  href: string;
  phone: string;
  alt: string;
}[] = [
  {
    icon: "web",
    service: "Web",
    client: taxi.name,
    title: taxi.title,
    href: caseHref(taxi.slug),
    phone: "/images/projects/taxi-mobiel.webp",
    alt: "De website van Taxi Bornem op een gsm",
  },
  {
    icon: "software",
    service: "Software",
    client: `${vteck.name} · ${vteck.feature?.name ?? ""}`,
    title: vteck.feature?.title ?? vteck.title,
    href: caseHref(vteck.slug, vteck.feature),
    phone: "/images/projects/vteck-visualiser-mobiel.webp",
    alt: "De 3D-visualiser van Vteck op een gsm",
  },
  {
    icon: "ai",
    service: "AI",
    client: `${bloem.name} · ${bloem.feature?.name ?? ""}`,
    title: bloem.feature?.title ?? bloem.title,
    href: caseHref(bloem.slug, bloem.feature),
    phone: "/images/projects/bloem-belofte-studio-mobiel.webp",
    alt: "De Decor Studio van Bloem & Belofte op een gsm",
  },
];

/** De tegel kantelt mee met de muis: --mx en --my lopen van -0.5 tot 0.5. */
function tilt(e: PointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
}
function untilt(e: PointerEvent<HTMLAnchorElement>) {
  e.currentTarget.style.removeProperty("--mx");
  e.currentTarget.style.removeProperty("--my");
}

export function HeroWerk({ children }: { children?: ReactNode }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const width = window.matchMedia("(max-width: 1099px)");
    const update = () => {
      setStill(motion.matches);
      setNarrow(width.matches);
    };
    update();
    motion.addEventListener("change", update);
    width.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      width.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (still || narrow || held || !inView) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % WORK.length), STEP_MS);
    return () => clearTimeout(id);
  }, [active, still, narrow, held, inView]);

  // Minder beweging of een smal scherm (daar schuiven de tegels): geen wissel.
  const spot = still || narrow ? -1 : active;

  return (
    <section className="hg hw" aria-labelledby="hw-title">
      <div className="hg-stage hw-stage">
        <HeroBackdrop />
        <div className="hw-head">
          <h1 id="hw-title">
            <span className="hg-kick">
              {WORDS.map((word, i) => (
                <Fragment key={word}>
                  {i > 0 && " "}
                  <span className={"hg-word" + (spot === -1 ? " done" : i === spot ? " run" : "")}>
                    {word}
                    <i aria-hidden="true" />
                  </span>
                </Fragment>
              ))}
            </span>{" "}
            <span className="hg-title">
              Van idee tot <em>voorsprong.</em>
            </span>
          </h1>
          <div className="hw-side">
            <p>
              Websites die gevonden worden, software op maat en AI die je klanten antwoordt. Eén team,
              van je eerste idee tot je volgende klant.
            </p>
            <div className="hw-actions">
              <Link href="/website-audit" className="button white">
                Vraag je gratis website-audit <BtnArrow />
              </Link>
              <Link href="/contact" className="portfolio-text-link">
                Plan een kennismaking <BtnArrow />
              </Link>
            </div>
          </div>
        </div>

        <ul
          ref={listRef}
          className="hw-work"
          aria-label="Recent werk"
          onMouseLeave={() => setHeld(false)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
          }}
        >
          {WORK.map((w, i) => (
            <li
              key={w.service}
              className={i === spot ? "on" : undefined}
              onMouseEnter={() => {
                setActive(i);
                setHeld(true);
              }}
              onFocus={() => {
                setActive(i);
                setHeld(true);
              }}
            >
              <Link
                href={w.href}
                prefetch={false}
                className={`hw-tile t${i}`}
                onPointerMove={tilt}
                onPointerLeave={untilt}
              >
                <span className="hw-tile-k">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {ICONS[w.icon]}
                  </svg>
                  {w.service}
                </span>
                <span className="hw-tile-n">{w.client}</span>
                <span className="hw-tile-t">{w.title}</span>
                <span className="hw-tile-go" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>
                <span className="hw-phone">
                  <img
                    src={w.phone}
                    srcSet={srcSet(w.phone)}
                    sizes="(max-width: 760px) 190px, 240px"
                    width={712}
                    height={1452}
                    alt={w.alt}
                    loading="eager"
                    decoding="async"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {children}
    </section>
  );
}
