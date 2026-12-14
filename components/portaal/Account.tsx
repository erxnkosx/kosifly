"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Lid } from "@/lib/portaal/types";
import { api, useData } from "./api";
import { Beveiliging } from "./Beveiliging";
import { usePortaal } from "./Shell";
import {
  Badge,
  Icoon,
  Kaart,
  Knop,
  Laden,
  Melding,
  PaginaKop,
  Veld,
  meldBewaard,
  meldFout,
  relatief,
} from "./ui";

export function Account() {
  const { ik, pad, isBeheer, herlaadIk } = usePortaal();
  const team = useData<{ leden: Lid[]; magBeheren: boolean }>(pad("team"));
  const [naam, setNaam] = useState(ik.gebruiker.naam ?? "");
  const [meldingen, setMeldingen] = useState(ik.gebruiker.meldingen);
  const [bewaard, setBewaard] = useState<string | null>(null);
  const [nieuw, setNieuw] = useState({ naam: "", email: "", rol: "lid" });
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const [uitnodigen, setUitnodigen] = useState<string | null>(null);

  useEffect(() => {
    setNaam(ik.gebruiker.naam ?? "");
    setMeldingen(ik.gebruiker.meldingen);
  }, [ik]);

  async function bewaarIk(e: FormEvent) {
    e.preventDefault();
    setBewaard(null);
    await api.patch("ik", { naam, meldingen });
    await herlaadIk();
    setBewaard("Bewaard.");
  }

  async function nodigUit(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    try {
      await api.post(pad("team"), { ...nieuw, uitnodigen: true });
      setNieuw({ naam: "", email: "", rol: "lid" });
      await team.herlaad();
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }

  async function nodigOpnieuwUit(lid: Lid) {
    setUitnodigen(lid.id);
    try {
      await api.post(pad(`team/${lid.id}/uitnodiging`), {});
      meldBewaard(`Uitnodiging gestuurd naar ${lid.email}`);
    } catch (err) {
      meldFout(err instanceof Error ? err.message : "De uitnodiging is niet verstuurd.");
    } finally {
      setUitnodigen(null);
    }
  }

  return (
    <>
      <PaginaKop
        titel="Team en account"
        tekst="Wie toegang heeft tot het portaal en hoe we je op de hoogte houden."
      />
      <div className="pt-raster">
        <div className="pt-breed pt-stapel">
          <Kaart titel="Team">
            {team.fout && <Melding>{team.fout}</Melding>}
            {team.laden && !team.data && <Laden regels={3} />}
            {team.data && (
              <ul className="pt-team">
                {team.data.leden.map((l) => (
                  <li key={l.id}>
                    <span className="pt-avatar" aria-hidden="true">
                      {(l.naam || l.email).charAt(0).toUpperCase()}
                    </span>
                    <span className="pt-rij-hoofd">
                      <span className="pt-lijst-titel">
                        {l.naam || l.email}
                        {l.id === ik.gebruiker.id && <span className="pt-zacht"> (jij)</span>}
                      </span>
                      <span className="pt-zacht">
                        {l.naam ? `${l.email} · ` : ""}
                        {l.laatstIngelogd
                          ? `laatst ingelogd ${relatief(l.laatstIngelogd)}`
                          : "nog niet ingelogd"}
                      </span>
                      {team.data!.magBeheren &&
                        l.id !== ik.gebruiker.id &&
                        !l.laatstIngelogd && (
                          <button
                            type="button"
                            className="pt-link pt-team-uitnodig"
                            disabled={uitnodigen === l.id}
                            onClick={() => nodigOpnieuwUit(l)}
                          >
                            {uitnodigen === l.id ? "Bezig met sturen…" : "Uitnodiging opnieuw sturen"}
                          </button>
                        )}
                    </span>
                    <Badge waarde={l.rol} />
                    {team.data!.magBeheren && l.id !== ik.gebruiker.id && (
                      <button
                        type="button"
                        className="pt-ikoonknop"
                        aria-label={`Toegang van ${l.naam || l.email} intrekken`}
                        title="Toegang intrekken"
                        onClick={async () => {
                          if (!confirm(`Toegang van ${l.naam || l.email} intrekken?`)) return;
                          try {
                            await api.del(pad(`team/${l.id}`));
                            await team.herlaad();
                          } catch (err) {
                            setFout(err instanceof Error ? err.message : "Er ging iets mis.");
                          }
                        }}
                      >
                        <Icoon naam="prullenbak" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {team.data?.magBeheren ? (
              <form className="pt-form pt-uitnodigen" onSubmit={nodigUit}>
                <p className="pt-veld-label">Collega uitnodigen</p>
                <div className="pt-form-rij drie">
                  <input
                    aria-label="Naam"
                    placeholder="Naam"
                    value={nieuw.naam}
                    onChange={(e) => setNieuw({ ...nieuw, naam: e.target.value })}
                  />
                  <input
                    aria-label="E-mailadres"
                    type="email"
                    required
                    placeholder="naam@bedrijf.be"
                    value={nieuw.email}
                    onChange={(e) => setNieuw({ ...nieuw, email: e.target.value })}
                  />
                  <select
                    aria-label="Rol"
                    value={nieuw.rol}
                    onChange={(e) => setNieuw({ ...nieuw, rol: e.target.value })}
                  >
                    <option value="lid">Collega</option>
                    <option value="eigenaar">Eigenaar (mag team beheren)</option>
                  </select>
                </div>
                {fout && <Melding>{fout}</Melding>}
                <Knop type="submit" icoon="mail" bezig={bezig}>
                  Uitnodiging sturen
                </Knop>
              </form>
            ) : (
              <p className="pt-zacht">
                Een collega toevoegen? Vraag het aan de eigenaar van jullie account.
              </p>
            )}
          </Kaart>
        </div>
        <div className="pt-stapel">
          <Kaart titel="Jouw gegevens">
            <form className="pt-form" onSubmit={bewaarIk}>
              <Veld label="Naam">
                <input
                  value={naam}
                  onChange={(e) => setNaam(e.target.value)}
                  placeholder="Voor- en achternaam"
                />
              </Veld>
              <Veld label="E-mailadres" hint="Hiermee log je in. Een ander adres? Mail ons even.">
                <input value={ik.gebruiker.email} disabled />
              </Veld>
              {isBeheer ? (
                <p className="pt-zacht">
                  Meldingen van klanten gaan naar het teamadres (MAIL_TO, anders info@w3bvision.be).
                </p>
              ) : (
                <label className="pt-vink">
                  <input
                    type="checkbox"
                    checked={meldingen}
                    onChange={(e) => setMeldingen(e.target.checked)}
                  />
                  Mails bij updates, antwoorden, rapporten en facturen
                </label>
              )}
              {bewaard && <Melding soort="ok">{bewaard}</Melding>}
              <Knop type="submit" soort="secundair">
                Bewaren
              </Knop>
            </form>
          </Kaart>
          {/* Beheer vindt zijn eigen beveiliging bij Beheer. */}
          {!isBeheer && <Beveiliging />}
          <Kaart titel="Hulp nodig?">
            <p className="pt-zacht">Liever even bellen of mailen? Dat kan altijd.</p>
            <a className="pt-link" href="mailto:info@w3bvision.be">
              info@w3bvision.be
            </a>
          </Kaart>
        </div>
      </div>
    </>
  );
}
