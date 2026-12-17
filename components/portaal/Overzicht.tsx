"use client";

import Link from "next/link";
import type { Cijfer, Overzicht as Data } from "@/lib/portaal/types";
import { bestandUrl, useData } from "./api";
import { usePortaal } from "./Shell";
import {
  Badge,
  Icoon,
  Kaart,
  Laden,
  Leeg,
  Melding,
  datumKort,
  euro,
  groet,
  grootte,
  maandNaam,
  relatief,
  voornaam,
} from "./ui";

/** Verschil tussen twee cijfers als percentage, als beide getallen zijn. */
export function verschil(c: Cijfer): { tekst: string; richting: "op" | "neer" | "gelijk" } | null {
  const getal = (s?: string) => {
    if (!s) return NaN;
    const schoon = s.replace(/[^\d,.-]/g, "");
    return Number(
      schoon.includes(",")
        ? schoon.replace(/\./g, "").replace(",", ".")
        : schoon.replace(/\.(?=\d{3}\b)/g, ""),
    );
  };
  const nu = getal(c.waarde);
  const voor = getal(c.vorige);
  if (!Number.isFinite(nu) || !Number.isFinite(voor) || voor === 0) return null;
  const pct = Math.round(((nu - voor) / Math.abs(voor)) * 100);
  return {
    tekst: `${pct > 0 ? "+" : ""}${pct}%`,
    richting: pct > 0 ? "op" : pct < 0 ? "neer" : "gelijk",
  };
}

export function CijferTegel({ c }: { c: Cijfer }) {
  const v = verschil(c);
  return (
    <div className="pt-cijfer">
      <span className="pt-cijfer-label">{c.label}</span>
      <span className="pt-cijfer-waarde">{c.waarde}</span>
      {v ? (
        <span className={`pt-cijfer-verschil ${v.richting}`}>
          {v.richting !== "gelijk" && <Icoon naam={v.richting === "op" ? "pijlOp" : "pijlNeer"} />}
          {v.tekst} <span className="pt-zacht">t.o.v. vorige maand</span>
        </span>
      ) : c.vorige ? (
        <span className="pt-cijfer-verschil gelijk">Vorige maand: {c.vorige}</span>
      ) : null}
      {c.uitleg && <span className="pt-cijfer-uitleg">{c.uitleg}</span>}
    </div>
  );
}

