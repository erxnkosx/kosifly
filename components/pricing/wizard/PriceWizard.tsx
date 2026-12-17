"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BtnArrow } from "@/components/ui/BtnArrow";
import { ChoiceOption, StepProgress } from "@/components/ui/Choice";
import {
  EMPTY_SELECTION,
  EXTRAS,
  LIMITS,
  MONTHLY_FEATURES,
  ONDERHOUD,
  SOFTWARE_DATA_GB,
  SUBSCRIPTION_MONTHS,
  calcQuote,
  euro,
  extraPriceLabel,
  findMonthly,
  findPackage,
  lowestPrice,
  monthlyPlansFor,
  packagesOf,
  priceLabel,
  readSelection,
  selectionToSearchParams,
  type Extra,
  type ExtraId,
  type Selection,
  type ServiceId,
  type Track,
} from "@/lib/pricing";
import { RECOMMENDED } from "../websites/Websites.data";

/**
 * Vragenlijst "Bereken je prijs" als venster in stappen (opent via "Bereken je prijs" op /prijzen of via
 * #prijsberekenaar). Stap 1 kiest de dienst; daarna het pakket, de extra diensten en het maandpakket.
 * calcQuote (lib/pricing.ts) rekent de prijs; de keuzes gaan als parameters mee naar het offerteformulier.
 * Enkel onderhoud voor een bestaande site kiest alleen het maandpakket.
 */
export const OPEN_PRICE_WIZARD = "w3bvision:prijsberekenaar";

/**
 * Waar de berekenaar begint: bij een dienst (`track`), of met keuzes uit een link zoals
 * /prijzen?pakket=business#prijsberekenaar (`params`: zie readSelection in lib/pricing.ts).
 */
type WizardStart = { track?: Track; params?: URLSearchParams };

export const openPriceWizard = (start: WizardStart = {}) =>
  window.dispatchEvent(new CustomEvent<WizardStart>(OPEN_PRICE_WIZARD, { detail: start }));

const lowestMonthly = Math.min(...ONDERHOUD.map((p) => p.price).filter((price) => price > 0));

const TRACKS: readonly { id: Track; title: string; text: string; price: string }[] = [
  {
    id: "website",
    title: "Website",
    text: "Van een one-page tot een uitgebreide bedrijfssite",
    price: `vanaf ${euro(lowestPrice("website"))}`,
  },
  {
    id: "webshop",
    title: "Webshop",
    text: "Online verkopen, met betalingen en orderbeheer",
    price: `vanaf ${euro(lowestPrice("webshop"))}`,
  },
  {
    id: "automatisatie",
    title: "AI-automatisatie",
    text: "Workflows die je handwerk overnemen",
    price: `vanaf ${euro(lowestPrice("automatisatie"))}`,
  },
  {
    id: "chatbot",
    title: "AI-chatbot of AI-agent",
    text: "Een AI-assistent voor je klanten of je team",
    price: `vanaf ${euro(lowestPrice("chatbot"))}`,
  },
  {
    id: "software",
    title: "Software op maat",
    text: "Een dashboard, klantenportaal of webapplicatie",
    price: `vanaf ${euro(lowestPrice("software"))}`,
  },
  {
    id: "onderhoud",
    title: "Onderhoud voor je huidige site",
    text: "Hosting, updates en ondersteuning, ook voor een site die we niet bouwden",
    price: `vanaf ${euro(lowestMonthly)} / maand`,
  },
];

type StepId = "dienst" | "pakket" | "extras" | "onderhoud" | "resultaat";
const PROJECT_STEPS: readonly StepId[] = ["dienst", "pakket", "extras", "onderhoud", "resultaat"];
const STEPS: Record<Track, readonly StepId[]> = {
  website: PROJECT_STEPS,
  webshop: PROJECT_STEPS,
  automatisatie: PROJECT_STEPS,
  chatbot: PROJECT_STEPS,
  software: PROJECT_STEPS,
  /** Enkel onderhoud voor een bestaande site ("Kies Maintenance" op /prijzen). */
  onderhoud: ["dienst", "onderhoud", "resultaat"],
};

