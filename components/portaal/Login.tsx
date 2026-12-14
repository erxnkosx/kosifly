"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "./api";
import { Icoon, Melding } from "./ui";

/** Inloggen met e-mailadres en een code van zes cijfers per mail (geen wachtwoord). */
export function Login() {
  const router = useRouter();
  const zoek = useSearchParams();
  const [stap, setStap] = useState<"mail" | "code" | "app">("mail");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [appCode, setAppCode] = useState("");
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const codeVeld = useRef<HTMLInputElement>(null);
  const appVeld = useRef<HTMLInputElement>(null);

  const terug = (() => {
    const t = zoek.get("terug");
    return t && t.startsWith("/portaal") && !t.startsWith("//") ? t : "/portaal";
  })();

  // Al ingelogd? Meteen door.
  useEffect(() => {
    fetch("/api/portaal/sessie", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((s: { ingelogd?: boolean }) => s.ingelogd && router.replace(terug))
      .catch(() => undefined);
  }, [router, terug]);
  useEffect(() => {
    if (stap === "code") codeVeld.current?.focus();
    if (stap === "app") appVeld.current?.focus();
  }, [stap]);

  async function vraagCode(e?: FormEvent) {
    e?.preventDefault();
    setBezig(true);
    setFout(null);
    try {
      const out = await api.post<{ ok: true; devCode?: string }>("login/code", { email });
      setDevCode(out.devCode ?? null);
      setCode("");
      setAppCode("");
      setStap("code");
    } catch (err) {
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
    } finally {
      setBezig(false);
    }
  }

  async function logIn(e: FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    try {
      const out = await api.post<{ ok?: true; tweedeStap?: true }>("login/verifieer", {
        email,
        code,
        ...(stap === "app" ? { app: appCode } : {}),
      });
      if (out.tweedeStap) {
        setStap("app");
        setBezig(false);
        return;
      }
      router.replace(terug);
    } catch (err) {
      if (stap === "app") setAppCode("");
      setFout(err instanceof Error ? err.message : "Er ging iets mis.");
      setBezig(false);
    }
  }

  return (
    <div className="pt-login">
      <a href="/" className="pt-login-merk" aria-label="W3BVISION, naar de site">
        <img src="/brand/w3bvision-logo-wit.svg" alt="W3BVISION" width={168} height={34} />
      </a>
      <div className="pt-login-kaart" role="main" id="main-content">
        <p className="pt-login-label">Klantenportaal</p>

        {stap === "mail" ? (
          <form onSubmit={vraagCode} noValidate={false}>
            <h1 className="pt-login-titel">Log in met je e-mailadres</h1>
            <p className="pt-login-tekst">
              Je krijgt een code van zes cijfers per mail. Een wachtwoord heb je niet nodig.
            </p>
            <label className="pt-veld">
              <span className="pt-veld-label">E-mailadres</span>
              <input
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="naam@bedrijf.be"
              />
            </label>
            {fout && <Melding>{fout}</Melding>}
            <button className="pt-knop primair breed" disabled={bezig || !email}>
              <span>{bezig ? "Even geduld…" : "Stuur me een code"}</span>
              <Icoon naam="pijl" />
            </button>
          </form>
        ) : stap === "app" ? (
          <form onSubmit={logIn}>
            <h1 className="pt-login-titel">Nog één stap</h1>
            <p className="pt-login-tekst">
              Open je app voor inlogcodes (bv. Google Authenticator of Microsoft Authenticator) en
              vul de code van W3BVISION in.
            </p>
            <label className="pt-veld">
              <span className="pt-veld-label">Code uit je app</span>
              <input
                ref={appVeld}
                className="pt-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9 ]*"
                maxLength={7}
                required
                value={appCode}
                onChange={(e) => setAppCode(e.target.value.replace(/[^\d ]/g, ""))}
                placeholder="000 000"
              />
            </label>
            {fout && <Melding>{fout}</Melding>}
            <button
              className="pt-knop primair breed"
              disabled={bezig || appCode.replace(/\D/g, "").length !== 6}
            >
              <span>{bezig ? "Even geduld…" : "Inloggen"}</span>
              <Icoon naam="pijl" />
            </button>
            <div className="pt-login-opnieuw">
              <button
                type="button"
                className="pt-link"
                onClick={() => {
                  setStap("mail");
                  setFout(null);
                }}
              >
                Opnieuw beginnen
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={logIn}>
            <h1 className="pt-login-titel">Check je mailbox</h1>
            <p className="pt-login-tekst">
              Als <strong>{email}</strong> toegang heeft, staat er nu een code in je mailbox. Kijk
              ook even bij spam.
            </p>
            <label className="pt-veld">
              <span className="pt-veld-label">Code</span>
              <input
                ref={codeVeld}
                className="pt-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9 ]*"
                maxLength={7}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, ""))}
                placeholder="000 000"
              />
            </label>
            {devCode && <Melding soort="info">Lokale test: de code is {devCode}</Melding>}
            {fout && <Melding>{fout}</Melding>}
            <button
              className="pt-knop primair breed"
              disabled={bezig || code.replace(/\D/g, "").length !== 6}
            >
              <span>{bezig ? "Even geduld…" : "Inloggen"}</span>
              <Icoon naam="pijl" />
            </button>
            <div className="pt-login-opnieuw">
              <button
                type="button"
                className="pt-link"
                onClick={() => void vraagCode()}
                disabled={bezig}
              >
                Nieuwe code sturen
              </button>
              <button
                type="button"
                className="pt-link"
                onClick={() => {
                  setStap("mail");
                  setFout(null);
                }}
              >
                Ander e-mailadres
              </button>
            </div>
          </form>
        )}
      </div>
      <p className="pt-login-voet">
        Nog geen toegang? Mail <a href="mailto:info@w3bvision.be">info@w3bvision.be</a> ·{" "}
        <a href="/">Terug naar de site</a>
      </p>
    </div>
  );
}
