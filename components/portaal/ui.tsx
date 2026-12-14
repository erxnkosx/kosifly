"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* ───────────── Opmaak van waarden ───────────── */
export const euro = (centen: number) =>
  (centen / 100).toLocaleString("nl-BE", { style: "currency", currency: "EUR" });

const geldig = (iso: string | null | undefined) => !!iso && !Number.isNaN(Date.parse(iso));
export const datumKort = (iso: string | null | undefined) =>
  geldig(iso)
    ? new Date(iso!.length === 10 ? `${iso}T12:00:00` : iso!).toLocaleDateString("nl-BE", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "–";
export const datumTijd = (iso: string) =>
  new Date(iso).toLocaleString("nl-BE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export const maandNaam = (maand: string) => {
  const s = new Date(`${maand}-01T12:00:00`).toLocaleDateString("nl-BE", {
    month: "long",
    year: "numeric",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
export function relatief(iso: string | null | undefined) {
  if (!geldig(iso)) return "nog nooit";
  const sec = (Date.now() - Date.parse(iso!)) / 1000;
  if (sec < 60) return "zonet";
  if (sec < 3600) return `${Math.floor(sec / 60)} min geleden`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} u geleden`;
  const dagen = Math.floor(sec / 86400);
  if (dagen === 1) return "gisteren";
  if (dagen < 30) return `${dagen} dagen geleden`;
  return datumKort(iso);
}
export const grootte = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} kB`
    : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
export function groet() {
  const uur = new Date().getHours();
  return uur < 12 ? "Goeiemorgen" : uur < 18 ? "Goeiemiddag" : "Goeienavond";
}
export const voornaam = (naam: string | null | undefined, email: string) =>
  (naam?.trim().split(/\s+/)[0] || email.split("@")[0]).replace(/^./, (c) => c.toUpperCase());

/* ───────────── Iconen (lijn, 24×24) ───────────── */
const PADEN = {
  overzicht: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  project: "M4 5h16M4 12h10M4 19h6M17 15l2 2 4-4",
  aanvragen: "M4 5h16v11H8l-4 4zM8 9h8M8 12h5",
  rapporten: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  facturen: "M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4",
  bestanden: "M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  team: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
  beheer:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  uit: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  plus: "M12 5v14M5 12h14",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3",
  download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  oog: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  check: "M5 12.5 10 17 19 7",
  klok: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2",
  pijl: "M5 12h14M13 6l6 6-6 6",
  terug: "M19 12H5M11 18l-6-6 6-6",
  prullenbak: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  bestand: "M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5",
  menu: "M4 7h16M4 12h16M4 17h16",
  sluit: "M6 6l12 12M18 6 6 18",
  paperclip:
    "m21 11-8.6 8.6a5 5 0 0 1-7-7L14 3.9a3.3 3.3 0 0 1 4.7 4.7L10 17.3a1.7 1.7 0 0 1-2.3-2.4L15.6 7",
  kopie: "M9 9h11v11H9zM5 15H4V4h11v1",
  site: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  schild: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
  ai: "M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z",
  pijlOp: "M12 19V5M6 11l6-6 6 6",
  pijlNeer: "M12 5v14M6 13l6 6 6-6",
} as const;
export type IcoonNaam = keyof typeof PADEN;

export function Icoon({ naam, className }: { naam: IcoonNaam; className?: string }) {
  return (
    <svg className={`pt-icoon ${className ?? ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PADEN[naam]} />
    </svg>
  );
}

/* ───────────── Bouwstenen ───────────── */
/* ───────────── Melding "Bewaard" ───────────── */
const BEWAARD = "pt-bewaard";

/** Toont kort "Bewaard ✓" na een wijziging die meteen wordt opgeslagen (geen knop). */
export function meldBewaard(tekst = "Bewaard") {
  window.dispatchEvent(new CustomEvent(BEWAARD, { detail: { tekst, fout: false } }));
}
export function meldFout(tekst = "Niet bewaard. Probeer het opnieuw.") {
  window.dispatchEvent(new CustomEvent(BEWAARD, { detail: { tekst, fout: true } }));
}

/** Eén plek voor die meldingen, onderaan het scherm; schermlezers lezen ze voor. */
export function BewaardMelding() {
  const [melding, setMelding] = useState<{ tekst: string; fout: boolean; n: number } | null>(
    null,
  );
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const luister = (e: Event) => {
      const { tekst, fout } = (e as CustomEvent<{ tekst: string; fout: boolean }>).detail;
      setMelding((m) => ({ tekst, fout, n: (m?.n ?? 0) + 1 }));
      clearTimeout(timer);
      timer = setTimeout(() => setMelding(null), fout ? 6000 : 2200);
    };
    window.addEventListener(BEWAARD, luister);
    return () => {
      window.removeEventListener(BEWAARD, luister);
      clearTimeout(timer);
    };
  }, []);
  return (
    <div className="pt-bewaard-plek" role="status" aria-live="polite">
      {melding && (
        <span key={melding.n} className={`pt-bewaard${melding.fout ? " fout" : ""}`}>
          <Icoon naam={melding.fout ? "sluit" : "check"} />
          {melding.tekst}
        </span>
      )}
    </div>
  );
}

/** Ronde avatar met de profielfoto van W3BVISION, voor beheer en antwoorden van het team. */
export function TeamAvatar({ klein }: { klein?: boolean }) {
  const maat = klein ? 28 : 34;
  return (
    <span className={`pt-avatar pt-avatar-logo${klein ? " klein" : ""}`} aria-hidden="true">
      <img src="/images/portaal/w3bvision-profiel.webp" alt="" width={maat} height={maat} />
    </span>
  );
}

export function PaginaKop({
  titel,
  tekst,
  acties,
}: {
  titel: string;
  tekst?: ReactNode;
  acties?: ReactNode;
}) {
  return (
    <header className="pt-kop">
      <div>
        <h1 className="pt-kop-titel">{titel}</h1>
        {tekst && <p className="pt-kop-tekst">{tekst}</p>}
      </div>
      {acties && <div className="pt-kop-acties">{acties}</div>}
    </header>
  );
}

export function Kaart({
  titel,
  actie,
  children,
  className,
}: {
  titel?: ReactNode;
  actie?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`pt-kaart ${className ?? ""}`}>
      {(titel || actie) && (
        <div className="pt-kaart-kop">
          {titel && <h2 className="pt-kaart-titel">{titel}</h2>}
          {actie}
        </div>
      )}
      {children}
    </section>
  );
}

const TONEN: Record<
  string,
  { tekst: string; toon: "blauw" | "groen" | "oranje" | "grijs" | "donker" }
> = {
  // aanvragen
  nieuw: { tekst: "Nieuw", toon: "blauw" },
  bezig: { tekst: "In behandeling", toon: "donker" },
  wacht: { tekst: "Wacht op jou", toon: "oranje" },
  klaar: { tekst: "Afgerond", toon: "groen" },
  // projecten en mijlpalen
  gepland: { tekst: "Gepland", toon: "grijs" },
  opgeleverd: { tekst: "Opgeleverd", toon: "groen" },
  gepauzeerd: { tekst: "Gepauzeerd", toon: "grijs" },
  // facturen
  open: { tekst: "Te betalen", toon: "blauw" },
  betaald: { tekst: "Betaald", toon: "groen" },
  geannuleerd: { tekst: "Geannuleerd", toon: "grijs" },
  vervallen: { tekst: "Vervallen", toon: "oranje" },
  // soorten en prioriteit
  wijziging: { tekst: "Wijziging", toon: "grijs" },
  probleem: { tekst: "Probleem", toon: "grijs" },
  vraag: { tekst: "Vraag", toon: "grijs" },
  idee: { tekst: "Idee", toon: "grijs" },
  dringend: { tekst: "Dringend", toon: "oranje" },
  laag: { tekst: "Lage prioriteit", toon: "grijs" },
  // rapporten
  concept: { tekst: "Concept", toon: "oranje" },
  gepubliceerd: { tekst: "Gepubliceerd", toon: "groen" },
  // rollen
  beheer: { tekst: "W3BVISION", toon: "donker" },
  eigenaar: { tekst: "Eigenaar", toon: "blauw" },
  lid: { tekst: "Collega", toon: "grijs" },
};
export function Badge({ waarde, label }: { waarde: string; label?: string }) {
  const t = TONEN[waarde] ?? { tekst: waarde, toon: "grijs" as const };
  return <span className={`pt-badge ${t.toon}`}>{label ?? t.tekst}</span>;
}
export const statusTekst = (waarde: string) => TONEN[waarde]?.tekst ?? waarde;

export function Leeg({
  icoon,
  titel,
  tekst,
  actie,
}: {
  icoon: IcoonNaam;
  titel: string;
  tekst?: string;
  actie?: ReactNode;
}) {
  return (
    <div className="pt-leeg">
      <span className="pt-leeg-icoon">
        <Icoon naam={icoon} />
      </span>
      <p className="pt-leeg-titel">{titel}</p>
      {tekst && <p className="pt-leeg-tekst">{tekst}</p>}
      {actie}
    </div>
  );
}

export function Laden({ regels = 3 }: { regels?: number }) {
  return (
    <div className="pt-laden" aria-busy="true" aria-label="Laden">
      {Array.from({ length: regels }, (_, i) => (
        <span key={i} style={{ width: `${92 - i * 14}%` }} />
      ))}
    </div>
  );
}

export function Melding({
  soort = "fout",
  children,
}: {
  soort?: "fout" | "ok" | "info";
  children: ReactNode;
}) {
  return (
    <p className={`pt-melding ${soort}`} role={soort === "fout" ? "alert" : "status"}>
      {children}
    </p>
  );
}

export function Knop({
  soort = "primair",
  icoon,
  children,
  bezig,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  soort?: "primair" | "secundair" | "stil" | "gevaar";
  icoon?: IcoonNaam;
  bezig?: boolean;
}) {
  return (
    <button
      {...rest}
      className={`pt-knop ${soort} ${rest.className ?? ""}`}
      disabled={rest.disabled || bezig}
    >
      {icoon && icoon !== "pijl" && <Icoon naam={icoon} />}
      <span>{bezig ? "Even geduld…" : children}</span>
      {icoon === "pijl" && <Icoon naam="pijl" />}
    </button>
  );
}

export function Veld({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="pt-veld">
      <span className="pt-veld-label">{label}</span>
      {children}
      {hint && <span className="pt-veld-hint">{hint}</span>}
    </label>
  );
}

/** Kiest bestanden met slepen of klikken; toont de gekozen lijst. */
export function BestandKiezer({
  bestanden,
  zet,
  max = 5,
  tekst = "Sleep bestanden hierheen of klik om te kiezen",
}: {
  bestanden: File[];
  zet: (f: File[]) => void;
  max?: number;
  tekst?: string;
}) {
  const invoer = useRef<HTMLInputElement>(null);
  const [sleep, setSleep] = useState(false);
  const voegToe = (lijst: FileList | null) => {
    if (!lijst) return;
    zet([...bestanden, ...Array.from(lijst)].slice(0, max));
  };
  return (
    <div>
      <div
        className={`pt-drop ${sleep ? "sleep" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setSleep(true);
        }}
        onDragLeave={() => setSleep(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSleep(false);
          voegToe(e.dataTransfer.files);
        }}
      >
        <Icoon naam="upload" />
        <span>{tekst}</span>
        <button type="button" className="pt-link" onClick={() => invoer.current?.click()}>
          Bestanden kiezen
        </button>
        <input
          ref={invoer}
          type="file"
          multiple={max > 1}
          hidden
          onChange={(e) => {
            voegToe(e.target.files);
            e.target.value = "";
          }}
        />
        <span className="pt-drop-hint">
          Pdf, foto&apos;s, Office, zip of video · max. 20 MB per bestand
        </span>
      </div>
      {bestanden.length > 0 && (
        <ul className="pt-gekozen">
          {bestanden.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              <Icoon naam="bestand" />
              <span className="pt-gekozen-naam">{f.name}</span>
              <span className="pt-zacht">{grootte(f.size)}</span>
              <button
                type="button"
                className="pt-ikoonknop"
                aria-label={`${f.name} weghalen`}
                onClick={() => zet(bestanden.filter((_, j) => j !== i))}
              >
                <Icoon naam="sluit" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Kopieert tekst naar het klembord, met een korte bevestiging. */
export function KopieerKnop({ waarde, label }: { waarde: string; label: string }) {
  const [klaar, setKlaar] = useState(false);
  return (
    <button
      type="button"
      className="pt-ikoonknop"
      aria-label={`${label} kopiëren`}
      title={klaar ? "Gekopieerd" : "Kopiëren"}
      onClick={() => {
        void navigator.clipboard?.writeText(waarde).then(() => {
          setKlaar(true);
          setTimeout(() => setKlaar(false), 1600);
        });
      }}
    >
      <Icoon naam={klaar ? "check" : "kopie"} />
    </button>
  );
}

export const icoonVoorType = (type: string): IcoonNaam =>
  type.startsWith("image/") ? "oog" : "bestand";
