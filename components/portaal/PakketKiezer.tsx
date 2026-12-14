"use client";

import {
  BASIS_OPTIES,
  EXTRA_OPTIES,
  ONDERHOUD_OPTIES,
  SEO_OPTIES,
  extraNamen,
  inbegrepen,
  pakketTekst,
  schoonKeuze,
  type Optie,
  type PakketKeuze,
} from "@/lib/portaal/pakket";
import { Icoon, Veld } from "./ui";

const label = (o: Optie) => (o.prijs ? `${o.naam} · ${o.prijs}` : o.naam);

function Opties({ lijst }: { lijst: Optie[] }) {
  const groepen = [...new Set(lijst.map((o) => o.groep))];
  return groepen.map((groep) =>
    groep ? (
      <optgroup key={groep} label={groep}>
        {lijst
          .filter((o) => o.groep === groep)
          .map((o) => (
            <option key={o.id} value={o.id}>
              {label(o)}
            </option>
          ))}
      </optgroup>
    ) : (
      lijst
        .filter((o) => !o.groep)
        .map((o) => (
          <option key={o.id} value={o.id}>
            {label(o)}
          </option>
        ))
    ),
  );
}

/** Pakket, onderhoud en lokale SEO uit de prijslijst kiezen, extra's aanvinken en zien wat de klant te zien krijgt. */
export function PakketKiezer({
  waarde,
  onChange,
}: {
  waarde: PakketKeuze;
  onChange: (keuze: PakketKeuze) => void;
}) {
  const zet = (deel: Partial<PakketKeuze>) => onChange({ ...waarde, ...deel });
  const inPakket = inbegrepen(waarde.basis);
  const basisNaam = BASIS_OPTIES.find((o) => o.id === waarde.basis)?.naam;
  const schoon = schoonKeuze(waarde);
  const tekst = pakketTekst(schoon);
  const extras = extraNamen(schoon);

  return (
    <div className="pt-pakketkiezer">
      <div className="pt-form-rij drie">
        <Veld label="Pakket">
          <select value={waarde.basis} onChange={(e) => zet({ basis: e.target.value })}>
            <option value="">Geen vast pakket</option>
            <Opties lijst={BASIS_OPTIES} />
          </select>
        </Veld>
        <Veld label="Onderhoud">
          <select value={waarde.onderhoud} onChange={(e) => zet({ onderhoud: e.target.value })}>
            <option value="">Geen onderhoud</option>
            <Opties lijst={ONDERHOUD_OPTIES} />
          </select>
        </Veld>
        <Veld label="Lokale SEO">
          <select value={waarde.seo} onChange={(e) => zet({ seo: e.target.value })}>
            <option value="">Geen lokale SEO</option>
            <Opties lijst={SEO_OPTIES} />
          </select>
        </Veld>
      </div>

      <fieldset className="pt-keuzes pt-extras">
        <legend className="pt-veld-label">Extra&rsquo;s</legend>
        {EXTRA_OPTIES.map((o) => {
          const zit = inPakket.includes(o.id);
          const aan = zit || waarde.extras.includes(o.id);
          return (
            <label
              key={o.id}
              className={`pt-keuze pt-extra${aan ? " actief" : ""}${zit ? " inbegrepen" : ""}`}
            >
              <input
                type="checkbox"
                checked={aan}
                disabled={zit}
                onChange={(e) =>
                  zet({
                    extras: e.target.checked
                      ? [...waarde.extras, o.id]
                      : waarde.extras.filter((id) => id !== o.id),
                  })
                }
              />
              <span className="pt-extra-vak" aria-hidden="true">
                {aan && <Icoon naam="check" />}
              </span>
              <span className="pt-keuze-titel">{o.naam}</span>
              {zit && <span className="pt-keuze-tekst">Zit al in {basisNaam}</span>}
            </label>
          );
        })}
      </fieldset>

      <Veld label="Iets anders" hint="Wat niet in de lijst staat, bv. 3D-visualiser. Komt achter het pakket.">
        <input
          maxLength={80}
          value={waarde.eigen}
          onChange={(e) => zet({ eigen: e.target.value })}
        />
      </Veld>

      <div className="pt-pakket-voorbeeld">
        <span className="pt-veld-label">De klant ziet</span>
        <p>
          {tekst ?? <span className="pt-zacht">Geen pakket</span>}
          {extras.length > 0 && (
            <span className="pt-zacht pt-blok">Extra&rsquo;s: {extras.join(", ")}</span>
          )}
        </p>
      </div>
    </div>
  );
}
