"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Aanvraag, BeheerKlant, RapportConcept } from "@/lib/portaal/types";
import { api, useData } from "./api";
import { LEGE_KEUZE } from "@/lib/portaal/pakket";
import { Beveiliging } from "./Beveiliging";
import { Billit } from "./Billit";
import { PakketKiezer } from "./PakketKiezer";
import { KoppelVerzoek, Rapportscript } from "./Rapportscript";
import { usePortaal } from "./Shell";
import {
  Badge,
  Icoon,
  Kaart,
  Knop,
  Laden,
  Leeg,
  Melding,
  PaginaKop,
  Veld,
  datumTijd,
  euro,
  maandNaam,
  relatief,
  statusTekst,
} from "./ui";

/** Alleen voor W3BVISION: klanten beheren en alle open aanvragen in één inbox. */
export function Beheer() {
  const { ik, isBeheer, kiesKlant, herlaadIk } = usePortaal();
  const router = useRouter();
  const klanten = useData<{ klanten: BeheerKlant[] }>(isBeheer ? "beheer/klanten" : null);
  const inbox = useData<{ aanvragen: Aanvraag[]; concepten: RapportConcept[] }>(
    isBeheer ? "beheer/inbox" : null,
  );
  const [nieuw, setNieuw] = useState(false);
  const [koppelVersie, setKoppelVersie] = useState(0);
  const [bewerk, setBewerk] = useState<BeheerKlant | null>(null);

  if (!isBeheer) return <Melding>Deze pagina is enkel voor W3BVISION.</Melding>;

  const open = (id: string, pad = "/portaal") => {
    kiesKlant(id);
    router.push(pad);
  };
  const lijst = klanten.data?.klanten ?? [];
  const actief = lijst.filter((k) => k.actief);

  return (
    <>
      <PaginaKop
        titel="Beheer"
        tekst="Je klanten, hun portaal en alle open aanvragen."
        acties={
          <Knop icoon="plus" onClick={() => setNieuw((n) => !n)}>
            Nieuwe klant
          </Knop>
        }
      />
      <KoppelVerzoek gekoppeld={() => setKoppelVersie((v) => v + 1)} />
      {isBeheer && !ik.tweestaps && (
        <div className="pt-melding-balk" role="status">
          <span>
            <strong>Beveilig je beheeraccount.</strong> Zet tweestapsverificatie aan: dan is je
            mailbox alleen niet genoeg om bij je klanten te komen.
          </span>
          <a href="#beveiliging" className="pt-knop secundair">
            Instellen
          </a>
        </div>
      )}
      {nieuw && (
        <NieuweKlant
          klaar={async (id) => {
            setNieuw(false);
            await Promise.all([klanten.herlaad(), herlaadIk()]);
            if (id) open(id);
          }}
        />
      )}
      {bewerk && (
        <BewerkKlant
          k={bewerk}
          klaar={async () => {
            setBewerk(null);
            await Promise.all([klanten.herlaad(), herlaadIk()]);
          }}
        />
      )}

      <div className="pt-tegels">
        <div className="pt-tegel">
          <span className="pt-tegel-label">Actieve klanten</span>
          <span className="pt-tegel-waarde">{actief.length}</span>
          <span className="pt-zacht">{lijst.length - actief.length} gearchiveerd</span>
        </div>
        <div className="pt-tegel">
          <span className="pt-tegel-label">Open aanvragen</span>
          <span className="pt-tegel-waarde">{inbox.data?.aanvragen.length ?? "–"}</span>
          <span className="pt-zacht">
            {inbox.data?.aanvragen.filter((a) => a.status === "nieuw").length ?? 0} nieuw
          </span>
        </div>
        <div className="pt-tegel">
          <span className="pt-tegel-label">Openstaande facturen</span>
          <span className="pt-tegel-waarde">
            {euro(lijst.reduce((s, k) => s + k.openBedrag, 0))}
          </span>
          <span className="pt-zacht">
            {(() => {
              const n = lijst.reduce((s, k) => s + k.openFacturen, 0);
              return n === 1 ? "1 factuur" : `${n} facturen`;
            })()}
          </span>
        </div>
      </div>

      <div className="pt-raster">
        {!!inbox.data?.concepten.length && (
          <Kaart titel="Rapporten om na te lezen" className="pt-vol pt-tabelkaart">
            <ul className="pt-rijen">
              {inbox.data.concepten.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="pt-rij"
                    onClick={() => open(c.klantId, `/portaal/rapporten?maand=${c.maand}&nalezen=1`)}
                  >
                    <span className="pt-rij-hoofd">
                      <span className="pt-lijst-titel">
                        {c.klant}: {maandNaam(c.maand)}
                      </span>
                      <span className="pt-zacht">
                        Klaargezet {relatief(c.aangemaakt)} ·{" "}
                        {c.metSamenvatting ? "samenvatting door AI" : "nog zonder samenvatting"}
                      </span>
                    </span>
                    <Badge waarde="concept" />
                    <Icoon naam="pijl" className="pt-rij-pijl" />
                  </button>
                </li>
              ))}
            </ul>
          </Kaart>
        )}
        <Kaart titel="Inbox: open aanvragen" className="pt-vol pt-tabelkaart">
          {inbox.fout && <Melding>{inbox.fout}</Melding>}
          {inbox.laden && !inbox.data && <Laden regels={3} />}
          {inbox.data &&
            (inbox.data.aanvragen.length ? (
              <ul className="pt-rijen">
                {inbox.data.aanvragen.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      className="pt-rij"
                      onClick={() => open(a.klantId!, `/portaal/aanvragen?id=${a.id}`)}
                    >
                      <span className="pt-rij-nummer">#{a.nummer}</span>
                      <span className="pt-rij-hoofd">
                        <span className="pt-lijst-titel">{a.titel}</span>
                        <span className="pt-zacht">
                          {a.klant} · {statusTekst(a.soort)} · {relatief(a.bijgewerkt)}
                        </span>
                      </span>
                      {a.prioriteit === "dringend" && <Badge waarde="dringend" />}
                      <Badge
                        waarde={a.status}
                        label={a.status === "wacht" ? "Wacht op klant" : undefined}
                      />
                      <Icoon naam="pijl" className="pt-rij-pijl" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Leeg icoon="check" titel="Inbox leeg" tekst="Geen open aanvragen. Mooi zo." />
            ))}
        </Kaart>

        <Kaart titel="Klanten" className="pt-vol pt-tabelkaart">
          {klanten.fout && <Melding>{klanten.fout}</Melding>}
          {klanten.laden && !klanten.data && <Laden regels={3} />}
          {klanten.data &&
            (lijst.length ? (
              <div className="pt-tabel-scroll">
                <table className="pt-tabel">
                  <thead>
                    <tr>
                      <th scope="col">Klant</th>
                      <th scope="col">Pakket</th>
                      <th scope="col">Gebruikers</th>
                      <th scope="col">Aanvragen</th>
                      <th scope="col" className="rechts">
                        Open bedrag
                      </th>
                      <th scope="col">Laatst actief</th>
                      <th scope="col">
                        <span className="sr-only">Acties</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {lijst.map((k) => (
                      <tr key={k.id} className={k.actief ? "" : "pt-gearchiveerd"}>
                        <td>
                          <strong>{k.naam}</strong>
                          {k.website && (
                            <span className="pt-zacht pt-blok">
                              {k.website.replace(/^https?:\/\/(www\.)?/, "")}
                            </span>
                          )}
                        </td>
                        <td>
                          {k.pakket ?? "–"}
                          {!!k.extras?.length && (
                            <span className="pt-zacht pt-blok">
                              + {k.extras.join(", ")}
                            </span>
                          )}
                        </td>
                        <td>{k.gebruikers}</td>
                        <td>
                          {k.openAanvragen ? (
                            <Badge waarde="nieuw" label={`${k.openAanvragen} open`} />
                          ) : (
                            "–"
                          )}
                        </td>
                        <td className="rechts pt-mono">
                          {k.openBedrag ? euro(k.openBedrag) : "–"}
                        </td>
                        <td>{relatief(k.laatsteActiviteit)}</td>
                        <td>
                          <div className="pt-rij-acties">
                            {k.actief && (
                              <button type="button" className="pt-link" onClick={() => open(k.id)}>
                                Portaal openen
                              </button>
                            )}
                            <button type="button" className="pt-link" onClick={() => setBewerk(k)}>
                              Bewerken
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Leeg
                icoon="team"
                titel="Nog geen klanten"
                tekst="Voeg je eerste klant toe; die krijgt een uitnodiging per mail."
              />
            ))}
        </Kaart>
        {isBeheer && klanten.data && <Billit klanten={lijst} />}
        {isBeheer && <Logboek klanten={lijst} />}
        {isBeheer && <Rapportscript key={koppelVersie} />}
        {isBeheer && (
          <div id="beveiliging" className="pt-stapel">
            <Beveiliging />
          </div>
        )}
      </div>
    </>
  );
}

interface LogRegel {
  moment: string;
  wie: string;
  actie: string;
  details: string | null;
  bron: string | null;
  klant: string | null;
}

/** Wie deed wat, wanneer: inloggen, wijzigingen en downloads (laatste 200, een jaar bewaard). */
function Logboek({ klanten }: { klanten: BeheerKlant[] }) {
  const [klant, setKlant] = useState("");
  const [open, setOpen] = useState(false);
  const log = useData<{ regels: LogRegel[] }>(
    open ? `beheer/logboek${klant ? `?klant=${encodeURIComponent(klant)}` : ""}` : null,
  );
  return (
    <Kaart
      titel="Logboek"
      className="pt-breed pt-tabelkaart pt-logboek"
      actie={
        open ? (
          <select
            aria-label="Filter op klant"
            value={klant}
            onChange={(e) => setKlant(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="">Alle klanten</option>
            {klanten.map((k) => (
              <option key={k.id} value={k.id}>
                {k.naam}
              </option>
            ))}
          </select>
        ) : (
          <button type="button" className="pt-link" onClick={() => setOpen(true)}>
            Tonen
          </button>
        )
      }
    >
      {!open ? (
        <p className="pt-zacht" style={{ padding: "14px 20px 18px" }}>
          Wie wanneer inlogde, iets wijzigde of een bestand opende. Regels blijven een jaar bewaard.
        </p>
      ) : (
        <>
          {log.fout && <Melding>{log.fout}</Melding>}
          {log.laden && !log.data && <Laden regels={4} />}
          {log.data &&
            (log.data.regels.length ? (
              <div className="pt-tabel-scroll">
                <table className="pt-tabel">
                  <thead>
                    <tr>
                      <th scope="col">Wanneer</th>
                      <th scope="col">Wie</th>
                      <th scope="col">Klant</th>
                      <th scope="col">Wat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.data.regels.map((l, i) => (
                      <tr key={`${l.moment}-${i}`}>
                        <td>{datumTijd(l.moment)}</td>
                        <td>
                          {l.wie}
                          {l.bron && <span className="pt-zacht pt-blok">bron {l.bron}</span>}
                        </td>
                        <td>{l.klant ?? "–"}</td>
                        <td>
                          {l.actie}
                          {l.details && (
                            <span className="pt-zacht pt-blok">item {l.details.slice(0, 8)}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Leeg icoon="schild" titel="Nog niets gelogd" />
            ))}
        </>
      )}
    </Kaart>
  );
}

function NieuweKlant({ klaar }: { klaar: (id: string | null) => void }) {
  const [v, setV] = useState({
    naam: "",
    website: "",
    keuze: LEGE_KEUZE,
    contactNaam: "",
    contactEmail: "",
    notities: "",
    uitnodigen: true,
  });
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  async function bewaar(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    try {
      const out = await api.post<{ id: string }>("beheer/klanten", v);
      klaar(out.id);
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
      setBezig(false);
    }
  }
  return (
    <Kaart titel="Nieuwe klant" className="pt-formkaart">
      <form className="pt-form" onSubmit={bewaar}>
        <div className="pt-form-rij">
          <Veld label="Bedrijfsnaam">
            <input required value={v.naam} onChange={(e) => setV({ ...v, naam: e.target.value })} />
          </Veld>
          <Veld label="Website">
            <input
              value={v.website}
              onChange={(e) => setV({ ...v, website: e.target.value })}
              placeholder="https://"
            />
          </Veld>
        </div>
        <PakketKiezer waarde={v.keuze} onChange={(keuze) => setV({ ...v, keuze })} />
        <div className="pt-form-rij">
          <Veld label="Contactpersoon">
            <input
              value={v.contactNaam}
              onChange={(e) => setV({ ...v, contactNaam: e.target.value })}
            />
          </Veld>
          <Veld label="E-mailadres contactpersoon" hint="Wordt eigenaar van het account.">
            <input
              type="email"
              value={v.contactEmail}
              onChange={(e) => setV({ ...v, contactEmail: e.target.value })}
            />
          </Veld>
        </div>
        <Veld label="Interne notities" hint="Enkel zichtbaar voor W3BVISION.">
          <textarea
            rows={2}
            value={v.notities}
            onChange={(e) => setV({ ...v, notities: e.target.value })}
          />
        </Veld>
        <label className="pt-vink">
          <input
            type="checkbox"
            checked={v.uitnodigen}
            onChange={(e) => setV({ ...v, uitnodigen: e.target.checked })}
          />
          Meteen een uitnodiging mailen
        </label>
        {fout && <Melding>{fout}</Melding>}
        <Knop type="submit" bezig={bezig}>
          Klant aanmaken
        </Knop>
      </form>
    </Kaart>
  );
}

function BewerkKlant({ k, klaar }: { k: BeheerKlant; klaar: () => void }) {
  const [v, setV] = useState({
    naam: k.naam,
    website: k.website ?? "",
    keuze: k.keuze ?? { ...LEGE_KEUZE, eigen: k.pakket ?? "" },
    notities: k.notities ?? "",
    actief: k.actief,
  });
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  async function bewaar(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    try {
      await api.patch(`beheer/klanten/${k.id}`, v);
      klaar();
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
      setBezig(false);
    }
  }
  return (
    <Kaart titel={`${k.naam} bewerken`} className="pt-formkaart">
      <form className="pt-form" onSubmit={bewaar}>
        <div className="pt-form-rij">
          <Veld label="Bedrijfsnaam">
            <input required value={v.naam} onChange={(e) => setV({ ...v, naam: e.target.value })} />
          </Veld>
          <Veld label="Website">
            <input value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
          </Veld>
        </div>
        <PakketKiezer waarde={v.keuze} onChange={(keuze) => setV({ ...v, keuze })} />
        <Veld label="Interne notities">
          <textarea
            rows={3}
            value={v.notities}
            onChange={(e) => setV({ ...v, notities: e.target.value })}
          />
        </Veld>
        <label className="pt-vink">
          <input
            type="checkbox"
            checked={v.actief}
            onChange={(e) => setV({ ...v, actief: e.target.checked })}
          />
          Actief (uitvinken sluit de toegang van de klant af, de gegevens blijven bewaard)
        </label>
        {fout && <Melding>{fout}</Melding>}
        <div className="pt-form-acties">
          <Knop type="submit" bezig={bezig}>
            Bewaren
          </Knop>
          <Knop type="button" soort="stil" onClick={klaar}>
            Annuleren
          </Knop>
        </div>
      </form>
    </Kaart>
  );
}
