import type { CSSProperties } from "react";
import Link from "next/link";
import { caseHref, projects, type Project, type ProjectFeature } from "@/lib/projects";
import { Badge } from "@/components/ui/Badge";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { CaseSteps } from "./CaseSteps";
import { caseScenes } from "./scenes";
import { BtnArrow } from "@/components/ui/BtnArrow";

/** Een case in de kring van "Volgende case": de volledige case van een project of een gerichte case. */
type CaseEntry = { key: string; href: string; name: string; title: string };
const fullCases: CaseEntry[] = projects.map((p) => ({
  key: p.slug,
  href: caseHref(p.slug),
  name: p.name,
  title: p.title,
}));
const featureCases: CaseEntry[] = projects.flatMap((p) =>
  p.feature
    ? [
        {
          key: `${p.slug}/${p.feature.slug}`,
          href: caseHref(p.slug, p.feature),
          name: `${p.feature.name} van ${p.name}`,
          title: p.feature.title,
        },
      ]
    : [],
);

/** Kop met het slotwoord in de accentkleur, zoals op de rest van de site ("klanten.", "Bornem."). */
function AccentLast({ text }: { text: string }) {
  const at = text.trimEnd().lastIndexOf(" ");
  if (at < 0) return <span>{text}</span>;
  return (
    <>
      {text.slice(0, at + 1)}
      <span>{text.slice(at + 1)}</span>
    </>
  );
}

/**
 * Casepagina van een project. Met `feature`: de gerichte case over dat onderdeel, met dezelfde opbouw
 * als een compacte case maar eigen tekst, stappen en beelden; "Volgende case" loopt dan door de gerichte cases.
 */
