/**
 * Test van functions/api/contact.ts met een nagebootste Resend (er vertrekt geen echte mail):
 * melding naar het team, bevestiging (template 01) naar de klant, gecontroleerde voornaam,
 * geen vrije tekst in de bevestiging en de juiste foutcodes.
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Node leest TypeScript zelf, maar wil bij imports een extensie; vul ".ts" aan zoals de bundler doet.
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (specifier.startsWith(".") && !/\.[cm]?[jt]s$/.test(specifier)) {
        return next(`${specifier}.ts`, context);
      }
      throw error;
    }
  },
});
process.removeAllListeners("warning");

const { onRequestPost } = await import("../functions/api/contact.ts");

const SITE = "https://w3bvision.pages.dev";
let calls = [];
let resendStatus = 200;
globalThis.fetch = async (url, init) => {
  // De logo's die als bijlage meegaan (op *.pages.dev): een paar vaste bytes volstaan.
  if (!init || init.method !== "POST") return new Response(new Uint8Array([137, 80, 78, 71]));
  calls.push({ url: String(url), headers: init.headers, body: JSON.parse(init.body) });
  return new Response(JSON.stringify({ id: "test" }), { status: resendStatus });
};

async function post(body, env = { RESEND_API_KEY: "re_test" }) {
  calls = [];
  const pending = [];
  const response = await onRequestPost({
    request: new Request(`${SITE}/api/contact`, {
      method: "POST",
      headers: { Origin: SITE, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    env,
    waitUntil: (p) => pending.push(p),
  });
  await Promise.all(pending);
  return { status: response.status, json: await response.json(), calls };
}

const lead = {
  name: "Sarah Peeters",
  email: "sarah@voorbeeld.be",
  bericht: "Wij willen <b>een nieuwe site</b> http://spam.example",
  type: "bericht",
  topics: ["Website", "Lokale SEO"],
  budget: "2000-5000",
  planning: "Binnen 1 à 3 maanden",
};

// 1. Normale aanvraag: twee mails, eerst het team, dan de klant.
{
  const { status, json, calls } = await post(lead);
  assert.equal(status, 200);
  assert.match(json.referentie, /^W3B-[0-9A-F]{6}$/);
  assert.equal(calls.length, 2);
  const [team, klant] = calls.map((c) => c.body);
  assert.ok(calls.every((c) => c.url === "https://api.resend.com/emails"));
  assert.equal(calls[0].headers.Authorization, "Bearer re_test");
  assert.equal(calls[0].headers["Idempotency-Key"], `${json.referentie}-team`);
  assert.deepEqual(team.to, ["info@w3bvision.be"]);
  assert.equal(team.reply_to, "sarah@voorbeeld.be");
  assert.match(team.html, /&lt;b&gt;een nieuwe site&lt;\/b&gt;/, "teammail is HTML-veilig");
  assert.deepEqual(klant.to, ["sarah@voorbeeld.be"]);
  assert.equal(klant.reply_to, "info@w3bvision.be");
  assert.equal(klant.from, "W3BVISION <info@w3bvision.be>");
  assert.match(klant.html, /Bedankt, Sarah\./);
  assert.match(klant.html, /Website, Lokale SEO/);
  assert.match(klant.html, /€ 2\.000 – 5\.000/);
  assert.match(klant.html, /Binnen 1 à 3 maanden/);
  assert.ok(klant.html.includes(json.referentie));
  // Op *.pages.dev: geen links of afbeeldingen naar dat adres (spamfilters), de logo's zitten in de mail.
  assert.ok(!klant.html.includes("pages.dev"), "geen links naar pages.dev in de bevestiging");
  assert.ok(klant.html.includes('src="cid:logo-w3bvision.png"'));
  assert.ok(klant.html.includes('src="cid:woordmerk-wit.png"'));
  assert.ok(!klant.html.includes("Bekijk onze cases"));
  assert.deepEqual(
    klant.attachments.map((a) => [a.content_id, a.content]),
    [
      ["logo-w3bvision.png", "iVBORw=="],
      ["woordmerk-wit.png", "iVBORw=="],
    ],
  );
  assert.ok(!team.attachments, "teammail zonder bijlagen");
  assert.ok(!/\{\{/.test(klant.html), "geen lege velden in de bevestiging");
  assert.ok(!klant.html.includes("spam.example"), "geen vrije tekst in de bevestiging");
  assert.ok(!klant.html.includes("BTW"), "btw-regel weg zonder btw-nummer");
}

// 2. Rare naam, audit, btw-nummer en eigen site-adres.
{
  const { calls } = await post(
    { name: "http://evil.example", email: "a@b.be", type: "audit", topics: ["Website-audit"] },
    { RESEND_API_KEY: "re_test", SITE_URL: "https://w3bvision.be/", BTW_NUMMER: "BE 0123.456.789" },
  );
  const klant = calls[1].body;
  assert.match(klant.html, /Bedankt\.<br>/);
  assert.ok(!klant.html.includes("evil.example"));
  assert.match(klant.html, /Gratis website-audit/);
  assert.match(klant.html, />Gratis</);
  assert.ok(klant.html.includes("https://w3bvision.be/email/logo-w3bvision.png"));
  assert.ok(
    klant.html.includes('href="https://w3bvision.be/projecten"'),
    "eigen domein: links blijven",
  );
  assert.ok(!klant.attachments, "eigen domein: geen bijlagen");
  assert.ok(klant.html.includes("BTW BE 0123.456.789"));
}

// 3. Resend weigert de teammail: foutmelding en geen bevestiging.
{
  resendStatus = 500;
  const { status, calls } = await post(lead);
  assert.equal(status, 502);
  assert.equal(calls.length, 1);
  resendStatus = 200;
}

// 4. Niets ingesteld: 503. Honeypot: stil succes zonder mail.
{
  assert.equal((await post(lead, {})).status, 503);
  const bot = await post({ ...lead, bedrijfsfax: "x" });
  assert.equal(bot.status, 200);
  assert.equal(bot.calls.length, 0);
}

// 5. Enkel webhook (zoals vroeger): geen Resend-mails.
{
  const { status, calls } = await post(lead, { CONTACT_WEBHOOK_URL: "https://hook.example/x" });
  assert.equal(status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://hook.example/x");
}

console.log("Contact mail checks passed.");
