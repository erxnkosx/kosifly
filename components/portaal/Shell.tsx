"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Ik } from "@/lib/portaal/types";
import { api, metKlant } from "./api";
import { BewaardMelding, Icoon, Laden, TeamAvatar, type IcoonNaam } from "./ui";

/**
 * Kader van het klantenportaal: menu links (op gsm bovenaan met een uitklapmenu), de ingelogde gebruiker en,
 * voor beheer, de keuze van de klant. Alle schermen onder app/portaal/(app) lezen dit met usePortaal().
 */
interface Portaal {
  ik: Ik;
  /** De klant die je bekijkt: je eigen bedrijf, of voor beheer de gekozen klant. */
  klantId: string | null;
  klantNaam: string;
  isBeheer: boolean;
  kiesKlant: (id: string | null) => void;
  /** Pad naar de API met ?klant= voor beheer. */
  pad: (p: string) => string;
  herlaadIk: () => Promise<void>;
}
const Context = createContext<Portaal | null>(null);
export function usePortaal() {
  const p = useContext(Context);
  if (!p) throw new Error("usePortaal buiten het portaal");
  return p;
}

const KLANT_SLEUTEL = "w3b-portaal-klant";
const MENU: { href: string; label: string; icoon: IcoonNaam }[] = [
  { href: "/portaal", label: "Overzicht", icoon: "overzicht" },
  { href: "/portaal/project", label: "Project", icoon: "project" },
  { href: "/portaal/aanvragen", label: "Aanvragen", icoon: "aanvragen" },
  { href: "/portaal/rapporten", label: "Maandrapporten", icoon: "rapporten" },
  { href: "/portaal/facturen", label: "Facturen", icoon: "facturen" },
  { href: "/portaal/bestanden", label: "Bestanden", icoon: "bestanden" },
  { href: "/portaal/account", label: "Team en account", icoon: "team" },
];

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ik, setIk] = useState<Ik | null>(null);
  const [fout, setFout] = useState<string | null>(null);
  const [gekozen, setGekozen] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const herlaadIk = useCallback(async () => {
    try {
      setIk(await api.get<Ik>("ik"));
    } catch (e) {
      setFout(e instanceof Error ? e.message : "Er ging iets mis.");
    }
  }, []);

  useEffect(() => {
    setGekozen(localStorage.getItem(KLANT_SLEUTEL));
    void herlaadIk();
  }, [herlaadIk]);
  useEffect(() => setMenuOpen(false), [pathname]);

  const waarde = useMemo<Portaal | null>(() => {
    if (!ik) return null;
    const isBeheer = ik.gebruiker.rol === "beheer";
    const klant = isBeheer ? (ik.klanten.find((k) => k.id === gekozen) ?? null) : ik.klant;
    const klantId = klant?.id ?? null;
    return {
      ik,
      klantId,
      klantNaam: klant?.naam ?? "",
      isBeheer,
      kiesKlant: (id) => {
        if (id) localStorage.setItem(KLANT_SLEUTEL, id);
        else localStorage.removeItem(KLANT_SLEUTEL);
        setGekozen(id);
      },
      pad: (p) => metKlant(p, isBeheer ? klantId : null),
      herlaadIk,
    };
  }, [ik, gekozen, herlaadIk]);

  async function uitloggen() {
    await api.post("uitloggen").catch(() => undefined);
    router.replace("/portaal/login");
  }

  if (fout)
    return (
      <div className="pt-app pt-centraal">
        <p className="pt-melding fout">{fout}</p>
      </div>
    );
  if (!waarde)
    return (
      <div className="pt-app pt-centraal">
        <Laden regels={2} />
      </div>
    );

  const { isBeheer, klantId } = waarde;
  const naam = ik!.gebruiker.naam || ik!.gebruiker.email;
  const actief = (href: string) =>
    href === "/portaal" ? pathname === "/portaal" : pathname.startsWith(href);
  const opBeheer = pathname.startsWith("/portaal/beheer");
  // Beheer zonder gekozen klant: enkel de beheerpagina tonen.
  const zonderKlant = isBeheer && !klantId && !opBeheer;

  return (
    <Context.Provider value={waarde}>
      <div className={`pt-app ${menuOpen ? "menu-open" : ""}`}>
        <aside className="pt-zij" aria-label="Portaalmenu">
          <div className="pt-zij-kop">
            <Link href="/portaal" className="pt-logo" aria-label="Klantenportaal, overzicht">
              <img src="/brand/w3bvision-logo-wit.svg" alt="W3BVISION" width={146} height={30} />
            </Link>
            <span className="pt-zij-label">Klantenportaal</span>
            <button
              type="button"
              className="pt-menuknop"
              aria-expanded={menuOpen}
              aria-label="Menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <Icoon naam={menuOpen ? "sluit" : "menu"} />
            </button>
          </div>

          <div className="pt-zij-inhoud">
            {isBeheer ? (
              <label className="pt-klantkeuze">
                <span>Klant</span>
                <select
                  value={klantId ?? ""}
                  onChange={(e) => {
                    waarde.kiesKlant(e.target.value || null);
                    if (opBeheer && e.target.value) router.push("/portaal");
                  }}
                >
                  <option value="">Kies een klant…</option>
                  {ik!.klanten.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.naam}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="pt-bedrijf">
                <span className="pt-bedrijf-naam">{ik!.klant?.naam}</span>
                {ik!.klant?.pakket && <span className="pt-bedrijf-pakket">{ik!.klant.pakket}</span>}
              </div>
            )}

            <nav className="pt-nav">
              {isBeheer && (
                <Link
                  href="/portaal/beheer"
                  className={opBeheer ? "actief" : ""}
                  aria-current={opBeheer ? "page" : undefined}
                >
                  <Icoon naam="beheer" />
                  Beheer
                </Link>
              )}
              {MENU.map((m) => (
                <Link
                  key={m.href}
                  href={m.href}
                  className={`${actief(m.href) && !opBeheer ? "actief" : ""} ${isBeheer && !klantId ? "uit" : ""}`}
                  aria-current={actief(m.href) && !opBeheer ? "page" : undefined}
                >
                  <Icoon naam={m.icoon} />
                  {m.label}
                </Link>
              ))}
            </nav>

            <div className="pt-zij-voet">
              <div className="pt-ik">
                {isBeheer ? (
                  <TeamAvatar />
                ) : (
                  <span className="pt-avatar" aria-hidden="true">
                    {naam.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="pt-ik-tekst">
                  <span className="pt-ik-naam">{naam}</span>
                  <span className="pt-ik-rol">{isBeheer ? "W3BVISION" : ik!.gebruiker.email}</span>
                </span>
              </div>
              <button type="button" className="pt-uit" onClick={uitloggen}>
                <Icoon naam="uit" />
                Uitloggen
              </button>
              <a href="/" className="pt-terugsite">
                Naar w3bvision
              </a>
            </div>
          </div>
        </aside>

        <div className="pt-hoofd" role="main" id="main-content">
          {isBeheer && klantId && !opBeheer && (
            <div className="pt-beheerbalk">
              <Icoon naam="oog" />
              Je bekijkt het portaal van <strong>{waarde.klantNaam}</strong> zoals de klant het
              ziet, met beheerknoppen erbij.
            </div>
          )}
          {zonderKlant ? (
            <div className="pt-inhoud">
              <div className="pt-kaart pt-kies">
                <p>Kies links een klant, of ga naar Beheer om er een toe te voegen.</p>
                <Link href="/portaal/beheer" className="pt-knop primair">
                  <span>Naar beheer</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="pt-inhoud">{children}</div>
          )}
        </div>
        <BewaardMelding />
      </div>
    </Context.Provider>
  );
}
