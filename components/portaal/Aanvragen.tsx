"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  AANVRAAG_SOORTEN,
  AANVRAAG_STATUSSEN,
  PRIORITEITEN,
  type Aanvraag,
  type AanvraagDetail,
  type AiAnalyse,
  type AanvraagSoort,
  type Prioriteit,
} from "@/lib/portaal/types";
import { api, bestandUrl, useData } from "./api";
import { usePortaal } from "./Shell";
import {
  Badge,
  BestandKiezer,
  Icoon,
  Kaart,
  Knop,
  Laden,
  Leeg,
  Melding,
  PaginaKop,
  TeamAvatar,
  Veld,
  datumTijd,
  grootte,
  relatief,
  statusTekst,
  meldBewaard,
} from "./ui";

const SOORT_UITLEG: Record<AanvraagSoort, { titel: string; tekst: string }> = {
  wijziging: { titel: "Wijziging", tekst: "Tekst, foto of pagina aanpassen" },
  probleem: { titel: "Probleem", tekst: "Iets werkt niet zoals het hoort" },
  vraag: { titel: "Vraag", tekst: "Je wil iets weten" },
  idee: { titel: "Nieuw idee", tekst: "Een uitbreiding of nieuwe functie" },
};
const PRIORITEIT_TEKST: Record<Prioriteit, string> = {
  dringend: "Dringend",
  normaal: "Normaal",
  laag: "Geen haast",
};

export function Aanvragen() {
  const zoek = useSearchParams();
  const id = zoek.get("id");
  return id ? <Detail id={id} /> : <Lijst startNieuw={zoek.get("nieuw") === "1"} />;
}

