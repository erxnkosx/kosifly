import { SITE } from "@/lib/site";

/** Contactkader: wie zijn vraag niet vindt, mailt of belt. */
export function FaqContact() {
  return (
    <div className="faq-contact">
      <strong>
        Staat jouw vraag er niet bij? <br />
        Stel ze gerust — je krijgt binnen 24 uur antwoord van iemand die het project zelf zou
        bouwen.
      </strong>
      <a href={`mailto:${SITE.email}`}>
        <img src="/figma/2a629.svg" width="28" height="28" alt="" loading="lazy" />
        {SITE.email}
      </a>
      <a href={SITE.phoneHref}>
        <img src="/figma/8996d.svg" width="28" height="28" alt="" loading="lazy" />
        {SITE.phone}
      </a>
    </div>
  );
}

/** Intro van een FAQ-sectie. `withContact={false}`: het contactkader staat elders (homepage: onder de vragen). */
export function FaqIntro({
  withContact = true,
  dot = false,
}: {
  withContact?: boolean;
  /** Afsluitende punt los in de accentkleur (homepage). */
  dot?: boolean;
}) {
  return (
    <div className="faq-intro">
      <span className="line-label">VEELGESTELDE VRAGEN</span>
      <h2>
        Alles wat je wil weten{" "}
        <u>
          voor <br />
          we starten{dot ? "" : "."}
        </u>
        {dot && <span className="accent">.</span>}
      </h2>
      {withContact && <FaqContact />}
    </div>
  );
}