export function CasePage({
  project: full,
  feature,
}: {
  project: Project;
  feature?: ProjectFeature;
}) {
  const project: Project = feature
    ? { ...full, ...feature, slug: full.slug, name: full.name, kind: "compact" }
    : full;
  const key = feature ? `${full.slug}/${feature.slug}` : full.slug;
  const scenes = caseScenes[key];
  const HeroScene = scenes.hero;
  // Volgende case in een kring: de laatste verwijst terug naar de eerste.
  const ring = feature ? featureCases : fullCases;
  const nextIndex = (ring.findIndex((entry) => entry.key === key) + 1) % ring.length;
  const next = ring[nextIndex];
  const NextScene = caseScenes[next.key].hero;
  const { link } = project;
  const title = feature ? `${feature.name} van ${full.name}` : full.name;
  // Compacte case: alleen wat in het opgeleverde ontwerp zichtbaar is, zonder vraag en resultaten.
  const compact = project.kind === "compact";
  return (
    <>
      <section className="portfolio-hero case-hero">
        <HeroBackdrop />
        <div className="portfolio-hero-copy page-content">
          {feature ? (
            <Badge section="Cases" parent={full.name} page={feature.name} />
          ) : (
            <Badge section="Cases" page={full.name} />
          )}
          <h1>
            {project.headline.lead}
            <br />
            <AccentLast text={`${project.headline.accent}${project.headline.rest}`} />
          </h1>
          <p>{project.intro}</p>
          <dl className="case-meta">
            {[
              ["Klant", project.name],
              ["Sector", project.sector],
              ["Regio", project.region],
              ["Diensten", project.tags.join(" · ")],
              [project.highlight.label, project.highlight.value],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className={label === "Status" ? "case-meta-status" : undefined}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          <div className="button-row">
            {link.external ? (
              <a
                className="button white"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label} <BtnArrow glyph="↗" />
                <span className="sr-only"> (nieuw tabblad)</span>
              </a>
            ) : (
              <Link className="button white" href={link.href}>
                {link.label} <BtnArrow />
              </Link>
            )}
            {feature ? (
              <Link href={caseHref(full.slug)} className="portfolio-text-link">
                Volledige case <BtnArrow />
              </Link>
            ) : full.feature ? (
              <Link href={caseHref(full.slug, full.feature)} className="portfolio-text-link">
                Bekijk de {full.feature.name} <BtnArrow />
              </Link>
            ) : (
              <Link href="/projecten" className="portfolio-text-link">
                Alle cases <BtnArrow />
              </Link>
            )}
          </div>
        </div>
        <div
          className="case-hero-art page-content"
          role="img"
          aria-label={`${title}: het opgeleverde ontwerp`}
        >
          <HeroScene />
        </div>
      </section>
      <section className="portfolio-light page-section case-question">
        <div>
          <span className="portfolio-eyebrow">{compact ? "HET PROJECT" : "DE VRAAG"}</span>
          <h2>
            <AccentLast text={project.question} />
          </h2>
        </div>
        <div>
          <span className="portfolio-eyebrow">
            {compact ? `OVER ${project.name.toUpperCase()}` : "DE SITUATIE"}
          </span>
          <p>{project.situation}</p>
          <span className="portfolio-eyebrow">{compact ? "WAT WE DEDEN" : "ONZE AANPAK"}</span>
          <p>{project.approach}</p>
        </div>
      </section>
      <section className="portfolio-light page-section case-build">
        <div className="portfolio-heading">
          <span className="section-eyebrow">
            {feature ? "ZO WERKT HET" : compact ? "IN BEELD" : "WAT WE BOUWDEN"}
          </span>
          {feature ? (
            <h2>
              {feature.stepsHeading.lead}
              <span>{feature.stepsHeading.accent}</span>
              {feature.stepsHeading.rest}
            </h2>
          ) : compact ? (
            <h2>
              Zo ziet het <span>eruit</span>.
            </h2>
          ) : (
            <h2>
              Drie onderdelen die het <span>verschil</span> maken.
            </h2>
          )}
        </div>
        <CaseSteps
          labels={project.steps.map((step) => {
            const name = step.label.split("·").pop()!.trim().toLowerCase();
            return name.charAt(0).toUpperCase() + name.slice(1);
          })}
        >
          {project.steps.map((step, index) => {
            const Scene = scenes.steps[index];
            return (
              <div className={`case-step ${index % 2 ? "case-step-reverse" : ""}`} key={step.label}>
                <div className="case-step-art" role="img" aria-label={`Voorbeeld: ${step.title}`}>
                  <Scene />
                </div>
                <div className="case-step-copy">
                  <span className="portfolio-eyebrow">{step.label}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <ul className="case-checks">
                    {step.points.map((point) => (
                      <li key={point}>
                        <img src="/figma/projects/vink-mist.svg" width="20" height="20" alt="" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </CaseSteps>
      </section>
      {project.metrics?.length ? (
        <section className="case-results page-section results-licht">
          <div className="portfolio-heading">
            <span className="section-eyebrow">HET RESULTAAT</span>
            <h2>
              Wat het <span>opleverde.</span>
            </h2>
          </div>
          <dl
            className="case-metrics"
            style={{ "--metric-count": project.metrics.length } as CSSProperties}
          >
            {project.metrics.map((metric) => (
              <div key={metric.label} className={metric.note ? "is-pending" : undefined}>
                <dt>{metric.value}</dt>
                <dd>
                  {metric.label}
                  {metric.note && <small>{metric.note}</small>}
                </dd>
              </div>
            ))}
          </dl>
          {project.conclusion && (
            <div className="case-result-note">
              <span className="case-result-label">In het kort</span>
              <p>{project.conclusion}</p>
            </div>
          )}
        </section>
      ) : null}
      <section className="portfolio-light page-section case-next" aria-label="Volgende case">
        <Link href={next.href} className="next-case">
          <div className="next-case-scene">
            <NextScene lazy />
          </div>
          <div className="next-case-copy">
            <span className="next-case-kicker">
              Volgende case
              <em>
                {String(nextIndex + 1).padStart(2, "0")} / {String(ring.length).padStart(2, "0")}
              </em>
            </span>
            <h2>{next.name}</h2>
            <p>{next.title}</p>
          </div>
          <span className="next-case-arrow" aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
