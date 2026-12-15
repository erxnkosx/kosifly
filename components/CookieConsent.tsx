"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  GA_ID,
  OPEN_CONSENT_EVENT,
  clearAnalyticsCookies,
  loadAnalytics,
  readConsent,
  saveConsent,
  type Consent,
} from "@/lib/analytics";

/**
 * Cookiebanner (opbouw zoals op taxibornem.be): Google Analytics laadt pas na "Accepteren". Weigeren is even groot en even makkelijk als
 * accepteren, en de keuze is achteraf te wijzigen via Cookie-instellingen in de footer. Zonder GA_ID
 * (lib/analytics.ts) toont dit niets.
 */
export function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!GA_ID) return;
    const c = readConsent();
    if (c === "ja") loadAnalytics(GA_ID);
    if (c === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!GA_ID || !open) return null;

  const choose = (v: Consent) => {
    const before = readConsent();
    saveConsent(v);
    setOpen(false);
    if (v === "ja") loadAnalytics(GA_ID!);
    else if (before === "ja") {
      // Analytics draait al in deze pagina: cookies weg en opnieuw laden zonder Analytics.
      clearAnalyticsCookies();
      location.reload();
    }
  };

  return (
    <section className="cookie-banner" aria-labelledby="cookie-title">
      <div className="cookie-copy">
        <p className="cookie-eyebrow">
          <img src="/brand/w3bvision-icoon-zwart.svg" alt="" width="18" height="18" />
          W3BVISION <span>/ Privacy</span>
        </p>
        <p id="cookie-title" className="cookie-title">
          Jouw bezoek, jouw keuze.
        </p>
        <p className="cookie-text">
          Mogen we met Google Analytics meten hoe je de site gebruikt? Meer in de{" "}
          <Link href="/privacy#cookies">privacyverklaring</Link>.
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" onClick={() => choose("ja")}>
          Accepteren
        </button>
        <button type="button" onClick={() => choose("nee")}>
          Weigeren
        </button>
      </div>
    </section>
  );
}

/** Link in de footer om de keuze te wijzigen. Zonder GA_ID toont dit niets. */
export function CookieSettingsLink({ className }: { className?: string }) {
  if (!GA_ID) return null;
  return (
    <button
      type="button"
      className={"cookie-settings-link " + (className ?? "")}
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      Cookie-instellingen
    </button>
  );
}