function Lijst({ startNieuw }: { startNieuw: boolean }) {
  const { pad, isBeheer } = usePortaal();
  const { data, fout, laden } = useData<{ aanvragen: Aanvraag[] }>(pad("aanvragen"));
  const [nieuw, setNieuw] = useState(startNieuw);
  const [filter, setFilter] = useState<"open" | "klaar" | "alles">("open");
  const lijst = (data?.aanvragen ?? []).filter((a) =>
    filter === "alles" ? true : filter === "open" ? a.status !== "klaar" : a.status === "klaar",
  );
  const aantal = (f: typeof filter) =>
    (data?.aanvragen ?? []).filter((a) =>
      f === "alles" ? true : f === "open" ? a.status !== "klaar" : a.status === "klaar",
    ).length;

  return (
    <>
      <PaginaKop
        titel="Aanvragen"
        tekst="Een wijziging, een probleem of een nieuw idee? Dien het hier in en volg wat ermee gebeurt."
        acties={
          <Knop icoon="plus" onClick={() => setNieuw((n) => !n)}>
            Nieuwe aanvraag
          </Knop>
        }
      />
      {nieuw && <NieuweAanvraag annuleer={() => setNieuw(false)} />}
      <div className="pt-tabs" role="tablist">
        {(["open", "klaar", "alles"] as const).map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            className={filter === f ? "actief" : ""}
            onClick={() => setFilter(f)}
          >
            {f === "open" ? "Open" : f === "klaar" ? "Afgerond" : "Alles"}
            <span className="pt-tab-aantal">{aantal(f)}</span>
          </button>
        ))}
      </div>
      {fout && <Melding>{fout}</Melding>}
      {laden && !data && <Laden regels={4} />}
      {data && (
        <Kaart className="pt-tabelkaart">
          {lijst.length ? (
            <ul className="pt-rijen">
              {lijst.map((a) => (
                <li key={a.id}>
                  <Link href={`/portaal/aanvragen?id=${a.id}`} className="pt-rij">
                    <span className="pt-rij-nummer">#{a.nummer}</span>
                    <span className="pt-rij-hoofd">
                      <span className="pt-lijst-titel">{a.titel}</span>
                      <span className="pt-zacht">
                        {statusTekst(a.soort)} · {a.berichten}{" "}
                        {a.berichten === 1 ? "bericht" : "berichten"} · bijgewerkt{" "}
                        {relatief(a.bijgewerkt)}
                      </span>
                    </span>
                    {a.prioriteit === "dringend" && <Badge waarde="dringend" />}
                    <Badge
                      waarde={a.status}
                      label={isBeheer && a.status === "wacht" ? "Wacht op klant" : undefined}
                    />
                    <Icoon naam="pijl" className="pt-rij-pijl" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Leeg
              icoon="aanvragen"
              titel={filter === "open" ? "Geen open aanvragen" : "Nog niets hier"}
              tekst="Alles wat je ons vraagt, staat hier netjes bij elkaar."
            />
          )}
        </Kaart>
      )}
    </>
  );
}

function NieuweAanvraag({ annuleer }: { annuleer: () => void }) {
  const { pad } = usePortaal();
  const router = useRouter();
  const [soort, setSoort] = useState<AanvraagSoort>("wijziging");
  const [prioriteit, setPrioriteit] = useState<Prioriteit>("normaal");
  const [titel, setTitel] = useState("");
  const [tekst, setTekst] = useState("");
  const [bijlagen, setBijlagen] = useState<File[]>([]);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);

  async function verstuur(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    const form = new FormData();
    form.set("soort", soort);
    form.set("prioriteit", prioriteit);
    form.set("titel", titel);
    form.set("tekst", tekst);
    bijlagen.forEach((f) => form.append("bijlagen", f));
    try {
      const out = await api.upload<{ id: string }>(pad("aanvragen"), form);
      router.push(`/portaal/aanvragen?id=${out.id}`);
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
      setBezig(false);
    }
  }

  return (
    <Kaart titel="Nieuwe aanvraag" className="pt-formkaart">
      <form className="pt-form" onSubmit={verstuur}>
        <fieldset className="pt-keuzes">
          <legend className="pt-veld-label">Waarover gaat het?</legend>
          {AANVRAAG_SOORTEN.map((s) => (
            <label key={s} className={`pt-keuze ${soort === s ? "actief" : ""}`}>
              <input
                type="radio"
                name="soort"
                value={s}
                checked={soort === s}
                onChange={() => setSoort(s)}
              />
              <span className="pt-keuze-titel">{SOORT_UITLEG[s].titel}</span>
              <span className="pt-keuze-tekst">{SOORT_UITLEG[s].tekst}</span>
            </label>
          ))}
        </fieldset>
        <Veld label="Onderwerp">
          <input
            required
            maxLength={140}
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
            placeholder="Bv. Openingsuren aanpassen op de contactpagina"
          />
        </Veld>
        <Veld
          label="Uitleg"
          hint="Hoe meer details (welke pagina, wat je ziet, wat het moet worden), hoe sneller we het oplossen."
        >
          <textarea required rows={6} value={tekst} onChange={(e) => setTekst(e.target.value)} />
        </Veld>
        <Veld label="Hoe dringend?">
          <select value={prioriteit} onChange={(e) => setPrioriteit(e.target.value as Prioriteit)}>
            {PRIORITEITEN.map((p) => (
              <option key={p} value={p}>
                {p === "laag"
                  ? "Geen haast"
                  : p === "normaal"
                    ? "Normaal"
                    : "Dringend (iets ligt plat)"}
              </option>
            ))}
          </select>
        </Veld>
        <BestandKiezer
          bestanden={bijlagen}
          zet={setBijlagen}
          tekst="Screenshots of bestanden toevoegen (optioneel)"
        />
        {fout && <Melding>{fout}</Melding>}
        <div className="pt-form-acties">
          <Knop type="submit" bezig={bezig} icoon="pijl">
            Aanvraag versturen
          </Knop>
          <Knop type="button" soort="stil" onClick={annuleer}>
            Annuleren
          </Knop>
        </div>
      </form>
    </Kaart>
  );
}

