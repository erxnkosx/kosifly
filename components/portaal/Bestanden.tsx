"use client";

import Link from "next/link";
import { useState } from "react";
import type { Bestand, BestandSoort } from "@/lib/portaal/types";
import { api, bestandUrl, useData } from "./api";
import { usePortaal } from "./Shell";
import {
  BestandKiezer,
  Icoon,
  Kaart,
  Knop,
  Laden,
  Leeg,
  Melding,
  PaginaKop,
  datumKort,
  grootte,
} from "./ui";

const FILTERS: { waarde: BestandSoort | "alles"; label: string }[] = [
  { waarde: "alles", label: "Alles" },
  { waarde: "gedeeld", label: "Gedeeld" },
  { waarde: "rapport", label: "Rapporten" },
  { waarde: "factuur", label: "Facturen" },
  { waarde: "aanvraag", label: "Bijlagen" },
];
const BEKIJKBAAR = /^(application\/pdf|image\/(png|jpeg|webp|gif))$/;

function extensie(naam: string) {
  const ext = naam.split(".").pop()?.toUpperCase() ?? "";
  return ext.length <= 4 ? ext : "";
}

export function Bestanden() {
  const { pad, isBeheer, klantId } = usePortaal();
  const { data, fout, laden, herlaad } = useData<{ bestanden: Bestand[] }>(pad("bestanden"));
  const [filter, setFilter] = useState<BestandSoort | "alles">("alles");
  const [gekozen, setGekozen] = useState<File[]>([]);
  const [bezig, setBezig] = useState(false);
  const [melding, setMelding] = useState<{ soort: "fout" | "ok"; tekst: string } | null>(null);
  const klant = isBeheer ? klantId : null;
  const lijst = (data?.bestanden ?? []).filter((b) => filter === "alles" || b.soort === filter);

  async function upload() {
    setBezig(true);
    setMelding(null);
    const form = new FormData();
    gekozen.forEach((f) => form.append("bestanden", f));
    try {
      await api.upload(pad("bestanden"), form);
      setMelding({
        soort: "ok",
        tekst: gekozen.length === 1 ? "Bestand gedeeld." : `${gekozen.length} bestanden gedeeld.`,
      });
      setGekozen([]);
      await herlaad();
    } catch (err) {
      setMelding({
        soort: "fout",
        tekst: err instanceof Error ? err.message : "Er ging iets mis.",
      });
    } finally {
      setBezig(false);
    }
  }

  return (
    <>
      <PaginaKop
        titel="Bestanden"
        tekst="Logo's, teksten, foto's en documenten: alles wat we met elkaar delen, netjes bij elkaar."
      />
      <Kaart
        titel={isBeheer ? "Bestanden delen met de klant" : "Bestanden met ons delen"}
        className="pt-formkaart"
      >
        <BestandKiezer bestanden={gekozen} zet={setGekozen} max={10} />
        {melding && <Melding soort={melding.soort}>{melding.tekst}</Melding>}
        {gekozen.length > 0 && (
          <Knop icoon="upload" bezig={bezig} onClick={() => void upload()}>
            {gekozen.length === 1 ? "Bestand delen" : `${gekozen.length} bestanden delen`}
          </Knop>
        )}
      </Kaart>

      <div className="pt-tabs" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.waarde}
            role="tab"
            aria-selected={filter === f.waarde}
            className={filter === f.waarde ? "actief" : ""}
            onClick={() => setFilter(f.waarde)}
          >
            {f.label}
            <span className="pt-tab-aantal">
              {
                (data?.bestanden ?? []).filter((b) => f.waarde === "alles" || b.soort === f.waarde)
                  .length
              }
            </span>
          </button>
        ))}
      </div>
      {fout && <Melding>{fout}</Melding>}
      {laden && !data && <Laden regels={4} />}
      {data && (
        <Kaart className="pt-tabelkaart">
          {lijst.length ? (
            <ul className="pt-bestandlijst">
              {lijst.map((b) => (
                <li key={b.id}>
                  <span
                    className={`pt-bestand-type ${b.type.startsWith("image/") ? "beeld" : b.type === "application/pdf" ? "pdf" : ""}`}
                    aria-hidden="true"
                  >
                    {extensie(b.naam) || <Icoon naam="bestand" />}
                  </span>
                  <span className="pt-rij-hoofd">
                    <span className="pt-lijst-titel">{b.naam}</span>
                    <span className="pt-zacht">
                      {grootte(b.grootte)} ·{" "}
                      {b.vanTeam ? "van W3BVISION" : `van ${b.auteur ?? "jou"}`} ·{" "}
                      {datumKort(b.aangemaakt)}
                      {b.aanvraagId && (
                        <>
                          {" · "}
                          <Link href={`/portaal/aanvragen?id=${b.aanvraagId}`} className="pt-link">
                            bij een aanvraag
                          </Link>
                        </>
                      )}
                    </span>
                  </span>
                  <span className="pt-rij-acties">
                    {BEKIJKBAAR.test(b.type) && (
                      <a
                        className="pt-ikoonknop"
                        href={bestandUrl(b.id, true, klant)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${b.naam} bekijken`}
                        title="Bekijken"
                      >
                        <Icoon naam="oog" />
                      </a>
                    )}
                    <a
                      className="pt-ikoonknop"
                      href={bestandUrl(b.id, false, klant)}
                      aria-label={`${b.naam} downloaden`}
                      title="Downloaden"
                    >
                      <Icoon naam="download" />
                    </a>
                    {b.magWissen && (
                      <button
                        type="button"
                        className="pt-ikoonknop"
                        aria-label={`${b.naam} verwijderen`}
                        title="Verwijderen"
                        onClick={async () => {
                          if (!confirm(`"${b.naam}" verwijderen?`)) return;
                          try {
                            await api.del(pad(`bestanden/${b.id}`));
                            await herlaad();
                          } catch (err) {
                            setMelding({
                              soort: "fout",
                              tekst: err instanceof Error ? err.message : "Er ging iets mis.",
                            });
                          }
                        }}
                      >
                        <Icoon naam="prullenbak" />
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Leeg
              icoon="bestanden"
              titel="Nog geen bestanden"
              tekst="Sleep hierboven je logo, teksten of foto's om ze met ons te delen."
            />
          )}
        </Kaart>
      )}
    </>
  );
}
