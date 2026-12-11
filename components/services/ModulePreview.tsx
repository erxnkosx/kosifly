import type { CSSProperties, ReactNode } from "react";

/*
 * Voorbeeldschermen van de zes softwaremodules op /diensten/web-apps (stijl: module-picker.css).
 * Alle namen en cijfers zijn fictief en dienen enkel als illustratie.
 */

const i = (n: number) => ({ "--i": n }) as CSSProperties;

function Window({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="mx-window">
      <div className="mx-bar">
        <span className="mx-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="mx-url">app.jouwbedrijf.be/{path}</span>
        <span className="mx-avatar">JD</span>
      </div>
      <div className="mx-body">{children}</div>
    </div>
  );
}

const FileIcon = ({ ext }: { ext: string }) => (
  <span className={"mx-file is-" + ext}>{ext.toUpperCase()}</span>
);

function Portal() {
  const steps = ["Ontvangen", "In behandeling", "Afgerond"];
  const docs = [
    ["pdf", "Offerte_badkamer.pdf", "Ondertekend", "ok"],
    ["dwg", "Grondplan_v2.dwg", "Bekeken", "plain"],
    ["pdf", "Factuur_2026-041.pdf", "Te betalen", "due"],
  ];
  return (
    <Window path="dossier/peeters">
      <div className="mx-head">
        <div>
          <small>Dossier #2026-118</small>
          <strong>Badkamerrenovatie · Peeters</strong>
        </div>
        <span className="mx-pill is-busy">In behandeling</span>
      </div>
      <ol className="mx-steps">
        {steps.map((s, n) => (
          <li key={s} className={n < 1 ? "is-done" : n === 1 ? "is-now" : ""}>
            <b>{n < 1 ? "✓" : n + 1}</b>
            {s}
          </li>
        ))}
      </ol>
      <ul className="mx-docs">
        {docs.map(([ext, name, status, tone], n) => (
          <li key={name} style={i(n)}>
            <FileIcon ext={ext} />
            <span>{name}</span>
            <span className={"mx-pill is-" + tone}>{status}</span>
          </li>
        ))}
      </ul>
      <div className="mx-split">
        <div className="mx-drop">
          <b>↑</b>Sleep bestanden hierheen
        </div>
        <div className="mx-msg">
          <span className="mx-avatar is-brand">K</span>
          <p>
            <strong>Nieuw bericht</strong>De tegels zijn besteld, plaatsing vanaf 18 maart.
          </p>
        </div>
      </div>
    </Window>
  );
}

function Dashboards() {
  const line = [30, 42, 38, 55, 50, 66, 61, 78, 74, 88];
  const pts = line.map((v, n) => `${(n / (line.length - 1)) * 100},${100 - v}`).join(" ");
  const kpis = [
    ["Omzet deze maand", "€ 24.850", "+12,8 %", [4, 6, 5, 7, 6, 9]],
    ["Open dossiers", "18", "+4", [3, 4, 4, 5, 6, 6]],
    ["Gem. doorlooptijd", "6,2 dagen", "−1,1", [8, 7, 7, 6, 6, 5]],
  ] as const;
  return (
    <Window path="overzicht">
      <div className="mx-head">
        <div>
          <small>Bedrijfsoverzicht</small>
          <strong>Oktober 2026</strong>
        </div>
        <span className="mx-live">● Live</span>
      </div>
      <div className="mx-kpis">
        {kpis.map(([label, value, delta, spark], n) => (
          <div key={label} style={i(n)}>
            <small>{label}</small>
            <strong>{value}</strong>
            <span className="mx-delta">{delta}</span>
            <svg viewBox="0 0 50 12" preserveAspectRatio="none" aria-hidden="true">
              <polyline
                points={spark.map((v, k) => `${k * 10},${12 - v}`).join(" ")}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        ))}
      </div>
      <div className="mx-grid2">
        <div className="mx-card">
          <small>Aanvragen per week</small>
          <svg
            className="mx-area"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="mx-area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#9b1027" stopOpacity=".28" />
                <stop offset="1" stopColor="#9b1027" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={`0,100 ${pts} 100,100`} fill="url(#mx-area-fill)" />
            <polyline
              points={pts}
              fill="none"
              stroke="#9b1027"
              strokeWidth="2.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className="mx-card">
          <small>Per team</small>
          <div className="mx-donut" aria-hidden="true" />
          <ul className="mx-legend">
            <li>
              <i />
              Montage 52 %
            </li>
            <li>
              <i />
              Studie 31 %
            </li>
            <li>
              <i />
              Service 17 %
            </li>
          </ul>
        </div>
      </div>
    </Window>
  );
}

