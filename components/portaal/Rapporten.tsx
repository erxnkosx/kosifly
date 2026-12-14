"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Cijfer, Rapport } from "@/lib/portaal/types";
import { api, bestandUrl, useData } from "./api";
import { CijferTegel } from "./Overzicht";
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
  maandNaam,
  meldBewaard,
} from "./ui";

export function Rapporten() {
  const { pad, isBeheer, klantId } = usePortaal();
  const zoek = useSearchParams();
  const { data, fout, laden, herlaad } = useData<{ rapporten: Rapport[] }>(pad("rapporten"));
  const [nieuw, setNieuw] = useState(false);
  const [bewerk, setBewerk] = useState<string | null>(null);
  const [gesloten, setGesloten] = useState(false);
  const lijst = data?.rapporten ?? [];
  const gekozen = lijst.find((r) => r.maand === zoek.get("maand")) ?? lijst[0];
  const klant = isBeheer ? klantId : null;
  // Vanuit Beheer opent "Nalezen" het concept meteen in het formulier.
  const nalezen =
    isBeheer && !gesloten && zoek.get("nalezen") === "1" && gekozen?.status === "concept";
  const formId = bewerk ?? (nalezen ? gekozen.id : null);
  const inFormulier = gekozen && formId === gekozen.id ? gekozen : null;
  const sluit = () => {
    setBewerk(null);
    setGesloten(true);
  };

  return (
    <>
      <PaginaKop
        titel="Maandrapporten"
        tekst="Elke maand: hoe je site en je Google-profiel het doen, wat we deden en wat we volgende maand doen."
        acties={
          isBeheer && (
            <Knop icoon="plus" onClick={() => setNieuw((n) => !n)}>
              Rapport toevoegen
            </Knop>
          )
        }
      />
      {isBeheer && nieuw && (
        <RapportFormulier
          sluit={() => setNieuw(false)}
          klaar={(gepubliceerd) => {
            setNieuw(false);
            void herlaad();
            meldBewaard(gepubliceerd ? "Gepubliceerd" : "Bewaard");
          }}
        />
      )}
      {fout && <Melding>{fout}</Melding>}
      {laden && !data && <Laden regels={4} />}
      {data &&
        (gekozen ? (
          <div className="pt-raster pt-rapporten">
            <nav className="pt-maanden" aria-label="Maanden">
              {lijst.map((r) => (
                <Link
                  key={r.id}
                  href={`/portaal/rapporten?maand=${r.maand}`}
                  className={r.id === gekozen.id ? "actief" : ""}
                >
                  <Icoon naam="rapporten" />
                  {maandNaam(r.maand)}
                  {r.status === "concept" && <Badge waarde="concept" />}
                </Link>
              ))}
            </nav>
            <div className="pt-breed pt-stapel">
              {inFormulier ? (
                <RapportFormulier
                  key={inFormulier.id}
                  bestaand={inFormulier}
                  sluit={sluit}
                  klaar={async (gepubliceerd) => {
                    sluit();
                    await herlaad();
                    meldBewaard(gepubliceerd ? "Gepubliceerd, de klant krijgt een mail" : "Bewaard");
                  }}
                />
              ) : (
                <>
                  {isBeheer && gekozen.status === "concept" && (
                    <div className="pt-melding-balk pt-concept-balk" role="status">
                      <span>
                        <strong>Concept: de klant ziet dit nog niet.</strong>{" "}
                        {gekozen.bron === "script"
                          ? "Het rapportscript zette de cijfers klaar. "
                          : ""}
                        {gekozen.samenvatting
                          ? "Lees alles na en publiceer."
                          : "Er staat nog geen samenvatting in."}
                      </span>
                      <Knop onClick={() => setBewerk(gekozen.id)}>Nalezen en publiceren</Knop>
                    </div>
                  )}
                  <Kaart
                    titel={maandNaam(gekozen.maand)}
                    actie={
                      gekozen.bestandId && (
                        <div className="pt-knoppen">
                          <a
                            className="pt-knop secundair"
                            href={bestandUrl(gekozen.bestandId, true, klant)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Icoon naam="oog" />
                            <span>Bekijken</span>
                          </a>
                          <a
                            className="pt-knop secundair"
                            href={bestandUrl(gekozen.bestandId, false, klant)}
                          >
                            <Icoon naam="download" />
                            <span>Pdf</span>
                          </a>
                        </div>
                      )
                    }
                  >
                    {gekozen.samenvatting && (
                      <p className="pt-samenvatting groot">{gekozen.samenvatting}</p>
                    )}
                    {gekozen.cijfers.length > 0 ? (
                      <div className="pt-cijfers">
                        {gekozen.cijfers.map((c) => (
                          <CijferTegel key={c.label} c={c} />
                        ))}
                      </div>
                    ) : (
                      <p className="pt-zacht">De cijfers van deze maand staan in de pdf.</p>
                    )}
                    {(gekozen.gedaan.length > 0 || gekozen.volgende.length > 0) && (
                      <div className="pt-rapport-lijsten">
                        {gekozen.gedaan.length > 0 && (
                          <section>
                            <h3>Wat we deze maand deden</h3>
                            <ul>
                              {gekozen.gedaan.map((x, i) => (
                                <li key={i}>{x}</li>
                              ))}
                            </ul>
                          </section>
                        )}
                        {gekozen.volgende.length > 0 && (
                          <section>
                            <h3>Volgende maand</h3>
                            <ul>
                              {gekozen.volgende.map((x, i) => (
                                <li key={i}>{x}</li>
                              ))}
                            </ul>
                          </section>
                        )}
                      </div>
                    )}
                    {isBeheer && (
                      <div className="pt-rij-acties">
                        {gekozen.status === "gepubliceerd" && (
                          <button
                            type="button"
                            className="pt-link"
                            onClick={() => setBewerk(gekozen.id)}
                          >
                            Aanpassen
                          </button>
                        )}
                        <button
                          type="button"
                          className="pt-link gevaar"
                          onClick={async () => {
                            if (confirm(`Rapport van ${maandNaam(gekozen.maand)} verwijderen?`)) {
                              await api.del(pad(`rapporten/${gekozen.id}`));
                              void herlaad();
                            }
                          }}
                        >
                          Rapport verwijderen
                        </button>
                      </div>
                    )}
                  </Kaart>
                </>
              )}
            </div>
          </div>
        ) : (
          <Kaart>
            <Leeg
              icoon="rapporten"
              titel="Nog geen maandrapporten"
              tekst="Met Lokale SEO of een onderhoudspakket krijg je hier elke maand een rapport, rond de 5e."
            />
          </Kaart>
        ))}
    </>
  );
}

const vorigeMaand = () => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
};

