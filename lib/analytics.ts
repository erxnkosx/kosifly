/**
 * Google Analytics 4, enkel na toestemming (components/CookieConsent.tsx).
 * GA_ID is de metings-ID van de webstream ("G-…", Analytics → Beheer → Gegevensstreams). Die is openbaar:
 * hij staat in elke pagina die Analytics laadt. Zolang GA_ID null is, laadt de site geen Analytics en toont
 * ze geen cookiebanner (er is dan niets om toestemming voor te vragen).
 */
export const GA_ID: string | null = null;

/** De keuze van de bezoeker, in localStorage (geen cookie). Verhoog de versie als de banner iets nieuws vraagt. */
export const CONSENT_KEY = "w3b-cookies-v1";
export type Consent = "ja" | "nee";

/** Event waarmee de link Cookie-instellingen de banner opnieuw opent. */
export const OPEN_CONSENT_EVENT = "w3b:cookie-instellingen";

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "ja" || v === "nee" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(v: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* Opslag geblokkeerd: de keuze geldt dan enkel voor dit bezoek. */
  }
}

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

/** Laadt gtag.js. Zonder advertentiefuncties en zonder Google Signals; GA4 bewaart zelf geen IP-adressen. */
export function loadAnalytics(id: string) {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js verwacht het arguments-object, geen array.
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/** Verwijdert de Analytics-cookies (_ga, _ga_…) op dit domein en de hogere domeinen. */
export function clearAnalyticsCookies() {
  const host = location.hostname.split(".");
  const domains = host.map((_, i) => host.slice(i).join(".")).filter((d) => d.includes("."));
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (!/^_ga/.test(name)) continue;
    for (const d of ["", ...domains.map((d) => `; domain=.${d}`)])
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  }
}
