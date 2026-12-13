/**
 * Toegang tot de Google-API's met één Google-account dat bij elke klant toegang heeft tot Search Console,
 * Analytics en het Bedrijfsprofiel. `koppel` haalt eenmalig een refresh-token op en zet het in .env.local;
 * daarna vraagt `accessToken` telkens een kortlevend toegangstoken aan.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { root } from "../lib/mail.mjs";

export const SCOPES = [
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/analytics.readonly",
  "https://www.googleapis.com/auth/business.manage",
];
const TOKEN_URL = "https://oauth2.googleapis.com/token";

const client = () => {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!id || !secret)
    throw new Error(
      "GOOGLE_CLIENT_ID en GOOGLE_CLIENT_SECRET ontbreken in .env.local (zie rapporten/LEESMIJ.md)",
    );
  return { id, secret };
};

export const googleConfigured = () =>
  Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN,
  );

let cached = null;
export async function accessToken() {
  if (cached && cached.until > Date.now()) return cached.token;
  const { id, secret } = client();
  if (!process.env.GOOGLE_REFRESH_TOKEN)
    throw new Error("GOOGLE_REFRESH_TOKEN ontbreekt: draai eerst npm run rapport -- koppel");
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: id,
      client_secret: secret,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(`Google-token: ${answer.error_description || answer.error}`);
  cached = { token: answer.access_token, until: Date.now() + (answer.expires_in - 60) * 1000 };
  return cached.token;
}

/** GET of POST naar een Google-API, met een duidelijke fout als Google weigert. */
export async function google(url, body) {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) {
    const reason = answer.error?.message || response.statusText;
    throw new Error(`${new URL(url).host} antwoordde ${response.status}: ${reason}`);
  }
  return answer;
}

/** Zet KEY=waarde in .env.local, zonder de andere regels aan te raken. */
function writeEnv(key, value) {
  const file = path.join(root, ".env.local");
  const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split(/\r?\n/) : [];
  const at = lines.findIndex((l) => l.startsWith(`${key}=`));
  if (at >= 0) lines[at] = `${key}=${value}`;
  else lines.push(`${key}=${value}`);
  fs.writeFileSync(file, lines.filter((l, i) => l || i < lines.length - 1).join("\n") + "\n");
}

/**
 * Eenmalig: open de toestemmingspagina van Google in je browser, log in met het account dat toegang heeft
 * tot je klanten, en het token komt in .env.local. Het token wordt niet op het scherm getoond.
 */
export async function connect() {
  const { id, secret } = client();
  const state = crypto.randomBytes(16).toString("hex");
  const verifier = crypto.randomBytes(48).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");

  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: id,
      redirect_uri: redirect,
      response_type: "code",
      scope: SCOPES.join(" "),
      access_type: "offline",
      prompt: "consent",
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
    });
  console.log(`Open deze link in je browser en geef toegang:\n\n${url}\n\nWachten op Google...`);

  const code = await new Promise((resolve, reject) => {
    server.on("request", (req, res) => {
      const params = new URL(req.url, redirect).searchParams;
      if (!params.get("code") && !params.get("error")) return res.end();
      const ok = params.get("state") === state && params.get("code");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(ok ? "<p>Gekoppeld. Je mag dit venster sluiten.</p>" : "<p>Koppelen mislukt.</p>");
      server.close();
      ok
        ? resolve(params.get("code"))
        : reject(new Error(params.get("error") || "ongeldige state"));
    });
  });

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: id,
      client_secret: secret,
      code,
      code_verifier: verifier,
      redirect_uri: redirect,
      grant_type: "authorization_code",
    }),
  });
  const answer = await response.json();
  if (!response.ok || !answer.refresh_token)
    throw new Error(
      `Google gaf geen refresh-token: ${answer.error_description || answer.error || "onbekend"}`,
    );
  writeEnv("GOOGLE_REFRESH_TOKEN", answer.refresh_token);
  console.log("Gekoppeld: GOOGLE_REFRESH_TOKEN staat in .env.local.");
}
