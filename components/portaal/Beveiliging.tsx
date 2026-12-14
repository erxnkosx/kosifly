"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { encode } from "uqr";
import { api } from "./api";
import { usePortaal } from "./Shell";
import { Badge, Kaart, Knop, Melding } from "./ui";

/** Een QR-code als SVG-pad, zonder innerHTML. */
function QrCode({ tekst }: { tekst: string }) {
  const qr = useMemo(() => encode(tekst, { ecc: "M", border: 2 }), [tekst]);
  const pad = useMemo(() => {
    let d = "";
    qr.data.forEach((rij, y) =>
      rij.forEach((zwart, x) => {
        if (zwart) d += `M${x} ${y}h1v1h-1z`;
      }),
    );
    return d;
  }, [qr]);
  return (
    <svg
      className="pt-qr"
      viewBox={`0 0 ${qr.size} ${qr.size}`}
      role="img"
      aria-label="QR-code om in je app te scannen"
      shapeRendering="crispEdges"
    >
      <rect width={qr.size} height={qr.size} fill="#fff" />
      <path d={pad} fill="#12141b" />
    </svg>
  );
}

/** Overal uitloggen (iedereen) en tweestapsverificatie met een app (beheer, op de pagina Beheer). */
export function Beveiliging() {
  const { ik, isBeheer, herlaadIk } = usePortaal();
  const router = useRouter();
  const [instellen, setInstellen] = useState<{ geheim: string; uri: string } | null>(null);
  const [code, setCode] = useState("");
  const [bezig, setBezig] = useState<string | null>(null);
  const [fout, setFout] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function doe(wat: string, actie: () => Promise<void>) {
    setBezig(wat);
    setFout(null);
    setOk(null);
    try {
      await actie();
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(null);
    }
  }

  const start = () =>
    doe("start", async () => {
      setInstellen(await api.post<{ geheim: string; uri: string }>("tweestaps/start", {}));
      setCode("");
    });

  const bevestig = (e: FormEvent) => {
    e.preventDefault();
    return doe("bevestig", async () => {
      await api.post("tweestaps/bevestig", { code });
      setInstellen(null);
      setCode("");
      await herlaadIk();
      setOk("Tweestapsverificatie staat aan. Je andere toestellen zijn uitgelogd.");
    });
  };

  const zetUit = (e: FormEvent) => {
    e.preventDefault();
    return doe("uit", async () => {
      await api.post("tweestaps/uit", { code });
      setCode("");
      await herlaadIk();
      setOk("Tweestapsverificatie staat uit.");
    });
  };

  const overalUit = () => {
    if (!confirm("Overal uitloggen, ook hier? Je logt daarna opnieuw in met een code.")) return;
    return doe("overal", async () => {
      await api.post("uitloggen/overal", {});
      router.replace("/portaal/login");
    });
  };

  const codeVeld = (
    <input
      className="pt-code pt-code-klein"
      aria-label="Code uit je app"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9 ]*"
      maxLength={7}
      required
      value={code}
      onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, ""))}
      placeholder="000 000"
    />
  );
  const zesCijfers = code.replace(/\D/g, "").length === 6;

  return (
    <Kaart
      titel="Beveiliging"
      actie={
        isBeheer ? (
          <Badge waarde={ik.tweestaps ? "klaar" : "wacht"} label={ik.tweestaps ? "Tweestaps aan" : "Tweestaps uit"} />
        ) : undefined
      }
    >
      {isBeheer && (
        <div className="pt-beveiliging-blok">
          <p className="pt-veld-label">Tweestapsverificatie</p>
          {ik.tweestaps ? (
            <form className="pt-form" onSubmit={zetUit}>
              <p className="pt-zacht">
                Na de code per mail vraagt het portaal ook een code uit je app. Wie je mailbox
                binnenraakt, kan zo nog niet bij je klanten.
              </p>
              <p className="pt-zacht">Uitzetten? Vul de code in die je app nu toont.</p>
              <div className="pt-ai-rij">
                {codeVeld}
                <Knop type="submit" soort="secundair" bezig={bezig === "uit"} disabled={!zesCijfers}>
                  Uitzetten
                </Knop>
              </div>
            </form>
          ) : instellen ? (
            <form className="pt-form" onSubmit={bevestig}>
              <ol className="pt-stappenlijst">
                <li>
                  Open een app voor inlogcodes op je gsm, zoals Google Authenticator of Microsoft
                  Authenticator, en scan deze code.
                </li>
              </ol>
              <QrCode tekst={instellen.uri} />
              <p className="pt-zacht">
                Scannen lukt niet? Typ deze sleutel in je app:{" "}
                <code className="pt-sleutel">{instellen.geheim.match(/.{1,4}/g)?.join(" ")}</code>
              </p>
              <ol className="pt-stappenlijst" start={2}>
                <li>Vul de code van zes cijfers in die je app toont.</li>
              </ol>
              <div className="pt-ai-rij">
                {codeVeld}
                <Knop type="submit" icoon="schild" bezig={bezig === "bevestig"} disabled={!zesCijfers}>
                  Aanzetten
                </Knop>
              </div>
              <button type="button" className="pt-link" onClick={() => setInstellen(null)}>
                Annuleren
              </button>
            </form>
          ) : (
            <>
              <p className="pt-zacht">
                Je ziet alle klanten. Zet daarom een tweede stap aan: na de code per mail vraagt het
                portaal ook een code uit een app op je gsm.
              </p>
              <Knop icoon="schild" soort="secundair" bezig={bezig === "start"} onClick={start}>
                Instellen
              </Knop>
            </>
          )}
        </div>
      )}
      <div className="pt-beveiliging-blok">
        <p className="pt-veld-label">Overal uitloggen</p>
        <p className="pt-zacht">
          Een gsm of laptop kwijt, of ingelogd op een computer die niet van jou is? Hiermee log je
          op alle toestellen uit, ook hier.
        </p>
        <Knop soort="stil" icoon="uit" bezig={bezig === "overal"} onClick={overalUit}>
          Overal uitloggen
        </Knop>
      </div>
      {ok && <Melding soort="ok">{ok}</Melding>}
      {fout && <Melding>{fout}</Melding>}
    </Kaart>
  );
}
