"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Koppeling } from "@/lib/portaal/types";
import { api, useData } from "./api";
import { Kaart, Knop, Laden, Melding, Veld, meldBewaard, relatief } from "./ui";

/*
 * Het rapportscript (scripts/maandrapport.mjs) op de computer van W3BVISION koppelen, zoals inloggen op een tv:
 * het script toont een code en een link, beheer keurt hier goed. De sleutel die het script dan krijgt, mag enkel
 * conceptrapporten klaarzetten en de namen en websites van de klanten lezen.
 */

/** Verschijnt bovenaan Beheer als de link uit de terminal (?koppel=CODE) geopend wordt. */
export function KoppelVerzoek({ gekoppeld }: { gekoppeld: () => void }) {
  const zoek = useSearchParams();
  const router = useRouter();
  const code = zoek.get("koppel");
  const info = useData<{ code: string; naam: string; aangemaakt: string }>(
    code ? `beheer/koppelingen/${encodeURIComponent(code)}` : null,
  );
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  if (!code) return null;
  const sluit = () => router.replace("/portaal/beheer");

  async function keurGoed() {
    setBezig(true);
    setFout(null);
    try {
      await api.post("beheer/koppelingen", { code });
      meldBewaard("Rapportscript gekoppeld");
      gekoppeld();
      sluit();
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }

  return (
    <Kaart titel="Rapportscript koppelen" className="pt-koppelverzoek">
      {info.laden && !info.data && !info.fout && <Laden regels={2} />}
      {info.fout && (
        <>
          <Melding>{info.fout}</Melding>
          <div className="pt-knoppen">
            <Knop soort="secundair" onClick={sluit}>
              Sluiten
            </Knop>
          </div>
        </>
      )}
      {info.data && (
        <div className="pt-form">
          <p>
            Het rapportscript op <strong>{info.data.naam}</strong> vraagt toegang met de code{" "}
            <strong className="pt-mono">{info.data.code}</strong>.
          </p>
          <p className="pt-zacht">
            Keur dit enkel goed als je net zelf <code>npm run rapport -- portaal-koppel</code>{" "}
            startte en dezelfde code in je terminal ziet. Het script mag dan conceptrapporten
            klaarzetten en de namen en websites van je klanten lezen. Publiceren of iets naar een
            klant sturen kan het niet; dat doe jij.
          </p>
          {fout && <Melding>{fout}</Melding>}
          <div className="pt-knoppen">
            <Knop icoon="check" bezig={bezig} onClick={() => void keurGoed()}>
              Toestaan
            </Knop>
            <Knop soort="secundair" onClick={sluit}>
              Niet toestaan
            </Knop>
          </div>
        </div>
      )}
    </Kaart>
  );
}

/** Welke computers gekoppeld zijn, met Ontkoppelen; een code kan je hier ook intypen. */
export function Rapportscript() {
  const router = useRouter();
  const lijst = useData<{ koppelingen: Koppeling[] }>("beheer/koppelingen");
  const [code, setCode] = useState("");
  const [fout, setFout] = useState<string | null>(null);

  function koppel(e: FormEvent) {
    e.preventDefault();
    const schoon = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (schoon.length !== 8) {
      setFout("Typ de code van acht tekens uit je terminal, bv. ABCD-EFGH.");
      return;
    }
    setFout(null);
    setCode("");
    router.push(`/portaal/beheer?koppel=${schoon.slice(0, 4)}-${schoon.slice(4)}`);
    window.scrollTo({ top: 0 });
  }

  async function ontkoppel(k: Koppeling) {
    if (!confirm(`${k.naam} ontkoppelen? Het script kan dan geen rapporten meer klaarzetten.`))
      return;
    try {
      await api.del(`beheer/koppelingen/${k.id}`);
      await lijst.herlaad();
      meldBewaard("Ontkoppeld");
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    }
  }

  return (
    <Kaart titel="Rapportscript">
      <div className="pt-form">
        <p className="pt-zacht">
          Het script op je computer haalt elke maand de cijfers uit Google en zet ze hier klaar als
          concept. Koppelen doe je één keer met <code>npm run rapport -- portaal-koppel</code>.
        </p>
        {lijst.fout && <Melding>{lijst.fout}</Melding>}
        {lijst.laden && !lijst.data && <Laden regels={2} />}
        {lijst.data &&
          (lijst.data.koppelingen.length ? (
            <ul className="pt-team">
              {lijst.data.koppelingen.map((k) => (
                <li key={k.id}>
                  <span className="pt-rij-hoofd">
                    <span className="pt-lijst-titel">{k.naam}</span>
                    <span className="pt-zacht">
                      {k.wacht
                        ? "Goedgekeurd, het script haalt nu zijn sleutel op"
                        : `Gekoppeld ${relatief(k.aangemaakt)} · ${
                            k.laatstGebruikt
                              ? `laatst gebruikt ${relatief(k.laatstGebruikt)}`
                              : "nog niet gebruikt"
                          }`}
                    </span>
                  </span>
                  <button type="button" className="pt-link gevaar" onClick={() => void ontkoppel(k)}>
                    Ontkoppelen
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>Nog geen script gekoppeld.</p>
          ))}
        <form className="pt-koppelcode" onSubmit={koppel}>
          <Veld label="Code uit je terminal">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ABCD-EFGH"
              autoComplete="off"
              spellCheck={false}
              maxLength={12}
            />
          </Veld>
          <Knop type="submit" soort="secundair">
            Koppelen
          </Knop>
        </form>
        {fout && <Melding>{fout}</Melding>}
      </div>
    </Kaart>
  );
}
