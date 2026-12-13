/**
 * `npm run rapport -- overzicht`: toont wat het gekoppelde Google-account ziet, met de waarden die je in
 * rapporten/klanten/<klant>.json zet (searchConsole, analytics, bedrijfsprofiel.account en .locatie).
 */
import { google } from "./google.mjs";

async function tryList(title, fn) {
  console.log(`\n${title}`);
  try {
    const lines = await fn();
    console.log(lines.length ? lines.map((l) => `  ${l}`).join("\n") : "  (niets gevonden)");
  } catch (error) {
    console.log(`  ! ${error.message}`);
  }
}

export async function overview() {
  await tryList("Search Console (searchConsole)", async () => {
    const a = await google("https://www.googleapis.com/webmasters/v3/sites");
    return (a.siteEntry ?? []).map((s) => `${s.siteUrl}  (${s.permissionLevel})`);
  });
  await tryList("Google Analytics 4 (analytics)", async () => {
    const a = await google(
      "https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200",
    );
    return (a.accountSummaries ?? []).flatMap((acc) =>
      (acc.propertySummaries ?? []).map(
        (p) => `${p.property.replace("properties/", "")}  ${p.displayName}`,
      ),
    );
  });
  await tryList("Bedrijfsprofielen (bedrijfsprofiel.account en .locatie)", async () => {
    const a = await google("https://mybusinessaccountmanagement.googleapis.com/v1/accounts");
    const out = [];
    for (const acc of a.accounts ?? []) {
      const l = await google(
        `https://mybusinessbusinessinformation.googleapis.com/v1/${acc.name}/locations?readMask=name,title&pageSize=100`,
      );
      for (const loc of l.locations ?? []) out.push(`${acc.name}  ${loc.name}  ${loc.title}`);
    }
    return out;
  });
}
