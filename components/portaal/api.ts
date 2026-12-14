"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Gesprekken met /api/portaal (functions/api/portaal/[[pad]].ts). */
export class ApiFout extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function vraag<T>(pad: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/portaal/${pad}`, { credentials: "same-origin", ...init });
  } catch {
    throw new ApiFout("Geen verbinding. Controleer je internet en probeer opnieuw.", 0);
  }
  const data = (await res.json().catch(() => ({}))) as { fout?: string };
  if (res.status === 401 && !pad.startsWith("login")) {
    const terug = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/portaal/login?terug=${terug}`;
  }
  if (!res.ok) throw new ApiFout(data.fout ?? "Er ging iets mis.", res.status);
  return data as T;
}

const jsonInit = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body ?? {}),
});

export const api = {
  get: <T>(pad: string) => vraag<T>(pad),
  post: <T = { ok: true }>(pad: string, body?: unknown) => vraag<T>(pad, jsonInit("POST", body)),
  patch: <T = { ok: true }>(pad: string, body?: unknown) => vraag<T>(pad, jsonInit("PATCH", body)),
  del: <T = { ok: true }>(pad: string) => vraag<T>(pad, { method: "DELETE" }),
  upload: <T = { ok: true }>(pad: string, form: FormData) =>
    vraag<T>(pad, { method: "POST", body: form }),
};

/** Plakt ?klant=<id> aan een pad (nodig voor beheer, onschadelijk voor een klant). */
export function metKlant(pad: string, klantId: string | null) {
  if (!klantId) return pad;
  return `${pad}${pad.includes("?") ? "&" : "?"}klant=${encodeURIComponent(klantId)}`;
}

export const bestandUrl = (id: string, bekijk = false, klantId: string | null = null) =>
  `/api/portaal/${metKlant(`bestanden/${id}${bekijk ? "?bekijk=1" : ""}`, klantId)}`;

/** Haalt gegevens op en laadt opnieuw met herlaad(); pad null = (nog) niets ophalen. */
export function useData<T>(pad: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [fout, setFout] = useState<string | null>(null);
  const [laden, setLaden] = useState(true);
  const teller = useRef(0);

  const herlaad = useCallback(async () => {
    if (!pad) return;
    const mijn = ++teller.current;
    setLaden(true);
    try {
      const out = await api.get<T>(pad);
      if (mijn === teller.current) {
        setData(out);
        setFout(null);
      }
    } catch (e) {
      if (mijn === teller.current) setFout(e instanceof Error ? e.message : "Er ging iets mis.");
    } finally {
      if (mijn === teller.current) setLaden(false);
    }
  }, [pad]);

  useEffect(() => {
    setData(null);
    void herlaad();
  }, [herlaad]);

  return { data, fout, laden, herlaad };
}