const isAi = (service: ServiceId) => service === "automatisatie" || service === "chatbot";
const subscription = `Vooraf gefactureerd, eerste looptijd van ${SUBSCRIPTION_MONTHS} maanden.`;

function stepText(step: StepId, service: ServiceId, onlyMaintenance: boolean) {
  switch (step) {
    case "dienst":
      return { title: "Waarmee kunnen we je helpen?", hint: "Kies de dienst die het best past." };
    case "pakket":
      return {
        title:
          service === "software" ? "Wat voor software heb je nodig?" : "Welk pakket past bij je?",
        hint:
          service === "software"
            ? "Vanaf-prijzen, excl. btw: de omvang bepaalt de definitieve prijs."
            : "Eenmalig, excl. btw. Een hoger pakket bevat ook alles van het pakket eronder.",
      };
    case "extras":
      return {
        title: "Wil je er iets bij?",
        hint: "Optioneel: sla over als je niets nodig hebt.",
      };
    case "onderhoud":
      return {
        title: onlyMaintenance ? "Welk onderhoud past bij je site?" : "Wie onderhoudt het daarna?",
        hint:
          service === "software"
            ? `Per app en per maand, excl. btw. Hosting in de EU tot ${SOFTWARE_DATA_GB} GB data.`
            : `Per maand, excl. btw. ${subscription}`,
      };
    case "resultaat":
      return { title: "Je prijs", hint: "Excl. 21\u00a0% btw." };
  }
}

/** Uitleg bij "zelf regelen" per soort onderhoud. */
const NONE_TEXT: Record<"site" | "ai" | "software", { title: string; text: string }> = {
  site: { title: "Ik regel het zelf", text: "Jij regelt hosting, updates en back-ups" },
  ai: { title: "Ik volg het zelf op", text: "Jij volgt de AI-systemen zelf op" },
  software: {
    title: "Ik host zelf",
    text: "Jij beheert de server, back-ups en updates; wij helpen per uur",
  },
};
/** Uitleg bij de hostingpakketten voor software (prijzen in SOFTWARE_ONDERHOUD, lib/pricing.ts). */
const HOSTING_TEXT: Record<string, string> = {
  basis: "Hosting, back-ups, beveiliging en bugfixes, antwoord binnen 2 werkdagen",
  plus: "Plus 2 uur aanpassingen per maand, antwoord binnen 1 werkdag",
  partner: "Plus 4 uur aanpassingen per maand, antwoord dezelfde werkdag",
};
const RECOMMENDED_PLANS = new Set(["maintenance", "ai-care", "plus"]);

/** Korte uitleg bij een maandpakket: de eerste punten uit de prijslijst. */
function planText(id: string) {
  if (HOSTING_TEXT[id]) return HOSTING_TEXT[id];
  const items = (MONTHLY_FEATURES[id] ?? []).slice(0, 3);
  // Kleine letter na de eerste, behalve bij afkortingen zoals "SSL".
  const lower = (t: string) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  return items.map((t, i) => (i ? lower(t) : t)).join(", ");
}

/** Prijs van een extra dienst in de vragenlijst, bv. "+ € 125 / pagina" of "+25 % op het totaal". */
function extraChoicePrice(e: Extra) {
  if (e.percent) return `+${e.percent}\u00a0% op het totaal`;
  return `+ ${extraPriceLabel(e)}${e.per && e.per !== "uur" ? ` / ${e.per}` : ""}`;
}

