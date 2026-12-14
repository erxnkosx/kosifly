"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Cijfer, Rapport } from "@/lib/portaal/types";
import { api, bestandUrl, useData } from "./api";
import { CijferTegel } from "./Overzicht";
import { usePortaal } from "./Shell";
import { Icoon, Kaart, Knop, Laden, Leeg, Melding, PaginaKop, Veld, maandNaam } from "./ui";

export function Rapporten() {
  const { pad, isBeheer, klantId } = usePortaal();
  const zoek = useSearchParams();
  const { data, fout, laden, herlaad } = useData<{ rapporten: Rapport[] }>(pad("rapporten"));
  const [nieuw, setNieuw] = useState(false);
  const lijst = data?.rapporten ?? [];
  const gekozen = lijst.find((r) => r.maand === zoek.get("maand")) ?? lijst[0];
  const klant = isBeheer ? klantId : null;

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
      {isBeheer && nieuw && <NieuwRapport klaar={() => (setNieuw(false), void herlaad())} />}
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
                </Link>
              ))}
            </nav>
            <div className="pt-breed pt-stapel">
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
                {isBeheer && (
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
                )}
              </Kaart>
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

function NieuwRapport({ klaar }: { klaar: () => void }) {
  const { pad, ik } = usePortaal();
  const [maand, setMaand] = useState(vorigeMaand);
  const [samenvatting, setSamenvatting] = useState("");
  const [cijfers, setCijfers] = useState<Cijfer[]>([
    { label: "Bezoekers", waarde: "", vorige: "" },
    { label: "Klikken uit Google", waarde: "", vorige: "" },
    { label: "Oproepen via Google", waarde: "", vorige: "" },
  ]);
  const [pdf, setPdf] = useState<File | null>(null);
  const [melden, setMelden] = useState(true);
  const [bezig, setBezig] = useState(false);
  const [aiBezig, setAiBezig] = useState(false);
  const [aiVoorstel, setAiVoorstel] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const ingevuld = () => cijfers.filter((c) => c.label.trim() && c.waarde.trim());

  /** Claude schrijft de samenvatting uit de cijfers; wat al in het vak staat, telt als aantekeningen. */
  async function schrijfMetAi() {
    setAiBezig(true);
    setFout(null);
    try {
      const uit = await api.post<{ samenvatting: string }>(pad("ai/rapport"), {
        maand,
        cijfers: ingevuld(),
        aantekeningen: samenvatting,
      });
      setSamenvatting(uit.samenvatting);
      setAiVoorstel(true);
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setAiBezig(false);
    }
  }

  async function bewaar(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    const form = new FormData();
    form.set("maand", maand);
    form.set("samenvatting", samenvatting);
    form.set("cijfers", JSON.stringify(ingevuld()));
    form.set("melden", melden ? "1" : "0");
    if (pdf) form.set("pdf", pdf);
    try {
      await api.upload(pad("rapporten"), form);
      klaar();
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }
  const zet = (i: number, veld: keyof Cijfer, waarde: string) =>
    setCijfers(cijfers.map((c, j) => (j === i ? { ...c, [veld]: waarde } : c)));

  return (
    <Kaart titel="Rapport toevoegen" className="pt-formkaart">
      <form className="pt-form" onSubmit={bewaar}>
        <Veld label="Maand">
          <input type="month" required value={maand} onChange={(e) => setMaand(e.target.value)} />
        </Veld>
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
        <label className="pt-vink">
          <input type="checkbox" checked={melden} onChange={(e) => setMelden(e.target.checked)} />
          Klant een mail sturen
        </label>
        {fout && <Melding>{fout}</Melding>}
        <Knop type="submit" bezig={bezig}>
          Rapport bewaren
        </Knop>
      </form>
    </Kaart>
  );
}