function Detail({ id }: { id: string }) {
  const { pad, isBeheer, klantId } = usePortaal();
  const { data, fout, laden, herlaad } = useData<AanvraagDetail>(pad(`aanvragen/${id}`));
  const [tekst, setTekst] = useState("");
  const [bijlagen, setBijlagen] = useState<File[]>([]);
  const [nieuweStatus, setNieuweStatus] = useState("");
  const [bezig, setBezig] = useState(false);
  const [actieFout, setActieFout] = useState<string | null>(null);
  const antwoordVak = useRef<HTMLTextAreaElement>(null);

  /** Zet een voorstel van de AI-hulp in het antwoordvak, om na te lezen en zelf te versturen. */
  function naarVak(voorstel: string) {
    setTekst(voorstel);
    requestAnimationFrame(() => {
      antwoordVak.current?.scrollIntoView({ block: "center" });
      antwoordVak.current?.focus();
    });
  }

  async function antwoord(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setActieFout(null);
    const form = new FormData();
    form.set("tekst", tekst);
    if (isBeheer && nieuweStatus) form.set("status", nieuweStatus);
    bijlagen.forEach((f) => form.append("bijlagen", f));
    try {
      await api.upload(pad(`aanvragen/${id}/berichten`), form);
      setTekst("");
      setBijlagen([]);
      setNieuweStatus("");
      await herlaad();
    } catch (err) {
      setActieFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }
  async function zetStatus(status: string) {
    setActieFout(null);
    try {
      await api.patch(pad(`aanvragen/${id}`), { status });
      await herlaad();
      meldBewaard();
    } catch (err) {
      setActieFout(err instanceof Error ? err.message : "Er ging iets mis.");
    }
  }

  return (
    <>
      <Link href="/portaal/aanvragen" className="pt-terug">
        <Icoon naam="terug" />
        Alle aanvragen
      </Link>
      {fout && <Melding>{fout}</Melding>}
      {laden && !data && <Laden regels={5} />}
      {data && (
        <div className="pt-raster pt-detail">
          <div className="pt-breed pt-stapel">
            <header className="pt-kop">
              <div>
                <p className="pt-zacht">
                  Aanvraag #{data.nummer} · {statusTekst(data.soort)} · door {data.auteur}
                </p>
                <h1 className="pt-kop-titel">{data.titel}</h1>
              </div>
            </header>
            <ol className="pt-draad">
              {data.draad.map((b) => (
                <li key={b.id} className={b.vanTeam ? "team" : "klant"}>
                  <div className="pt-bericht-kop">
                    {b.vanTeam ? (
                      <TeamAvatar klein />
                    ) : (
                      <span className="pt-avatar klein" aria-hidden="true">
                        {(b.auteur ?? "?").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <strong>{b.auteur}</strong>
                    <span className="pt-zacht">{datumTijd(b.aangemaakt)}</span>
                  </div>
                  <p className="pt-bericht-tekst">{b.tekst}</p>
                  {b.bestanden.length > 0 && (
                    <ul className="pt-bijlagen">
                      {b.bestanden.map((f) => (
                        <li key={f.id}>
                          <a href={bestandUrl(f.id, false, isBeheer ? klantId : null)}>
                            <Icoon naam="paperclip" />
                            {f.naam} <span className="pt-zacht">({grootte(f.grootte)})</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
            <Kaart titel="Reageren" className="pt-formkaart">
              <form className="pt-form" onSubmit={antwoord}>
                <textarea
                  ref={antwoordVak}
                  required
                  rows={4}
                  value={tekst}
                  onChange={(e) => setTekst(e.target.value)}
                  placeholder="Schrijf je bericht…"
                  aria-label="Je bericht"
                />
                <BestandKiezer
                  bestanden={bijlagen}
                  zet={setBijlagen}
                  tekst="Bijlagen toevoegen (optioneel)"
                />
                {isBeheer && (
                  <Veld label="Status na dit antwoord">
                    <select value={nieuweStatus} onChange={(e) => setNieuweStatus(e.target.value)}>
                      <option value="">Niet wijzigen</option>
                      {AANVRAAG_STATUSSEN.map((s) => (
                        <option key={s} value={s}>
                          {statusTekst(s)}
                        </option>
                      ))}
                    </select>
                  </Veld>
                )}
                {actieFout && <Melding>{actieFout}</Melding>}
                <Knop type="submit" bezig={bezig} icoon="pijl">
                  Versturen
                </Knop>
              </form>
            </Kaart>
          </div>
          <div className="pt-stapel">
            {isBeheer && (
              <AiHulp key={data.draad.length} aanvraag={data} naarVak={naarVak} herlaad={herlaad} />
            )}
            <Kaart titel="Details">
              <dl className="pt-details">
                <div>
                  <dt>Status</dt>
                  <dd>
                    {isBeheer ? (
                      <select
                        className="pt-select-klein"
                        value={data.status}
                        onChange={(e) => void zetStatus(e.target.value)}
                        aria-label="Status"
                      >
                        {AANVRAAG_STATUSSEN.map((s) => (
                          <option key={s} value={s}>
                            {statusTekst(s)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Badge waarde={data.status} />
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Soort</dt>
                  <dd>{statusTekst(data.soort)}</dd>
                </div>
                <div>
                  <dt>Prioriteit</dt>
                  <dd>
                    {data.prioriteit === "dringend" ? (
                      <Badge waarde="dringend" />
                    ) : data.prioriteit === "laag" ? (
                      "Geen haast"
                    ) : (
                      "Normaal"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Ingediend</dt>
                  <dd>{datumTijd(data.aangemaakt)}</dd>
                </div>
                <div>
                  <dt>Laatst bijgewerkt</dt>
                  <dd>{relatief(data.bijgewerkt)}</dd>
                </div>
              </dl>
              {!isBeheer &&
                (data.status === "klaar" ? (
                  <Knop soort="secundair" onClick={() => void zetStatus("nieuw")}>
                    Heropenen
                  </Knop>
                ) : (
                  <Knop soort="secundair" icoon="check" onClick={() => void zetStatus("klaar")}>
                    Afsluiten, het is opgelost
                  </Knop>
                ))}
            </Kaart>
            <Kaart titel="Zo werkt het">
              <ol className="pt-uitleg">
                <li>We lezen je aanvraag binnen één werkdag.</li>
                <li>
                  Vragen we iets terug, dan staat de status op &quot;Wacht op jou&quot; en krijg je
                  een mail.
                </li>
                <li>Is het klaar, dan zie je dat hier en in je mailbox.</li>
              </ol>
            </Kaart>
          </div>
        </div>
      )}
    </>
  );
}

/** Voor beheer: Claude vat de draad samen en stelt soort, prioriteit en een antwoord voor. */
function AiHulp({
  aanvraag,
  naarVak,
  herlaad,
}: {
  aanvraag: AanvraagDetail;
  naarVak: (tekst: string) => void;
  herlaad: () => Promise<void>;
}) {
  const { pad, ik } = usePortaal();
  const [analyse, setAnalyse] = useState<AiAnalyse | null>(null);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);

  async function analyseer() {
    setBezig(true);
    setFout(null);
    try {
      setAnalyse(await api.post<AiAnalyse>(pad(`ai/aanvragen/${aanvraag.id}`)));
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }
  async function neemOver(a: AiAnalyse) {
    setFout(null);
    try {
      await api.patch(pad(`aanvragen/${aanvraag.id}`), {
        status: aanvraag.status,
        soort: a.soort,
        prioriteit: a.prioriteit,
      });
      await herlaad();
      meldBewaard("Soort en prioriteit overgenomen");
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    }
  }

  if (!ik.ai)
    return (
      <Kaart titel="AI-hulp" className="pt-ai">
        <p className="pt-zacht">
          Staat nog uit. Zet ANTHROPIC_API_KEY in Cloudflare; de uitleg staat in
          lib/portaal/LEESMIJ.md.
        </p>
      </Kaart>
    );

  const anders =
    analyse && (analyse.soort !== aanvraag.soort || analyse.prioriteit !== aanvraag.prioriteit);
  return (
    <Kaart
      titel="AI-hulp"
      className="pt-ai"
      actie={
        analyse && (
          <button
            type="button"
            className="pt-link"
            disabled={bezig}
            onClick={() => void analyseer()}
          >
            {bezig ? "Bezig…" : "Opnieuw"}
          </button>
        )
      }
    >
      {!analyse ? (
        <>
          <p className="pt-zacht">
            Claude leest de hele draad en stelt een samenvatting, soort, prioriteit en antwoord
            voor. Er gaat niets naar de klant tot jij op Versturen drukt.
          </p>
          {fout && <Melding>{fout}</Melding>}
          <Knop soort="secundair" icoon="ai" bezig={bezig} onClick={() => void analyseer()}>
            Analyseer met AI
          </Knop>
        </>
      ) : (
        <>
          <p className="pt-ai-samenvatting">{analyse.samenvatting}</p>
          <dl className="pt-details">
            <div>
              <dt>Soort</dt>
              <dd>{SOORT_UITLEG[analyse.soort].titel}</dd>
            </div>
            <div>
              <dt>Prioriteit</dt>
              <dd>{PRIORITEIT_TEKST[analyse.prioriteit]}</dd>
            </div>
          </dl>
          <p className="pt-zacht">{analyse.reden}</p>
          {anders && (
            <Knop soort="secundair" icoon="check" onClick={() => void neemOver(analyse)}>
              Soort en prioriteit overnemen
            </Knop>
          )}
          <div className="pt-ai-antwoord">
            <span className="pt-veld-label">Voorstel van antwoord</span>
            <p>{analyse.antwoord}</p>
          </div>
          {fout && <Melding>{fout}</Melding>}
          <Knop soort="secundair" onClick={() => naarVak(analyse.antwoord)}>
            In het antwoordvak zetten
          </Knop>
        </>
      )}
    </Kaart>
  );
}
