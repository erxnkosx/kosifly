"use client";

import { useState } from "react";
import type { BeheerKlant, BillitPartij, BillitStatus } from "@/lib/portaal/types";
import { api, useData } from "./api";
import { Kaart, Knop, Laden, Melding, meldBewaard, meldFout, relatief } from "./ui";

/*
 * Facturen uit Billit (lib/portaal/billit.ts). Je verstuurt facturen in Billit; het portaal zet ze bij de juiste
 * klant, met de pdf en de betaalstatus. Een Billit-klant koppel je hier één keer aan een portaalklant.
 */

const aantal = (n: number, een: string, meer: string) => `${n} ${n === 1 ? een : meer}`;

export function Billit({ klanten }: { klanten: BeheerKlant[] }) {
  const status = useData<BillitStatus>("beheer/billit");
  const [bezig, setBezig] = useState<string | null>(null);
  const [fout, setFout] = useState<string | null>(null);
  const [keuzes, setKeuzes] = useState<Record<string, string>>({});
  const s = status.data;
  const actief = klanten.filter((k) => k.actief);

  async function doe(sleutel: string, actie: () => Promise<string>) {
    setBezig(sleutel);
    setFout(null);
    try {
      const tekst = await actie();
      await status.herlaad();
      meldBewaard(tekst);
    } catch (err) {
      const bericht = err instanceof Error ? err.message : "Er ging iets mis.";
      setFout(bericht);
      meldFout(bericht);
    } finally {
      setBezig(null);
    }
  }

  const ophalen = () =>
    doe("ophalen", async () => {
      const uit = await api.post<{ nieuw: number; bijgewerkt: number }>(
        "beheer/billit/ophalen",
        {},
      );
      return uit.nieuw || uit.bijgewerkt
        ? `${aantal(uit.nieuw, "nieuwe factuur", "nieuwe facturen")}, ${uit.bijgewerkt} bijgewerkt`
        : "Alles is bij";
    });

  const koppel = (p: BillitPartij, klantId: string) =>
    doe(p.partyId, async () => {
      const uit = await api.post<{ sync: { nieuw: number } }>(
        `beheer/billit/partijen/${encodeURIComponent(p.partyId)}`,
        { klantId },
      );
      return `Gekoppeld, ${aantal(uit.sync.nieuw, "factuur", "facturen")} binnengehaald`;
    });

  const ontkoppel = (p: BillitPartij) => {
    if (
      !confirm(
        `${p.naam} ontkoppelen? Zijn facturen verdwijnen uit het portaal van ${p.klant}. In Billit blijven ze.`,
      )
    )
      return;
    void doe(p.partyId, async () => {
      await api.post(`beheer/billit/partijen/${encodeURIComponent(p.partyId)}`, {});
      return "Ontkoppeld";
    });
  };

  const negeer = (p: BillitPartij, waarde: boolean) =>
    doe(p.partyId, async () => {
      await api.post(`beheer/billit/partijen/${encodeURIComponent(p.partyId)}`, {
        negeer: waarde,
      });
      return waarde ? "Komt niet in het portaal" : "Terug in de lijst";
    });

  const automatisch = (aan: boolean) =>
    doe("automatisch", async () => {
      await api.post("beheer/billit/automatisch", { aan });
      return aan ? "Automatisch bijwerken staat aan" : "Automatisch bijwerken staat uit";
    });

  if (!s)
    return (
      <Kaart titel="Billit" className="pt-vol">
        {status.fout ? <Melding>{status.fout}</Melding> : <Laden regels={2} />}
      </Kaart>
    );

  if (!s.aan)
    return (
      <Kaart titel="Billit" className="pt-vol">
        <p className="pt-zacht">
          Facturen die je in Billit verstuurt, kunnen hier vanzelf bij de juiste klant verschijnen,
          met de pdf en de betaalstatus. Zet daarvoor in Cloudflare het geheim{" "}
          <code>BILLIT_API_KEY</code> (zie het LEESMIJ van het portaal).
        </p>
      </Kaart>
    );

  const partijen = s.partijen ?? [];
  const teKoppelen = partijen.filter((p) => !p.klantId && !p.genegeerd);
  const gekoppeld = partijen.filter((p) => p.klantId);
  const genegeerd = partijen.filter((p) => !p.klantId && p.genegeerd);
  const klantNaam = (id: string | null) => actief.find((k) => k.id === id)?.naam ?? null;

  return (
    <Kaart
      titel="Billit"
      className="pt-billit pt-vol"
      actie={
        <Knop
          soort="secundair"
          icoon="download"
          bezig={bezig === "ophalen"}
          disabled={!!s.verbindingsfout}
          onClick={() => void ophalen()}
        >
          Nu ophalen
        </Knop>
      }
    >
      <div className="pt-form">
        <p className="pt-zacht">
          {s.bedrijf ? (
            <>
              Verbonden met <strong>{s.bedrijf}</strong>
              {s.omgeving !== "productie" && " (testomgeving)"}.{" "}
            </>
          ) : null}
          {s.sync?.wanneer
            ? `Laatst opgehaald ${relatief(s.sync.wanneer)}.`
            : "Nog niet opgehaald."}{" "}
          Verstuurde facturen komen bij de klant in het portaal; Billit verstuurt ze zelf, het
          portaal mailt niets.
        </p>
        {s.verbindingsfout && <Melding>{s.verbindingsfout}</Melding>}
        {s.sync?.fout && !s.verbindingsfout && <Melding>{s.sync.fout}</Melding>}
        {fout && <Melding>{fout}</Melding>}

        <div className="pt-billit-auto">
          <span className="pt-rij-hoofd">
            <span className="pt-lijst-titel">
              Automatisch bijwerken: {s.automatisch ? "aan" : "uit"}
            </span>
            <span className="pt-zacht">
              {s.automatisch
                ? "Billit meldt nieuwe facturen en betalingen meteen."
                : "Zonder melding van Billit kijkt het portaal hoogstens om het half uur, als iemand Facturen of Beheer opent."}
            </span>
          </span>
          <Knop
            soort="secundair"
            bezig={bezig === "automatisch"}
            disabled={!!s.verbindingsfout}
            onClick={() => void automatisch(!s.automatisch)}
          >
            {s.automatisch ? "Uitzetten" : "Aanzetten"}
          </Knop>
        </div>

        {teKoppelen.length > 0 && (
          <section className="pt-billit-groep">
            <h3>Billit-klanten om te koppelen</h3>
            <p className="pt-zacht">
              Kies bij wie hun facturen horen. Daarna gaat het vanzelf; zonder koppeling komt er
              niets in het portaal.
            </p>
            <ul className="pt-team">
              {teKoppelen.map((p) => {
                const gekozen = keuzes[p.partyId] ?? p.voorstel ?? "";
                return (
                  <li key={p.partyId} className="pt-billit-rij">
                    <span className="pt-rij-hoofd">
                      <span className="pt-lijst-titel">{p.naam}</span>
                      <span className="pt-zacht">
                        {[
                          p.btw,
                          p.email,
                          p.wachtend
                            ? aantal(p.wachtend, "factuur wacht", "facturen wachten")
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      {p.voorstel && klantNaam(p.voorstel) && (
                        <span className="pt-zacht">Lijkt op {klantNaam(p.voorstel)}</span>
                      )}
                    </span>
                    <span className="pt-billit-acties">
                      <select
                        className="pt-select-klein"
                        aria-label={`Portaalklant voor ${p.naam}`}
                        value={gekozen}
                        onChange={(e) => setKeuzes({ ...keuzes, [p.partyId]: e.target.value })}
                      >
                        <option value="">Kies een klant…</option>
                        {actief.map((k) => (
                          <option key={k.id} value={k.id}>
                            {k.naam}
                          </option>
                        ))}
                      </select>
                      <Knop
                        bezig={bezig === p.partyId}
                        disabled={!gekozen}
                        onClick={() => void koppel(p, gekozen)}
                      >
                        Koppelen
                      </Knop>
                      <button
                        type="button"
                        className="pt-link"
                        onClick={() => void negeer(p, true)}
                      >
                        Niet in het portaal
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {gekoppeld.length > 0 && (
          <section className="pt-billit-groep">
            <h3>Gekoppeld</h3>
            <ul className="pt-team">
              {gekoppeld.map((p) => (
                <li key={p.partyId}>
                  <span className="pt-rij-hoofd">
                    <span className="pt-lijst-titel">
                      {p.naam} → {p.klant ?? "onbekende klant"}
                    </span>
                    <span className="pt-zacht">
                      {aantal(p.facturen, "factuur", "facturen")} in het portaal
                    </span>
                  </span>
                  <button
                    type="button"
                    className="pt-link"
                    disabled={bezig === p.partyId}
                    onClick={() => ontkoppel(p)}
                  >
                    Ontkoppelen
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!partijen.length && !s.verbindingsfout && (
          <p className="pt-zacht">
            Nog geen verstuurde facturen gevonden. Verstuur er een in Billit en klik op Nu ophalen.
          </p>
        )}

        {genegeerd.length > 0 && (
          <details className="pt-billit-groep">
            <summary>
              {aantal(genegeerd.length, "Billit-klant staat", "Billit-klanten staan")} niet in het
              portaal
            </summary>
            <ul className="pt-team">
              {genegeerd.map((p) => (
                <li key={p.partyId}>
                  <span className="pt-rij-hoofd">
                    <span className="pt-lijst-titel">{p.naam}</span>
                    {p.email && <span className="pt-zacht">{p.email}</span>}
                  </span>
                  <button
                    type="button"
                    className="pt-link"
                    disabled={bezig === p.partyId}
                    onClick={() => void negeer(p, false)}
                  >
                    Toch koppelen
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </Kaart>
  );
}