/** Een lijst als tekst: één punt per regel (streepjes en bolletjes vooraan vallen weg). */
const naarRegels = (t: string) =>
  t
    .split("\n")
    .map((x) => x.trim().replace(/^[-•*]\s*/, ""))
    .filter(Boolean);

/** Nieuw rapport, een concept nalezen of een gepubliceerd rapport aanpassen. */
function RapportFormulier({
  bestaand,
  klaar,
  sluit,
}: {
  bestaand?: Rapport;
  klaar: (gepubliceerd: boolean) => void;
  sluit: () => void;
}) {
  const { pad, ik } = usePortaal();
  const [maand, setMaand] = useState(bestaand?.maand ?? vorigeMaand);
  const [samenvatting, setSamenvatting] = useState(bestaand?.samenvatting ?? "");
  const [cijfers, setCijfers] = useState<Cijfer[]>(
    bestaand?.cijfers.length
      ? bestaand.cijfers.map((c) => ({ ...c, vorige: c.vorige ?? "" }))
      : [
          { label: "Bezoekers", waarde: "", vorige: "" },
          { label: "Klikken uit Google", waarde: "", vorige: "" },
          { label: "Oproepen via Google", waarde: "", vorige: "" },
        ],
  );
  const [gedaan, setGedaan] = useState((bestaand?.gedaan ?? []).join("\n"));
  const [volgende, setVolgende] = useState((bestaand?.volgende ?? []).join("\n"));
  const [pdf, setPdf] = useState<File | null>(null);
  const [melden, setMelden] = useState(true);
  const [bezig, setBezig] = useState<"concept" | "gepubliceerd" | null>(null);
  const [aiBezig, setAiBezig] = useState(false);
  const [aiVoorstel, setAiVoorstel] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const alGepubliceerd = bestaand?.status === "gepubliceerd";
  const ingevuld = () => cijfers.filter((c) => c.label.trim() && c.waarde.trim());

  /** Claude schrijft de samenvatting uit de cijfers; wat al in het vak staat, telt als aantekeningen. */
  async function schrijfMetAi() {
    setAiBezig(true);
    setFout(null);
    try {
      const uit = await api.post<{ samenvatting: string }>(pad("ai/rapport"), {
        maand,
        cijfers: ingevuld(),
        aantekeningen: [
          samenvatting,
          naarRegels(gedaan).length ? `Wat we deze maand deden: ${naarRegels(gedaan).join("; ")}` : "",
          naarRegels(volgende).length ? `Volgende maand: ${naarRegels(volgende).join("; ")}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      });
      setSamenvatting(uit.samenvatting);
      setAiVoorstel(true);
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setAiBezig(false);
    }
  }

  async function bewaar(status: "concept" | "gepubliceerd") {
    if (naarRegels(gedaan).length > 12 || naarRegels(volgende).length > 12) {
      setFout("Hoogstens 12 punten per lijst.");
      return;
    }
    setBezig(status);
    setFout(null);
    const form = new FormData();
    form.set("maand", maand);
    form.set("status", status);
    form.set("samenvatting", samenvatting);
    form.set("cijfers", JSON.stringify(ingevuld()));
    form.set("gedaan", JSON.stringify(naarRegels(gedaan)));
    form.set("volgende", JSON.stringify(naarRegels(volgende)));
    form.set("melden", melden ? "1" : "0");
    if (pdf) form.set("pdf", pdf);
    try {
      const uit = await api.upload<{ gepubliceerd?: boolean }>(pad("rapporten"), form);
      klaar(!!uit.gepubliceerd);
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(null);
    }
  }
  const verstuur = (e: FormEvent) => {
    e.preventDefault();
    void bewaar("gepubliceerd");
  };
  const zet = (i: number, veld: keyof Cijfer, waarde: string) =>
    setCijfers(cijfers.map((c, j) => (j === i ? { ...c, [veld]: waarde } : c)));

  return (
    <Kaart
      titel={
        !bestaand
          ? "Rapport toevoegen"
          : alGepubliceerd
            ? `Rapport van ${maandNaam(bestaand.maand)} aanpassen`
            : `Concept van ${maandNaam(bestaand.maand)} nalezen`
      }
      className="pt-formkaart"
    >
      <form className="pt-form" onSubmit={verstuur}>
        {bestaand && !alGepubliceerd && (
          <p className="pt-zacht">
            Kijk de cijfers en de samenvatting na en pas aan wat niet klopt. De klant ziet het
            rapport pas als je op Publiceren klikt.
          </p>
        )}
        {!bestaand && (
          <Veld label="Maand">
            <input
              type="month"
              required
              value={maand}
              onChange={(e) => setMaand(e.target.value)}
            />
          </Veld>
        )}
        <div className="pt-veld">
          <span className="pt-veld-label">Cijfers</span>
          <div className="pt-cijferinvoer">
            <span className="pt-zacht">Label</span>
            <span className="pt-zacht">Deze maand</span>
            <span className="pt-zacht">Vorige maand</span>
            <span />
            {cijfers.map((c, i) => (
              <div key={i} className="pt-cijferinvoer-rij">
                <input
                  value={c.label}
                  onChange={(e) => zet(i, "label", e.target.value)}
                  aria-label="Label"
                />
                <input
                  value={c.waarde}
                  onChange={(e) => zet(i, "waarde", e.target.value)}
                  aria-label="Deze maand"
                />
                <input
                  value={c.vorige ?? ""}
                  onChange={(e) => zet(i, "vorige", e.target.value)}
                  aria-label="Vorige maand"
                />
                <button
                  type="button"
                  className="pt-ikoonknop"
                  aria-label="Rij weghalen"
                  onClick={() => setCijfers(cijfers.filter((_, j) => j !== i))}
                >
                  <Icoon naam="sluit" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="pt-link"
            onClick={() => setCijfers([...cijfers, { label: "", waarde: "", vorige: "" }])}
          >
            + Cijfer toevoegen
          </button>
        </div>
        <div className="pt-form-rij">
          <Veld label="Wat we deze maand deden" hint="Eén punt per regel.">
            <textarea rows={4} value={gedaan} onChange={(e) => setGedaan(e.target.value)} />
          </Veld>
          <Veld label="Volgende maand" hint="Eén punt per regel.">
            <textarea
              rows={4}
              value={volgende}
              onChange={(e) => setVolgende(e.target.value)}
            />
          </Veld>
        </div>
        <Veld
          label="Samenvatting"
          hint={
            ik.ai
              ? "Twee of drie zinnen in gewone taal, zoals in de mail. Typ eventueel eerst steekwoorden: AI maakt er zinnen van."
              : "Twee of drie zinnen in gewone taal, zoals in de mail."
          }
        >
          <textarea
            rows={3}
            value={samenvatting}
            onChange={(e) => {
              setSamenvatting(e.target.value);
              setAiVoorstel(false);
            }}
          />
        </Veld>
        {ik.ai && (
          <div className="pt-ai-rij">
            <Knop
              type="button"
              soort="secundair"
              icoon="ai"
              bezig={aiBezig}
              disabled={!ingevuld().length}
              onClick={() => void schrijfMetAi()}
            >
              {samenvatting.trim() ? "Herschrijf met AI" : "Schrijf met AI"}
            </Knop>
            <span className="pt-zacht">
              {aiVoorstel
                ? "Voorstel van Claude. Lees het na voor je bewaart."
                : ingevuld().length
                  ? "Claude gebruikt de cijfers hierboven."
                  : "Vul eerst de cijfers in."}
            </span>
          </div>
        )}
        <Veld label="Pdf van het rapport">
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setPdf(e.target.files?.[0] ?? null)}
          />
        </Veld>
        {!alGepubliceerd && (
          <label className="pt-vink">
            <input
              type="checkbox"
              checked={melden}
              onChange={(e) => setMelden(e.target.checked)}
            />
            Klant een mail sturen bij publiceren
          </label>
        )}
        {fout && <Melding>{fout}</Melding>}
        <div className="pt-knoppen">
          <Knop type="submit" bezig={bezig === "gepubliceerd"} disabled={!!bezig}>
            {alGepubliceerd ? "Wijzigingen bewaren" : "Publiceren"}
          </Knop>
          {!alGepubliceerd && (
            <Knop
              type="button"
              soort="secundair"
              bezig={bezig === "concept"}
              disabled={!!bezig}
              onClick={() => void bewaar("concept")}
            >
              Bewaren als concept
            </Knop>
          )}
          <button type="button" className="pt-link" onClick={sluit}>
            Annuleren
          </button>
        </div>
      </form>
    </Kaart>
  );
}
