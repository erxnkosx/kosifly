"use client";

import { useState, type FormEvent } from "react";
import {
  MIJLPAAL_STATUSSEN,
  PROJECT_STATUSSEN,
  type Project as ProjectData,
  type Update,
} from "@/lib/portaal/types";
import { api, useData } from "./api";
import { Voortgang } from "./Overzicht";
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
  datumKort,
  relatief,
  statusTekst,
  meldBewaard,
} from "./ui";

interface Data {
  projecten: ProjectData[];
  updates: Update[];
}

export function Project() {
  const { pad, isBeheer } = usePortaal();
  const { data, fout, laden, herlaad } = useData<Data>(pad("projecten"));
  const [nieuw, setNieuw] = useState(false);

  return (
    <>
      <PaginaKop
        titel="Project"
        tekst="Waar we staan, wat er nog komt en elke update van ons team."
        acties={
          isBeheer && (
            <Knop icoon="plus" onClick={() => setNieuw((n) => !n)}>
              Nieuw project
            </Knop>
          )
        }
      />
      {isBeheer && nieuw && <NieuwProject klaar={() => (setNieuw(false), void herlaad())} />}
      {fout && <Melding>{fout}</Melding>}
      {laden && !data && <Laden regels={4} />}
      {data && (
        <div className="pt-raster">
          <div className="pt-breed pt-stapel">
            {data.projecten.length ? (
              data.projecten.map((p) => <ProjectKaart key={p.id} p={p} herlaad={herlaad} />)
            ) : (
              <Kaart>
                <Leeg
                  icoon="project"
                  titel="Nog geen project"
                  tekst="Zodra we samen starten, volg je hier elke stap."
                />
              </Kaart>
            )}
          </div>
          <div className="pt-stapel">
            {isBeheer && <NieuweUpdate projecten={data.projecten} klaar={herlaad} />}
            <Kaart titel="Updates">
              {data.updates.length ? (
                <ol className="pt-tijdlijn">
                  {data.updates.map((u) => (
                    <li key={u.id}>
                      <span className="pt-tijdlijn-punt" />
                      <p className="pt-tijdlijn-titel">{u.titel}</p>
                      {u.tekst && <p className="pt-tijdlijn-tekst">{u.tekst}</p>}
                      <p className="pt-zacht">
                        {u.auteur} · {relatief(u.aangemaakt)}
                        {isBeheer && (
                          <button
                            type="button"
                            className="pt-link gevaar"
                            onClick={async () => {
                              if (confirm("Deze update verwijderen?")) {
                                await api.del(pad(`updates/${u.id}`));
                                void herlaad();
                              }
                            }}
                          >
                            Verwijderen
                          </button>
                        )}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="pt-zacht">Nog geen updates.</p>
              )}
            </Kaart>
          </div>
        </div>
      )}
    </>
  );
}

function ProjectKaart({ p, herlaad }: { p: ProjectData; herlaad: () => Promise<void> }) {
  const { pad, isBeheer } = usePortaal();
  const [fout, setFout] = useState<string | null>(null);
  const [mijlpaal, setMijlpaal] = useState("");
  const klaar = p.mijlpalen.filter((m) => m.status === "klaar").length;

  async function doe(actie: Promise<unknown>) {
    setFout(null);
    try {
      await actie;
      await herlaad();
      meldBewaard();
    } catch (e) {
      setFout(e instanceof Error ? e.message : "Er ging iets mis.");
    }
  }

  return (
    <Kaart>
      <div className="pt-project-kop">
        <div>
          <h2 className="pt-project-titel">{p.titel}</h2>
          {p.omschrijving && <p className="pt-zacht">{p.omschrijving}</p>}
        </div>
        {isBeheer ? (
          <select
            className="pt-select-klein"
            value={p.status}
            aria-label="Status van het project"
            onChange={(e) =>
              void doe(api.patch(pad(`projecten/${p.id}`), { status: e.target.value }))
            }
          >
            {PROJECT_STATUSSEN.map((s) => (
              <option key={s} value={s}>
                {statusTekst(s)}
              </option>
            ))}
          </select>
        ) : (
          <Badge waarde={p.status} />
        )}
      </div>
      <dl className="pt-feiten">
        <div>
          <dt>Gestart</dt>
          <dd>{datumKort(p.start)}</dd>
        </div>
        <div>
          <dt>Oplevering</dt>
          <dd>{datumKort(p.deadline)}</dd>
        </div>
        <div>
          <dt>Voortgang</dt>
          <dd>
            {klaar} van {p.mijlpalen.length} stappen
          </dd>
        </div>
      </dl>
      <Voortgang klaar={klaar} totaal={p.mijlpalen.length} />

      <ol className="pt-fasen">
        {p.mijlpalen.map((m, i) => (
          <li key={m.id} className={m.status}>
            <span className="pt-fase-punt">
              {m.status === "klaar" ? <Icoon naam="check" /> : i + 1}
            </span>
            <div className="pt-fase-tekst">
              <span className="pt-fase-titel">{m.titel}</span>
              <span className="pt-zacht">
                {m.status === "klaar"
                  ? `Afgerond op ${datumKort(m.klaarOp)}`
                  : m.status === "bezig"
                    ? `Nu bezig${m.deadline ? ` · klaar tegen ${datumKort(m.deadline)}` : ""}`
                    : m.deadline
                      ? `Gepland tegen ${datumKort(m.deadline)}`
                      : "Gepland"}
              </span>
            </div>
            {isBeheer && (
              <div className="pt-fase-beheer">
                <select
                  className="pt-select-klein"
                  value={m.status}
                  aria-label={`Status van ${m.titel}`}
                  onChange={(e) =>
                    void doe(api.patch(pad(`mijlpalen/${m.id}`), { status: e.target.value }))
                  }
                >
                  {MIJLPAAL_STATUSSEN.map((s) => (
                    <option key={s} value={s}>
                      {s === "klaar" ? "Klaar" : s === "bezig" ? "Bezig" : "Gepland"}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  className="pt-select-klein"
                  aria-label={`Deadline van ${m.titel}`}
                  value={m.deadline ?? ""}
                  onChange={(e) =>
                    void doe(
                      api.patch(pad(`mijlpalen/${m.id}`), { deadline: e.target.value || null }),
                    )
                  }
                />
                <button
                  type="button"
                  className="pt-ikoonknop"
                  aria-label={`${m.titel} verwijderen`}
                  onClick={() =>
                    confirm(`"${m.titel}" verwijderen?`) &&
                    void doe(api.del(pad(`mijlpalen/${m.id}`)))
                  }
                >
                  <Icoon naam="prullenbak" />
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {!p.mijlpalen.length && <p className="pt-zacht">Nog geen stappen.</p>}

      {isBeheer && (
        <form
          className="pt-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!mijlpaal.trim()) return;
            void doe(api.post(pad(`projecten/${p.id}/mijlpalen`), { titel: mijlpaal })).then(() =>
              setMijlpaal(""),
            );
          }}
        >
          <input
            value={mijlpaal}
            onChange={(e) => setMijlpaal(e.target.value)}
            placeholder="Nieuwe stap, bv. Teksten nalezen"
          />
          <Knop soort="secundair" icoon="plus" type="submit">
            Stap toevoegen
          </Knop>
          <button
            type="button"
            className="pt-link gevaar"
            onClick={() =>
              confirm(`Project "${p.titel}" met alle stappen verwijderen?`) &&
              void doe(api.del(pad(`projecten/${p.id}`)))
            }
          >
            Project verwijderen
          </button>
        </form>
      )}
      {fout && <Melding>{fout}</Melding>}
    </Kaart>
  );
}

function NieuwProject({ klaar }: { klaar: () => void }) {
  const { pad } = usePortaal();
  const [v, setV] = useState({
    titel: "",
    omschrijving: "",
    start: "",
    deadline: "",
    standaardFasen: true,
  });
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  async function bewaar(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    try {
      await api.post(pad("projecten"), {
        ...v,
        start: v.start || null,
        deadline: v.deadline || null,
      });
      klaar();
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }
  return (
    <Kaart titel="Nieuw project" className="pt-formkaart">
      <form className="pt-form" onSubmit={bewaar}>
        <Veld label="Titel">
          <input
            required
            value={v.titel}
            onChange={(e) => setV({ ...v, titel: e.target.value })}
            placeholder="Nieuwe website"
          />
        </Veld>
        <Veld label="Korte omschrijving">
          <textarea
            rows={2}
            value={v.omschrijving}
            onChange={(e) => setV({ ...v, omschrijving: e.target.value })}
          />
        </Veld>
        <div className="pt-form-rij">
          <Veld label="Start">
            <input
              type="date"
              value={v.start}
              onChange={(e) => setV({ ...v, start: e.target.value })}
            />
          </Veld>
          <Veld label="Geplande oplevering">
            <input
              type="date"
              value={v.deadline}
              onChange={(e) => setV({ ...v, deadline: e.target.value })}
            />
          </Veld>
        </div>
        <label className="pt-vink">
          <input
            type="checkbox"
            checked={v.standaardFasen}
            onChange={(e) => setV({ ...v, standaardFasen: e.target.checked })}
          />
          Standaardstappen toevoegen (kennismaking, ontwerp, bouw, testen, lancering)
        </label>
        {fout && <Melding>{fout}</Melding>}
        <Knop type="submit" bezig={bezig}>
          Project aanmaken
        </Knop>
      </form>
    </Kaart>
  );
}

function NieuweUpdate({
  projecten,
  klaar,
}: {
  projecten: ProjectData[];
  klaar: () => Promise<void>;
}) {
  const { pad } = usePortaal();
  const [v, setV] = useState({
    titel: "",
    tekst: "",
    projectId: projecten[0]?.id ?? "",
    melden: true,
  });
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  async function plaats(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    try {
      await api.post(pad("updates"), v);
      setV({ ...v, titel: "", tekst: "" });
      await klaar();
      meldBewaard(v.melden ? "Update geplaatst en gemaild" : "Update geplaatst");
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }
  return (
    <Kaart titel="Update plaatsen" className="pt-formkaart">
      <form className="pt-form" onSubmit={plaats}>
        <Veld label="Titel">
          <input
            required
            value={v.titel}
            onChange={(e) => setV({ ...v, titel: e.target.value })}
            placeholder="Ontwerp klaar voor feedback"
          />
        </Veld>
        <Veld label="Tekst">
          <textarea
            rows={3}
            value={v.tekst}
            onChange={(e) => setV({ ...v, tekst: e.target.value })}
          />
        </Veld>
        {projecten.length > 0 && (
          <Veld label="Project">
            <select value={v.projectId} onChange={(e) => setV({ ...v, projectId: e.target.value })}>
              <option value="">Algemeen</option>
              {projecten.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titel}
                </option>
              ))}
            </select>
          </Veld>
        )}
        <label className="pt-vink">
          <input
            type="checkbox"
            checked={v.melden}
            onChange={(e) => setV({ ...v, melden: e.target.checked })}
          />
          Klant een mail sturen
        </label>
        {fout && <Melding>{fout}</Melding>}
        <Knop type="submit" bezig={bezig}>
          Plaatsen
        </Knop>
      </form>
    </Kaart>
  );
}