export function Voortgang({ klaar, totaal }: { klaar: number; totaal: number }) {
  const pct = totaal ? Math.round((klaar / totaal) * 100) : 0;
  return (
    <div
      className="pt-voortgang"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${pct}% klaar`}
    >
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Overzicht() {
  const { ik, pad, klantId, isBeheer } = usePortaal();
  const { data, fout, laden } = useData<Data>(pad("overzicht"));

  if (fout) return <Melding>{fout}</Melding>;
  if (laden && !data) return <Laden regels={4} />;
  if (!data) return null;

  const project = data.projecten[0];
  const pctProject =
    project && project.totaal ? Math.round((project.klaar / project.totaal) * 100) : 0;

  return (
    <>
      <header className="pt-welkom">
        <div>
          <p className="pt-welkom-groet">
            {isBeheer ? "Beheer" : `${groet()}, ${voornaam(ik.gebruiker.naam, ik.gebruiker.email)}`}
          </p>
          <h1 className="pt-welkom-titel">{data.klant.naam}</h1>
          <p className="pt-welkom-meta">
            {data.klant.pakket && <Badge waarde="pakket" label={data.klant.pakket} />}
            {data.klant.extras?.map((e) => (
              <Badge key={e} waarde="extra" label={e} />
            ))}
            {data.klant.website && /^https?:\/\//i.test(data.klant.website) && (
              <a
                href={data.klant.website}
                target="_blank"
                rel="noreferrer"
                className="pt-welkom-site"
              >
                <Icoon naam="site" />
                {data.klant.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            )}
          </p>
        </div>
        <div className="pt-kop-acties">
          <Link href="/portaal/aanvragen?nieuw=1" className="pt-knop primair">
            <Icoon naam="plus" />
            <span>Nieuwe aanvraag</span>
          </Link>
          <Link href="/portaal/bestanden" className="pt-knop secundair">
            <Icoon naam="upload" />
            <span>Bestand delen</span>
          </Link>
        </div>
      </header>

      <div className="pt-raster">
        <Kaart
          className="pt-breed pt-projectkaart"
          titel="Je project"
          actie={
            <Link href="/portaal/project" className="pt-link">
              Alles bekijken
            </Link>
          }
        >
          {project ? (
            <div className="pt-project-kort">
              <div className="pt-project-kort-kop">
                <div>
                  <p className="pt-project-kort-titel">{project.titel}</p>
                  <p className="pt-zacht">
                    {project.deadline
                      ? `Oplevering gepland op ${datumKort(project.deadline)}`
                      : "Nog geen opleverdatum"}
                  </p>
                </div>
                <span className="pt-project-pct">{pctProject}%</span>
              </div>
              <Voortgang klaar={project.klaar} totaal={project.totaal} />
              <ol className="pt-fasen-kort">
                {project.mijlpalen.map((m) => (
                  <li key={m.id} className={m.status}>
                    <span className="pt-fase-punt">
                      {m.status === "klaar" && <Icoon naam="check" />}
                    </span>
                    <span>{m.titel}</span>
                  </li>
                ))}
              </ol>
              {project.volgende && (
                <p className="pt-volgende">
                  <Icoon naam="klok" />
                  Nu: <strong>{project.volgende.titel}</strong>
                  {project.volgende.deadline && (
                    <> · klaar tegen {datumKort(project.volgende.deadline)}</>
                  )}
                </p>
              )}
            </div>
          ) : (
            <Leeg
              icoon="project"
              titel="Geen lopend project"
              tekst="Starten we iets nieuws? Dien een aanvraag in of plan een gesprek."
            />
          )}
        </Kaart>

        <Kaart
          titel="Aanvragen"
          actie={
            <Link href="/portaal/aanvragen" className="pt-link">
              Alle aanvragen
            </Link>
          }
        >
          <p className="pt-groot-getal">
            {data.aanvragen.open}
            <span>{data.aanvragen.open === 1 ? "open aanvraag" : "open aanvragen"}</span>
          </p>
          {data.aanvragen.recent.length ? (
            <ul className="pt-lijst-kort">
              {data.aanvragen.recent.map((a) => (
                <li key={a.id}>
                  <Link href={`/portaal/aanvragen?id=${a.id}`}>
                    <span className="pt-lijst-titel">
                      #{a.nummer} {a.titel}
                    </span>
                    <Badge waarde={a.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pt-zacht">Alles is afgehandeld. Iets nieuws? Dien een aanvraag in.</p>
          )}
        </Kaart>

        <Kaart
          titel="Facturen"
          actie={
            <Link href="/portaal/facturen" className="pt-link">
              Alle facturen
            </Link>
          }
        >
          <p className="pt-groot-getal">
            {euro(data.facturen.bedrag)}
            <span>
              {data.facturen.open ? `te betalen (${data.facturen.open})` : "niets te betalen"}
            </span>
          </p>
          {data.facturen.vervallen > 0 ? (
            <Melding soort="info">
              {data.facturen.vervallen === 1
                ? "Eén factuur is"
                : `${data.facturen.vervallen} facturen zijn`}{" "}
              over de vervaldag.
            </Melding>
          ) : (
            <p className="pt-zacht">
              {data.facturen.open ? "Alles netjes binnen de termijn." : "Je bent helemaal in orde."}
            </p>
          )}
        </Kaart>

        <Kaart
          className="pt-breed"
          titel={data.rapport ? `Maandrapport · ${maandNaam(data.rapport.maand)}` : "Maandrapport"}
          actie={
            <Link href="/portaal/rapporten" className="pt-link">
              Alle rapporten
            </Link>
          }
        >
          {data.rapport ? (
            <>
              {data.rapport.samenvatting && (
                <p className="pt-samenvatting">{data.rapport.samenvatting}</p>
              )}
              {data.rapport.cijfers.length > 0 && (
                <div className="pt-cijfers">
                  {data.rapport.cijfers.slice(0, 4).map((c) => (
                    <CijferTegel key={c.label} c={c} />
                  ))}
                </div>
              )}
              {data.rapport.bestandId && (
                <a
                  className="pt-link"
                  href={bestandUrl(data.rapport.bestandId, true, isBeheer ? klantId : null)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Volledig rapport (pdf) openen
                </a>
              )}
            </>
          ) : (
            <Leeg
              icoon="rapporten"
              titel="Nog geen maandrapport"
              tekst="Heb je onderhoud met een maandrapport? Dan verschijnt het hier elke maand."
            />
          )}
        </Kaart>

        <Kaart titel="Laatste nieuws">
          {data.updates.length ? (
            <ol className="pt-tijdlijn">
              {data.updates.slice(0, 3).map((u) => (
                <li key={u.id}>
                  <span className="pt-tijdlijn-punt" />
                  <p className="pt-tijdlijn-titel">{u.titel}</p>
                  {u.tekst && <p className="pt-tijdlijn-tekst">{u.tekst}</p>}
                  <p className="pt-zacht">{relatief(u.aangemaakt)}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="pt-zacht">Hier zie je elke update van ons team.</p>
          )}
        </Kaart>

        <Kaart
          titel="Gedeelde bestanden"
          className="pt-breed"
          actie={
            <Link href="/portaal/bestanden" className="pt-link">
              Alle bestanden
            </Link>
          }
        >
          {data.bestanden.length ? (
            <ul className="pt-bestanden-kort">
              {data.bestanden.map((b) => (
                <li key={b.id}>
                  <a href={bestandUrl(b.id, false, isBeheer ? klantId : null)}>
                    <Icoon naam="bestand" />
                    <span className="pt-lijst-titel">{b.naam}</span>
                    <span className="pt-zacht">
                      {grootte(b.grootte)} · {b.auteur} · {relatief(b.aangemaakt)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pt-zacht">
              Logo, teksten of foto&apos;s voor je site? Deel ze hier, dan staan ze netjes bij
              elkaar.
            </p>
          )}
        </Kaart>
      </div>
    </>
  );
}
