"use client";

import { useState, type FormEvent } from "react";
import { FACTUUR_STATUSSEN, type Factuur } from "@/lib/portaal/types";
import { api, bestandUrl, useData } from "./api";
import { usePortaal } from "./Shell";
import {
  Badge,
  Icoon,
  Kaart,
  Knop,
  KopieerKnop,
  Laden,
  Leeg,
  Melding,
  PaginaKop,
  Veld,
  datumKort,
  euro,
  statusTekst,
  meldBewaard,
  meldFout,
} from "./ui";

export function Facturen() {
  const { pad, isBeheer, klantId, ik } = usePortaal();
  const { data, fout, laden, herlaad } = useData<{ facturen: Factuur[]; billit?: boolean }>(
    pad("facturen"),
  );
  const [nieuw, setNieuw] = useState(false);
  const [betaal, setBetaal] = useState<Factuur | null>(null);
  const lijst = data?.facturen ?? [];
  const open = lijst.filter((f) => f.status === "open");
  const teBetalen = open.reduce((s, f) => s + f.bedrag, 0);
  const ditJaar = String(new Date().getFullYear());
  const betaaldDitJaar = lijst
    .filter((f) => f.status === "betaald" && f.datum.startsWith(ditJaar))
    .reduce((s, f) => s + f.bedrag, 0);
  const klant = isBeheer ? klantId : null;

  return (
    <>
      <PaginaKop
        titel="Facturen"
        tekst="Al je facturen op één plek, met wat er nog open staat."
        acties={
          isBeheer && (
            <Knop icoon="plus" onClick={() => setNieuw((n) => !n)}>
              Factuur toevoegen
            </Knop>
          )
        }
      />
      {isBeheer && data?.billit && (
        <p className="pt-zacht pt-billit-uitleg">
          Facturen die je in Billit verstuurt, komen hier vanzelf bij, met de pdf en de
          betaalstatus. Een nieuwe Billit-klant koppel je één keer in Beheer.
        </p>
      )}
      {isBeheer && nieuw && <NieuweFactuur klaar={() => (setNieuw(false), void herlaad())} />}
      {fout && <Melding>{fout}</Melding>}
      {laden && !data && <Laden regels={4} />}
      {data && (
        <>
          <div className="pt-tegels">
            <div className="pt-tegel">
              <span className="pt-tegel-label">Te betalen</span>
              <span className="pt-tegel-waarde">{euro(teBetalen)}</span>
              <span className="pt-zacht">
                {open.length === 1 ? "1 factuur" : `${open.length} facturen`}
              </span>
            </div>
            <div className="pt-tegel">
              <span className="pt-tegel-label">Betaald in {ditJaar}</span>
              <span className="pt-tegel-waarde">{euro(betaaldDitJaar)}</span>
              <span className="pt-zacht">
                {(() => {
                  const n = lijst.filter(
                    (f) => f.status === "betaald" && f.datum.startsWith(ditJaar),
                  ).length;
                  return n === 1 ? "1 factuur" : `${n} facturen`;
                })()}
              </span>
            </div>
            <div className="pt-tegel">
              <span className="pt-tegel-label">Volgende vervaldag</span>
              <span className="pt-tegel-waarde">
                {datumKort(
                  open
                    .map((f) => f.vervaldag)
                    .filter(Boolean)
                    .sort()[0] ?? null,
                )}
              </span>
              <span className="pt-zacht">
                {open.some((f) => f.vervallen)
                  ? "Er is een factuur vervallen"
                  : "Alles binnen de termijn"}
              </span>
            </div>
          </div>

          {betaal && (
            <Kaart
              titel={`Factuur ${betaal.nummer} betalen`}
              className="pt-betaalkaart"
              actie={
                <button
                  type="button"
                  className="pt-ikoonknop"
                  aria-label="Sluiten"
                  onClick={() => setBetaal(null)}
                >
                  <Icoon naam="sluit" />
                </button>
              }
            >
              {ik.betaling ? (
                <dl className="pt-betaal">
                  <div>
                    <dt>Bedrag</dt>
                    <dd>
                      {euro(betaal.bedrag)}
                      <KopieerKnop
                        waarde={(betaal.bedrag / 100).toFixed(2).replace(".", ",")}
                        label="Bedrag"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>Rekeningnummer</dt>
                    <dd>
                      {ik.betaling.iban}
                      <KopieerKnop
                        waarde={ik.betaling.iban.replace(/\s/g, "")}
                        label="Rekeningnummer"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>Begunstigde</dt>
                    <dd>{ik.betaling.begunstigde}</dd>
                  </div>
                  <div>
                    <dt>Mededeling</dt>
                    <dd>
                      {betaal.mededeling || `Factuur ${betaal.nummer}`}
                      <KopieerKnop
                        waarde={betaal.mededeling || `Factuur ${betaal.nummer}`}
                        label="Mededeling"
                      />
                    </dd>
                  </div>
                </dl>
              ) : (
                <p>
                  De betaalgegevens staan op de factuur zelf.{" "}
                  {betaal.bestandId && (
                    <a
                      className="pt-link"
                      href={bestandUrl(betaal.bestandId, true, klant)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Factuur openen
                    </a>
                  )}
                </p>
              )}
              <p className="pt-zacht">
                Betaald? Dan zetten we de factuur hier op betaald zodra het bedrag binnen is.
              </p>
            </Kaart>
          )}

          <Kaart className="pt-tabelkaart">
            {lijst.length ? (
              <div className="pt-tabel-scroll">
                <table className="pt-tabel">
                  <thead>
                    <tr>
                      <th scope="col">Nummer</th>
                      <th scope="col">Omschrijving</th>
                      <th scope="col">Datum</th>
                      <th scope="col">Vervaldag</th>
                      <th scope="col" className="rechts">
                        Bedrag
                      </th>
                      <th scope="col">Status</th>
                      <th scope="col">
                        <span className="sr-only">Acties</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {lijst.map((f) => (
                      <tr key={f.id}>
                        <td className="pt-mono">{f.nummer}</td>
                        <td>{f.omschrijving ?? "–"}</td>
                        <td>{datumKort(f.datum)}</td>
                        <td>{f.status === "open" ? datumKort(f.vervaldag) : "–"}</td>
                        <td className="rechts pt-mono">{euro(f.bedrag)}</td>
                        <td>
                          {isBeheer && !f.uitBillit ? (
                            <select
                              className="pt-select-klein"
                              value={f.status}
                              aria-label={`Status van factuur ${f.nummer}`}
                              onChange={async (e) => {
                                try {
                                  await api.patch(pad(`facturen/${f.id}`), {
                                    status: e.target.value,
                                  });
                                  await herlaad();
                                  meldBewaard();
                                } catch (err) {
                                  meldFout(err instanceof Error ? err.message : undefined);
                                }
                              }}
                            >
                              {FACTUUR_STATUSSEN.map((s) => (
                                <option key={s} value={s}>
                                  {statusTekst(s)}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <Badge waarde={f.vervallen ? "vervallen" : f.status} />
                          )}
                          {isBeheer && !f.uitBillit && f.vervallen && <Badge waarde="vervallen" />}
                          {isBeheer && f.uitBillit && (
                            <span
                              className="pt-billit-label"
                              title="Pas deze factuur aan in Billit"
                            >
                              Billit
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="pt-rij-acties">
                            {f.status === "open" && !isBeheer && (
                              <button
                                type="button"
                                className="pt-link"
                                onClick={() => setBetaal(f)}
                              >
                                Betalen
                              </button>
                            )}
                            {f.bestandId && (
                              <a
                                className="pt-ikoonknop"
                                href={bestandUrl(f.bestandId, false, klant)}
                                aria-label={`Factuur ${f.nummer} downloaden`}
                                title="Pdf downloaden"
                              >
                                <Icoon naam="download" />
                              </a>
                            )}
                            {isBeheer && !f.uitBillit && (
                              <button
                                type="button"
                                className="pt-ikoonknop"
                                aria-label={`Factuur ${f.nummer} verwijderen`}
                                onClick={async () => {
                                  if (confirm(`Factuur ${f.nummer} verwijderen?`)) {
                                    await api.del(pad(`facturen/${f.id}`));
                                    void herlaad();
                                  }
                                }}
                              >
                                <Icoon naam="prullenbak" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Leeg
                icoon="facturen"
                titel="Nog geen facturen"
                tekst="Zodra we een factuur sturen, vind je die hier terug."
              />
            )}
          </Kaart>
        </>
      )}
    </>
  );
}

function NieuweFactuur({ klaar }: { klaar: () => void }) {
  const { pad } = usePortaal();
  const vandaag = new Date().toISOString().slice(0, 10);
  const binnen30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  const [v, setV] = useState({
    nummer: "",
    omschrijving: "",
    bedrag: "",
    datum: vandaag,
    vervaldag: binnen30,
    mededeling: "",
  });
  const [pdf, setPdf] = useState<File | null>(null);
  const [melden, setMelden] = useState(true);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);

  async function bewaar(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    const form = new FormData();
    Object.entries(v).forEach(([k, w]) => form.set(k, w));
    form.set("melden", melden ? "1" : "0");
    if (pdf) form.set("pdf", pdf);
    try {
      await api.upload(pad("facturen"), form);
      klaar();
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }

  return (
    <Kaart titel="Factuur toevoegen" className="pt-formkaart">
      <form className="pt-form" onSubmit={bewaar}>
        <div className="pt-form-rij">
          <Veld label="Factuurnummer">
            <input
              required
              value={v.nummer}
              onChange={(e) => setV({ ...v, nummer: e.target.value })}
              placeholder="2026-015"
            />
          </Veld>
          <Veld label="Bedrag incl. btw (€)">
            <input
              required
              inputMode="decimal"
              value={v.bedrag}
              onChange={(e) => setV({ ...v, bedrag: e.target.value })}
              placeholder="1.250,00"
            />
          </Veld>
        </div>
        <Veld label="Omschrijving">
          <input
            value={v.omschrijving}
            onChange={(e) => setV({ ...v, omschrijving: e.target.value })}
            placeholder="Voorschot website"
          />
        </Veld>
        <div className="pt-form-rij">
          <Veld label="Factuurdatum">
            <input
              type="date"
              required
              value={v.datum}
              onChange={(e) => setV({ ...v, datum: e.target.value })}
            />
          </Veld>
          <Veld label="Vervaldag">
            <input
              type="date"
              value={v.vervaldag}
              onChange={(e) => setV({ ...v, vervaldag: e.target.value })}
            />
          </Veld>
        </div>
        <Veld
          label="Gestructureerde mededeling"
          hint="Laat leeg om het factuurnummer te gebruiken."
        >
          <input
            value={v.mededeling}
            onChange={(e) => setV({ ...v, mededeling: e.target.value })}
            placeholder="+++000/0000/00000+++"
          />
        </Veld>
        <Veld label="Pdf van de factuur">
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setPdf(e.target.files?.[0] ?? null)}
          />
        </Veld>
        <label className="pt-vink">
          <input type="checkbox" checked={melden} onChange={(e) => setMelden(e.target.checked)} />
          Klant een mail sturen
        </label>
        {fout && <Melding>{fout}</Melding>}
        <Knop type="submit" bezig={bezig}>
          Factuur bewaren
        </Knop>
      </form>
    </Kaart>
  );
}