function Stepper({
  value,
  min = 1,
  max,
  noun,
  onStep,
}: {
  value: number;
  min?: number;
  max: number;
  noun: [string, string];
  onStep: (direction: 1 | -1) => void;
}) {
  return (
    <div className="pw-stepper">
      <button
        type="button"
        aria-label={`Minder ${noun[1]}`}
        disabled={value <= min}
        onClick={() => onStep(-1)}
      >
        −
      </button>
      <output>{`${value} ${value === 1 ? noun[0] : noun[1]}`}</output>
      <button
        type="button"
        aria-label={`Meer ${noun[1]}`}
        disabled={value >= max}
        onClick={() => onStep(1)}
      >
        +
      </button>
    </div>
  );
}

export function PriceWizard() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  /** Het venster sluit omdat we naar /contact gaan: dan de URL en de focus niet terugzetten. */
  const leaving = useRef(false);
  const [track, setTrack] = useState<Track | null>(null);
  const [index, setIndex] = useState(0);
  const [sel, setSel] = useState<Selection>(EMPTY_SELECTION);

  // Zolang er nog geen dienst gekozen is, telt het venster de stappen van een project.
  const steps = STEPS[track ?? "website"];
  const step = steps[index];
  const inputSteps = steps.length - 1;
  const service: ServiceId = track && track !== "onderhoud" ? track : "website";
  const kind = service === "software" ? "software" : isAi(service) ? "ai" : "site";
  const quote = calcQuote(sel);
  const maintenance = findMonthly("website", sel.onderhoud);
  const text = stepText(step, service, track === "onderhoud");

  const open = useCallback((start: WizardStart = {}) => {
    const el = dialog.current;
    if (!el || el.open) return;
    opener.current = document.activeElement as HTMLElement | null;
    leaving.current = false;
    const from = start.params ? readSelection(start.params) : { track: null, sel: EMPTY_SELECTION };
    const startTrack = start.track ?? from.track;
    setTrack(startTrack);
    setIndex(startTrack ? 1 : 0);
    setSel(from.sel);
    el.showModal();
    document.documentElement.classList.add("pw-lock");
  }, []);
  const close = () => dialog.current?.close();

  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<WizardStart | null>).detail ?? {});
    const fromHash = () => {
      if (window.location.hash === "#prijsberekenaar")
        open({ params: new URLSearchParams(window.location.search) });
    };
    // Links naar /prijzen…#prijsberekenaar op deze pagina openen het venster meteen (zonder navigatie).
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey)
        return;
      const url = new URL((link as HTMLAnchorElement).href);
      if (url.hash !== "#prijsberekenaar" || url.pathname !== window.location.pathname) return;
      e.preventDefault();
      open({ params: url.searchParams });
    };
    window.addEventListener(OPEN_PRICE_WIZARD, onOpen);
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", onClick, true);
    fromHash();
    return () => {
      window.removeEventListener(OPEN_PRICE_WIZARD, onOpen);
      window.removeEventListener("hashchange", fromHash);
      document.removeEventListener("click", onClick, true);
    };
  }, [open]);

  const onClosed = () => {
    document.documentElement.classList.remove("pw-lock");
    // Een replaceState tijdens de navigatie naar /contact zou die navigatie ongedaan maken.
    if (leaving.current) return;
    if (window.location.hash === "#prijsberekenaar")
      history.replaceState(null, "", window.location.pathname + window.location.search);
    opener.current?.focus();
  };

  /** Een andere dienst kiezen: keuzes van een andere dienst vallen weg. */
  const chooseTrack = (t: Track) => {
    if (t === track) return;
    setTrack(t);
    setSel((s) => ({
      pkg: findPackage(s.pkg)?.service === t ? s.pkg : "",
      extras: {},
      onderhoud:
        t === "onderhoud"
          ? (findMonthly("website", s.onderhoud)?.id ?? "geen")
          : (findMonthly(t, s.onderhoud)?.id ?? "geen"),
    }));
  };
  const setExtra = (id: ExtraId, n: number) =>
    setSel((s) => ({ ...s, extras: { ...s.extras, [id]: Math.max(0, n) } }));

  const canGoOn =
    (step === "dienst" && track !== null) ||
    (step === "pakket" && quote !== null) ||
    (step === "onderhoud" && (track !== "onderhoud" || sel.onderhoud !== "geen")) ||
    step === "extras";

  const contactHref = (() => {
    const params = selectionToSearchParams(track ?? "website", sel);
    params.set("tab", "offerte");
    return `/contact?${params}`;
  })();

  const extrasFor = EXTRAS.filter((e) => (e.for as readonly ServiceId[]).includes(service));
  const monthlyPlans = monthlyPlansFor(service).filter(
    (plan) => track !== "onderhoud" || plan.price > 0,
  );

  return (
    <dialog
      ref={dialog}
      id="prijsberekenaar"
      className="price-wizard"
      aria-labelledby="pw-title"
      onClose={onClosed}
      onClick={(e) => {
        // Klik op de donkere achtergrond (buiten het venster) sluit.
        if (e.target === dialog.current) close();
      }}
    >
      <div className="pw-card">
        <div className="pw-head">
          <span className="pw-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="5" y="3" width="14" height="18" rx="2.5" />
              <path d="M8.5 7.5h7" strokeLinecap="round" />
              <path
                d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div className="pw-head-text">
            <span className="pw-eyebrow">W3BVISION</span>
            <h2 id="pw-title">Prijsberekenaar</h2>
            <p>{step === "resultaat" ? "Klaar" : `Stap ${index + 1} van ${inputSteps}`}</p>
          </div>
          <button type="button" className="pw-close" aria-label="Sluiten" onClick={close}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <StepProgress steps={inputSteps} current={index} className="pw-progress" />

        <div className="pw-body" key={step} role="group" aria-labelledby="pw-step-title">
          <h3 id="pw-step-title">{text.title}</h3>
          <p className="pw-hint">{text.hint}</p>

          {/* ───────── Stap 1: de dienst ───────── */}
          {step === "dienst" && (
            <div className="choice-list">
              {TRACKS.map((t) => (
                <ChoiceOption
                  key={t.id}
                  type="radio"
                  name="dienst"
                  value={t.id}
                  checked={track === t.id}
                  onChange={() => chooseTrack(t.id)}
                  title={t.title}
                  text={t.text}
                  price={t.price}
                />
              ))}
            </div>
          )}

          {/* ───────── Het pakket ───────── */}
          {step === "pakket" && (
            <div className="choice-list">
              {packagesOf(service).map((pkg) => (
                <ChoiceOption
                  key={pkg.id}
                  type="radio"
                  name="pakket"
                  value={pkg.id}
                  checked={sel.pkg === pkg.id}
                  onChange={() => setSel((s) => ({ ...s, pkg: pkg.id }))}
                  title={pkg.name}
                  badge={pkg.id === RECOMMENDED ? "Onze aanrader" : undefined}
                  text={pkg.audience ?? pkg.features.slice(0, 3).join(" · ")}
                  price={priceLabel(pkg)}
                />
              ))}
            </div>
          )}

          {/* ───────── Extra diensten ───────── */}
          {step === "extras" && (
            <div className="choice-grid">
              {extrasFor.map((e: Extra) => {
                const id = e.id as ExtraId;
                const n = sel.extras[id] ?? 0;
                const max = LIMITS[id] ?? 1;
                return (
                  <ChoiceOption
                    key={e.id}
                    type="checkbox"
                    name="extras"
                    value={id}
                    checked={n > 0}
                    onChange={() => setExtra(id, n > 0 ? 0 : 1)}
                    title={e.name}
                    price={extraChoicePrice(e)}
                  >
                    {n > 0 && e.per && max > 1 && (
                      <Stepper
                        value={n}
                        max={max}
                        noun={[e.per, e.plural ?? e.per]}
                        onStep={(d) => setExtra(id, Math.min(max, Math.max(1, n + d)))}
                      />
                    )}
                  </ChoiceOption>
                );
              })}
            </div>
          )}

          {/* ───────── Onderhoud ───────── */}
          {step === "onderhoud" && (
            <div className="choice-list">
              {monthlyPlans.map((plan) => (
                <ChoiceOption
                  key={plan.id}
                  type="radio"
                  name="onderhoud"
                  value={plan.id}
                  checked={sel.onderhoud === plan.id}
                  onChange={() => setSel((s) => ({ ...s, onderhoud: plan.id }))}
                  title={plan.price > 0 ? plan.name : NONE_TEXT[kind].title}
                  badge={RECOMMENDED_PLANS.has(plan.id) ? "Onze aanrader" : undefined}
                  text={plan.price > 0 ? planText(plan.id) : NONE_TEXT[kind].text}
                  price={plan.price > 0 ? `${priceLabel(plan)} / maand` : undefined}
                />
              ))}
            </div>
          )}

          {/* ───────── Resultaat ───────── */}
          {step === "resultaat" && track !== "onderhoud" && quote && (
            <div className="pw-result">
              <div className="pw-total">
                <span>Eenmalig</span>
                <strong>
                  {quote.hasFrom ? "vanaf " : ""}
                  {euro(quote.once)}
                  <small>{quote.pkg.name}</small>
                </strong>
              </div>
              {quote.monthly > 0 && (
                <div className="pw-total">
                  <span>Per maand</span>
                  <strong>
                    {quote.monthlyFrom ? "vanaf " : ""}
                    {euro(quote.monthly)}
                  </strong>
                </div>
              )}
              <dl className="pw-lines">
                {[...quote.lines, ...quote.monthlyLines].map((line) => (
                  <div key={line.label + line.kind}>
                    <dt>{line.label}</dt>
                    <dd>
                      {line.from ? "vanaf " : ""}
                      {euro(line.price)}
                      {line.kind === "maandelijks" ? " / maand" : ""}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="pw-note">
                Excl. btw
                {quote.hasFrom ? "; vanaf-prijzen leggen we vast na het gesprek" : ""}.{" "}
                {isAi(service) &&
                  "AI-gebruikskosten zijn niet inbegrepen: die betaal je rechtstreeks aan de AI-provider. "}
                Oplevertermijnen spreken we per project af. Je keuzes gaan mee naar het
                offerteformulier; na een gratis gesprek krijg je binnen twee werkdagen een voorstel.
              </p>
            </div>
          )}

          {step === "resultaat" && track === "onderhoud" && maintenance && (
            <div className="pw-result">
              <div className="pw-total">
                <span>Per maand</span>
                <strong>
                  {euro(maintenance.price)}
                  <small>Onderhoud {maintenance.name}</small>
                </strong>
              </div>
              <p className="pw-note">
                Excl. btw. {subscription} In een gratis gesprek bekijken we eerst je huidige site;
                daarna nemen we het onderhoud over.
              </p>
            </div>
          )}
        </div>

        <div className="pw-foot">
          <button
            type="button"
            className="sbtn sbtn-outline"
            aria-label="Vorige"
            disabled={index === 0}
            onClick={() => setIndex((n) => Math.max(0, n - 1))}
          >
            <BtnArrow glyph="←" /> <span className="step-back-label">Vorige</span>
          </button>
          {step === "resultaat" ? (
            <Link
              href={contactHref}
              className="sbtn sbtn-primary"
              onClick={() => {
                leaving.current = true;
                close();
              }}
            >
              Vraag deze offerte aan <BtnArrow />
            </Link>
          ) : (
            <button
              type="button"
              className="sbtn sbtn-primary"
              disabled={!canGoOn}
              onClick={() => setIndex((n) => Math.min(steps.length - 1, n + 1))}
            >
              {index === inputSteps - 1 ? "Bekijk je prijs" : "Volgende"} <BtnArrow />
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

/** Link die de prijsberekenaar opent; zonder JavaScript springt hij naar de pakketten met hun prijzen. */
export function PriceWizardLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href="#websites"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        openPriceWizard();
      }}
    >
      {children}
    </a>
  );
}
