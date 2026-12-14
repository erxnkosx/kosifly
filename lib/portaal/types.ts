/** Gegevens die de portaal-API (functions/api/portaal) teruggeeft, gedeeld met de schermen. */

import type { PakketKeuze } from "./pakket";

export type Rol = "beheer" | "eigenaar" | "lid";
export type ProjectStatus = "gepland" | "bezig" | "opgeleverd" | "gepauzeerd";
export type MijlpaalStatus = "gepland" | "bezig" | "klaar";
export type AanvraagStatus = "nieuw" | "bezig" | "wacht" | "klaar";
export type AanvraagSoort = "wijziging" | "probleem" | "vraag" | "idee";
export type Prioriteit = "laag" | "normaal" | "dringend";
export type FactuurStatus = "open" | "betaald" | "geannuleerd";
export type BestandSoort = "gedeeld" | "rapport" | "factuur" | "aanvraag";

export const PROJECT_STATUSSEN: ProjectStatus[] = ["gepland", "bezig", "opgeleverd", "gepauzeerd"];
export const MIJLPAAL_STATUSSEN: MijlpaalStatus[] = ["gepland", "bezig", "klaar"];
export const AANVRAAG_STATUSSEN: AanvraagStatus[] = ["nieuw", "bezig", "wacht", "klaar"];
export const AANVRAAG_SOORTEN: AanvraagSoort[] = ["wijziging", "probleem", "vraag", "idee"];
export const PRIORITEITEN: Prioriteit[] = ["laag", "normaal", "dringend"];
export const FACTUUR_STATUSSEN: FactuurStatus[] = ["open", "betaald", "geannuleerd"];

export interface Ik {
  gebruiker: { id: string; email: string; naam: string | null; rol: Rol; meldingen: boolean };
  klant: Klant | null;
  klanten: { id: string; naam: string }[];
  betaling: { iban: string; begunstigde: string } | null;
  /** AI-hulp staat aan (enkel voor beheer, met ANTHROPIC_API_KEY). */
  ai?: boolean;
  /** Beheer: staat tweestapsverificatie met een app aan? */
  tweestaps?: boolean;
}

export interface Klant {
  id: string;
  naam: string;
  website: string | null;
  pakket: string | null;
  /** Aangevinkte extra's, bv. AI-chatbot. */
  extras?: string[];
  notities?: string | null;
  /** Enkel voor beheer: de keuze uit de lijsten, om het pakket te bewerken. */
  keuze?: PakketKeuze | null;
  actief: boolean;
}

export interface BeheerKlant extends Klant {
  gebruikers: number;
  openAanvragen: number;
  openFacturen: number;
  openBedrag: number;
  laatsteActiviteit: string | null;
}

export interface Mijlpaal {
  id: string;
  titel: string;
  status: MijlpaalStatus;
  deadline: string | null;
  klaarOp: string | null;
  volgorde: number;
}

export interface Project {
  id: string;
  titel: string;
  omschrijving: string | null;
  status: ProjectStatus;
  start: string | null;
  deadline: string | null;
  mijlpalen: Mijlpaal[];
}

export interface Update {
  id: string;
  projectId: string | null;
  titel: string;
  tekst: string | null;
  auteur: string | null;
  aangemaakt: string;
}

export interface Cijfer {
  label: string;
  waarde: string;
  vorige?: string;
  uitleg?: string;
}

export interface Rapport {
  id: string;
  maand: string;
  /** Een concept (van het rapportscript of bewaard als concept) ziet enkel beheer. */
  status: "concept" | "gepubliceerd";
  samenvatting: string | null;
  cijfers: Cijfer[];
  /** Wat we deze maand deden en wat we volgende maand doen, één regel per punt. */
  gedaan: string[];
  volgende: string[];
  /** "script" als het rapportscript de cijfers klaarzette. */
  bron: string | null;
  bestandId: string | null;
  aangemaakt: string;
}

/** Een conceptrapport in de inbox van beheer. */
export interface RapportConcept {
  id: string;
  klantId: string;
  klant: string;
  maand: string;
  metSamenvatting: boolean;
  aangemaakt: string;
}

/** Een gekoppeld rapportscript (Beheer). */
export interface Koppeling {
  id: string;
  naam: string;
  /** Goedgekeurd, maar het script haalde zijn sleutel nog niet op. */
  wacht: boolean;
  aangemaakt: string;
  laatstGebruikt: string | null;
  door: string | null;
}

export interface Aanvraag {
  id: string;
  nummer: number;
  titel: string;
  soort: AanvraagSoort;
  prioriteit: Prioriteit;
  status: AanvraagStatus;
  aangemaakt: string;
  bijgewerkt: string;
  berichten: number;
  klant?: string;
  klantId?: string;
}

export interface Bericht {
  id: string;
  tekst: string;
  auteur: string | null;
  vanTeam: boolean;
  aangemaakt: string;
  bestanden: Bestand[];
}

export interface AanvraagDetail extends Aanvraag {
  auteur: string | null;
  draad: Bericht[];
}

export interface Factuur {
  id: string;
  nummer: string;
  omschrijving: string | null;
  datum: string;
  vervaldag: string | null;
  bedrag: number;
  status: FactuurStatus;
  vervallen: boolean;
  betaaldOp: string | null;
  mededeling: string | null;
  bestandId: string | null;
  /** Komt uit Billit: aanpassen gebeurt daar. */
  uitBillit: boolean;
}

/** Een klant in Billit en aan welke portaalklant hij hangt. */
export interface BillitPartij {
  partyId: string;
  naam: string;
  btw: string | null;
  email: string | null;
  klantId: string | null;
  klant: string | null;
  genegeerd: boolean;
  /** Verstuurde facturen die op een koppeling wachten. */
  wachtend: number;
  facturen: number;
  /** Portaalklant die wellicht past (zelfde e-mail, naam of domein). */
  voorstel: string | null;
}

export interface BillitStatus {
  aan: boolean;
  omgeving?: "productie" | "sandbox" | "test";
  bedrijf?: string | null;
  verbindingsfout?: string | null;
  sync?: {
    wanneer: string;
    volledig: boolean;
    nieuw: number;
    bijgewerkt: number;
    wachtend: number;
    fout: string | null;
  } | null;
  automatisch?: boolean;
  partijen?: BillitPartij[];
}

export interface Bestand {
  id: string;
  naam: string;
  grootte: number;
  type: string;
  soort: BestandSoort;
  auteur: string | null;
  vanTeam: boolean;
  aanvraagId: string | null;
  aangemaakt: string;
  magWissen: boolean;
}

export interface Lid {
  id: string;
  naam: string | null;
  email: string;
  rol: Rol;
  laatstIngelogd: string | null;
}

export interface Overzicht {
  klant: Klant;
  projecten: (Project & { klaar: number; totaal: number; volgende: Mijlpaal | null })[];
  aanvragen: { open: number; recent: Aanvraag[] };
  rapport: Rapport | null;
  facturen: { open: number; bedrag: number; vervallen: number };
  updates: Update[];
  bestanden: Bestand[];
}

/** Voorstel van de AI-hulp bij een aanvraag (enkel voor beheer). */
export interface AiAnalyse {
  samenvatting: string;
  soort: AanvraagSoort;
  prioriteit: Prioriteit;
  reden: string;
  antwoord: string;
}
