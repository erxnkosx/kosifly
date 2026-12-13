import type { ReactNode } from "react";

/*
 * "De reis van een bezoeker" (webdesign, Figma 133:2 en gsm 134:2): vijf ontwerpkeuzes langs één lijn,
 * elk met een klein beeld, die eindigen in een nieuwe aanvraag. Vervangt de gsm-rondleiding (SiteTour).
 * De voorbeelden (dakwerker, Sarah) zijn illustraties en dragen daarom aria-hidden.
 */

const STEPS: { tag: string; title: string; text: string; art: ReactNode; className: string }[] = [
  {
    tag: "Belofte",
    title: "Een belofte in vijf seconden",
    text: "Bezoekers beslissen in een paar seconden of ze blijven. Daarom zie je meteen wat het bedrijf doet, voor wie en waar.",
    className: "is-promise",
    art: (
      <>
        <small>Dakwerken · regio Antwerpen</small>
        <strong>Een lekvrij dak, zonder zorgen.</strong>
        <span>Van inspectie tot laatste dakpan, met één vaste prijs vooraf.</span>
      </>
    ),
  },
  {
    tag: "Actie",
    title: "Eén duidelijke volgende stap",
    text: "Geen tien knoppen die om aandacht vragen, maar één actie die opvalt en overal terugkomt.",
    className: "is-action",
    art: (
      <>
        <i className="vj-skel" style={{ width: "72%" }} />
        <i className="vj-skel" style={{ width: "50%" }} />
        <b className="vj-btn vj-btn-lg">Vraag je gratis offerte →</b>
      </>
    ),
  },
  {
    tag: "Bewijs",
    title: "Bewijs waar de twijfel zit",
    text: "Reviews staan vlak bij de knop, op het moment dat een bezoeker twijfelt om contact op te nemen.",
    className: "is-proof",
    art: (
      <>
        <b className="vj-btn">Vraag je gratis offerte →</b>
        <span className="vj-reviews">
          <span>
            <em>★★★★★</em> <strong>4,9</strong>
          </span>
          <small>op Google · 86 reviews</small>
        </span>
      </>
    ),
  },
  {
    tag: "Duimzone",
    title: "Gemaakt voor je duim",
    text: "Bellen of een bericht sturen zit altijd binnen bereik van je duim, waar je ook scrolt.",
    className: "is-thumb",
    art: (
      <>
        <img className="vj-thumbzone" src="/figma/reis/duimzone.svg" alt="" width={153.4} height={153.4} />
        <i className="vj-skel" style={{ width: "70%" }} />
        <i className="vj-skel" style={{ width: "85%" }} />
        <i className="vj-skel" style={{ width: "55%" }} />
        <span className="vj-thumbbar">
          <b>Bellen</b>
          <b>WhatsApp</b>
        </span>
      </>
    ),
  },
  {
    tag: "Aanvraag",
    title: "Elke aanvraag komt binnen",
    text: "Een kort formulier dat meteen bij jou binnenkomt. Je klant krijgt automatisch een bevestiging.",
    className: "is-lead",
    art: (
      <>
        <span className="vj-field">
          <small>Naam</small>
          Sarah Peeters
        </span>
        <span className="vj-field">
          <small>Telefoon</small>
          0470 12 34 56
        </span>
        <b className="vj-btn vj-btn-full">Verstuur aanvraag</b>
      </>
    ),
  },
];

export function VisitorJourney() {
  return (
    <div className="vj">
      <img className="vj-path" src="/figma/reis/pad.svg" alt="" width={1174} height={323} />
      <img className="vj-path-gsm" src="/figma/reis/pad-gsm.svg" alt="" width={2} height={1635} />
      <ol className="vj-steps">
        {STEPS.map((s, i) => (
          <li key={s.tag} className={s.className}>
            <div className="vj-art" aria-hidden="true">
              {s.art}
            </div>
            <span className="vj-num" aria-hidden="true">
              0{i + 1}
            </span>
            <div className="vj-copy">
              <span className="vj-tag">{s.tag}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="vj-lead" aria-hidden="true">
        <span className="vj-lead-check">✓</span>
        <span className="vj-lead-text">
          <strong>Nieuwe aanvraag</strong>
          <span>Sarah · dakherstelling, Antwerpen</span>
        </span>
        <small>nu</small>
      </div>
    </div>
  );
}
