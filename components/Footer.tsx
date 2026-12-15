import Link from "next/link";
import { services } from "@/lib/services";
import { SITE } from "@/lib/site";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { CookieSettingsLink } from "@/components/CookieConsent";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";

type FooterAction = { label: string; href: string };
/** Slot-cta boven de footer: kop (met benadrukt slot), tekst en één of twee knoppen. */
export type FooterCta = {
  lead: string;
  emphasis: string;
  text: string;
  primary: FooterAction;
  secondary?: FooterAction;
};

/** Standaard slot-cta: de versie van de homepage (audit of kennismaking). */
export const DEFAULT_FOOTER_CTA: FooterCta = {
  lead: "Laten we een website bouwen die",
  emphasis: "voor jou werkt.",
  text: "Heb je al een website? Dan bekijken we je site gratis en zeggen we eerlijk wat beter kan. Nog geen site? Plan een kennismaking van 30 minuten. Daarna beslis jij.",
  primary: { label: "Vraag je gratis website-audit", href: "/website-audit" },
  secondary: { label: "Plan een kennismaking", href: "/contact" },
};

/**
 * Shared footer from Figma node 232:455. `cta`: slot-cta per pagina, standaard die van de homepage. `null` laat de
 * slot-cta weg, op pagina’s waar de bezoeker al aan het aanvragen is (contact, website-audit).
 */
export function Footer({ cta = DEFAULT_FOOTER_CTA }: { cta?: FooterCta | null }) {
  return (
    <footer
      className={
        "site-footer hero-surface" +
        (cta?.secondary ? " footer-two-actions" : "") +
        (cta ? "" : " footer-compact")
      }
    >
      <HeroBackdrop variant="footer" />
      <div className="footer-inner">
        {cta && (
          <div className="footer-invitation">
            <span className="tiny-label">KLAAR OM TE GROEIEN?</span>
            <h2>
              {cta.lead} <span>{cta.emphasis}</span>
            </h2>
            <p>{cta.text}</p>
            <div className="button-row">
              <Link className="button primary" href={cta.primary.href}>
                {cta.primary.label} <BtnArrow />
              </Link>
              {cta.secondary && (
                <>
                  {" "}
                  <Link className="button outline" href={cta.secondary.href}>
                    {cta.secondary.label} <BtnArrow />
                  </Link>
                </>
              )}
            </div>
            <strong>
              Gemiddeld antwoord binnen 24 uur ·{" "}
              <Link href="/website-audit">gratis website-audit</Link> · geen verplichtingen
            </strong>
          </div>
        )}
        <div className="footer-call">
          <div>
            <h3>Liever meteen iemand aan de lijn?</h3>
            <p>Je spreekt de persoon die ook effectief aan je project werkt.</p>
          </div>
          <div className="button-row">
            <a href={SITE.phoneHref} className="button primary">
              Bel ons
            </a>
            <a href={SITE.phoneHref} className="button outline footer-call-number">
              {SITE.phone}
            </a>
          </div>
        </div>
        <div className="footer-columns">
          <div className="footer-brand">
            <span className="footer-brand-mark">
              <img
                src="/brand/w3bvision-woordmerk-wit.svg"
                alt="W3BVISION"
                width={214}
                height={30}
              />
            </span>
            <img
              className="footer-brand-art"
              src="/brand/w3bvision-logo-wit.svg"
              width="566"
              height="115"
              loading="lazy"
              alt="W3BVISION: web, software, AI"
            />
            <p>
              Digitale oplossingen voor KMO’s. <br />
              Van website tot AI-automatisatie.
            </p>
          </div>
          <div>
            <p className="footer-col-title">Navigatie</p>
            <Link href="/">Home</Link>
            <Link href="/projecten">Cases</Link>
            <Link href="/prijzen">Prijzen</Link>
            <Link href="/over-ons">Over ons</Link>
            <Link href="/regio">Werkgebied</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div>
            <p className="footer-col-title">Diensten</p>
            {services.map((s) => (
              <Link key={s.slug} href={"/diensten/" + s.slug}>
                {s.short}
              </Link>
            ))}
          </div>
          <div className="footer-contact">
            <p className="footer-col-title">Contact</p>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <a href={SITE.phoneHref}>{SITE.phone}</a>
            <p>
              {SITE.locality}, {SITE.country}
            </p>
            <p>Ma–zo, 9–18u</p>
            <a href="/portaal/login">Klantenportaal</a>
          </div>
          <div className="footer-legal-col">
            <p className="footer-col-title">Juridisch</p>
            <Link href="/algemene-voorwaarden">Algemene voorwaarden</Link>
            <Link href="/privacy">Privacyverklaring</Link>
            <CookieSettingsLink />
          </div>
          <div className="footer-follow">
            <p className="footer-col-title">Volg ons</p>
            <div className="footer-social">
              <span aria-label="Instagram">
                <img src="/figma/footer/f3cd6.svg" alt="" width="48" height="48" loading="lazy" />
              </span>
              <span aria-label="LinkedIn">
                <img src="/figma/footer/1eb49.svg" alt="" width="48" height="48" loading="lazy" />
              </span>
              <span aria-label="Facebook">
                <img src="/figma/footer/d3c6e.svg" alt="" width="48" height="48" loading="lazy" />
              </span>
            </div>
            <img
              className="footer-social-mark"
              src="/figma/footer/aaff3.svg"
              alt=""
              width="48"
              height="24"
              loading="lazy"
            />
          </div>
        </div>
        <div className="footer-bottom">
          <img
            className="footer-divider"
            src="/figma/footer/cb655.svg"
            width="1750"
            height="1"
            alt=""
            loading="lazy"
          />
          <span>
            <span className="sr-only">© {new Date().getFullYear()} W3BVISION</span>
            <span aria-hidden="true">© {new Date().getFullYear()}　 W 3 B V I S I O N</span>
          </span>
          <span className="footer-legal">
            <Link href="/algemene-voorwaarden">Algemene voorwaarden</Link>
            <Link href="/privacy">Privacy</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