function Planning() {
  const days = ["Ma 14", "Di 15", "Wo 16", "Do 17", "Vr 18"];
  const events = [
    { d: 0, t: 0, h: 2, who: "Jens", title: "Werfbezoek Peeters", tone: "a" },
    { d: 1, t: 1, h: 1, who: "Sara", title: "Kennismaking Maes", tone: "b" },
    { d: 2, t: 0, h: 3, who: "Tom", title: "Plaatsing keuken", tone: "c" },
    { d: 3, t: 2, h: 1, who: "Sara", title: "Opmeting Janssens", tone: "b" },
    { d: 4, t: 0, h: 1, who: "Jens", title: "Oplevering", tone: "a" },
    { d: 1, t: 3, h: 1, who: "Tom", title: "Offerte bespreken", tone: "c" },
  ];
  return (
    <Window path="planning">
      <div className="mx-head">
        <div>
          <small>Week 11 · 14 – 18 maart</small>
          <strong>Planning van je team</strong>
        </div>
        <span className="mx-team">
          <span className="mx-avatar is-a">JV</span>
          <span className="mx-avatar is-b">SM</span>
          <span className="mx-avatar is-c">TP</span>
        </span>
      </div>
      <div className="mx-cal">
        <span />
        {days.map((d) => (
          <b key={d}>{d}</b>
        ))}
        {["08:00", "10:00", "13:00", "15:00"].map((t, r) => (
          <span key={t} className="mx-hour" style={{ gridRow: r + 2 }}>
            {t}
          </span>
        ))}
        {events.map((e, n) => (
          <div
            key={e.title}
            className={"mx-event is-" + e.tone}
            style={{ gridColumn: e.d + 2, gridRow: `${e.t + 2} / span ${e.h}`, ...i(n) }}
          >
            <strong>{e.title}</strong>
            {e.who}
          </div>
        ))}
      </div>
      <div className="mx-toast">
        <b>✓</b>
        <span>
          <strong>Nieuwe afspraak geboekt door een klant</strong>
          Do 17 maart · 15:00 · bevestiging en herinnering verstuurd
        </span>
      </div>
    </Window>
  );
}

function Integrations() {
  const nodes = [
    ["Boekhouding", "Facturen", 0, 0],
    ["CRM", "Contacten", 1, 0],
    ["Webshop", "Bestellingen", 2, 0],
    ["Agenda", "Afspraken", 0, 1],
    ["E-mail", "Berichten", 2, 1],
  ] as const;
  return (
    <Window path="koppelingen">
      <div className="mx-head">
        <div>
          <small>Koppelingen</small>
          <strong>Alles praat met elkaar</strong>
        </div>
        <span className="mx-live">● Gesynchroniseerd</span>
      </div>
      <div className="mx-hub">
        <svg viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true">
          {[
            [50, 22],
            [150, 22],
            [250, 22],
            [50, 128],
            [250, 128],
          ].map(([x, y]) => (
            <line key={x + "-" + y} x1="150" y1="75" x2={x} y2={y} />
          ))}
        </svg>
        <div className="mx-core">
          <img src="/brand/w3bvision-icoon-negatief.svg" alt="" width={14} height={14} />
          Jouw platform
        </div>
        {nodes.map(([title, sub, col, row], n) => (
          <div
            key={title}
            className="mx-node"
            style={{ left: ["12%", "50%", "88%"][col], top: ["11%", "89%"][row], ...i(n) }}
          >
            <strong>{title}</strong>
            {sub}
          </div>
        ))}
      </div>
      <ul className="mx-log">
        <li style={i(0)}>
          <time>09:42</time>Factuur 2026-041 doorgezet naar de boekhouding<b>✓</b>
        </li>
        <li style={i(1)}>
          <time>09:38</time>Nieuwe klant Peeters toegevoegd aan het CRM<b>✓</b>
        </li>
        <li style={i(2)}>
          <time>09:15</time>Webshopbestelling #881 omgezet in een dossier<b>✓</b>
        </li>
      </ul>
    </Window>
  );
}

function Security() {
  const users = [
    ["JD", "Julie De Smet", "Beheerder", [1, 1, 1]],
    ["TP", "Tom Peeters", "Medewerker", [1, 1, 0]],
    ["SM", "Sarah Maes", "Klant", [1, 0, 0]],
  ] as const;
  return (
    <Window path="beheer/toegang">
      <div className="mx-shield">
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z" />
            <path d="M8.5 12.3l2.4 2.4 4.6-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div>
          <strong>Je omgeving is beveiligd</strong>
          Versleutelde verbinding · laatste back-up vannacht 03:00
        </div>
      </div>
      <div className="mx-perm">
        <span />
        <b>Bekijken</b>
        <b>Bewerken</b>
        <b>Exporteren</b>
        {users.map(([ini, name, role, rights], n) => (
          <div key={name} className="mx-perm-row" style={i(n)}>
            <span className="mx-user">
              <span className="mx-avatar">{ini}</span>
              <span>
                <strong>{name}</strong>
                {role}
              </span>
            </span>
            {rights.map((r, k) => (
              <span key={k} className={"mx-check" + (r ? " is-on" : "")}>
                {r ? "✓" : "–"}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mx-chips">
        <span>Servers in de EU</span>
        <span>Dagelijkse back-ups</span>
        <span>Activiteit gelogd</span>
        <span>Gegevens exporteren of wissen</span>
      </div>
    </Window>
  );
}

function Growth() {
  const phases = [
    {
      tag: "Fase 1 · nu",
      title: "Klantenportaal",
      users: "5 gebruikers",
      mods: ["Dossiers", "Documenten"],
      state: "done",
    },
    {
      tag: "Fase 2 · na 6 maanden",
      title: "+ Planning",
      users: "12 gebruikers",
      mods: ["Agenda", "Herinneringen"],
      state: "done",
    },
    {
      tag: "Fase 3 · volgend jaar",
      title: "+ Koppelingen",
      users: "25 gebruikers",
      mods: ["Boekhouding", "Webshop"],
      state: "next",
    },
  ];
  return (
    <Window path="modules">
      <div className="mx-head">
        <div>
          <small>Jouw platform</small>
          <strong>Groeit mee, stap voor stap</strong>
        </div>
        <span className="mx-pill is-ok">Zelfde basis</span>
      </div>
      <ol className="mx-phases">
        {phases.map((p, n) => (
          <li key={p.tag} className={"is-" + p.state} style={i(n)}>
            <span className="mx-phase-dot" aria-hidden="true" />
            <small>{p.tag}</small>
            <strong>{p.title}</strong>
            <span className="mx-mods">
              {p.mods.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </span>
            <em>{p.users}</em>
          </li>
        ))}
      </ol>
      <div className="mx-stack" aria-hidden="true">
        {[100, 72, 44].map((h, n) => (
          <span key={h} style={{ height: h + "%", ...i(n) }} />
        ))}
        <p>Elke fase bouwt verder op dezelfde gegevens. Niets opnieuw, niets dubbel.</p>
      </div>
    </Window>
  );
}

const previews = [Portal, Dashboards, Planning, Integrations, Security, Growth];

export function ModulePreview({ index }: { index: number }) {
  const Preview = previews[index];
  return <Preview />;
}
