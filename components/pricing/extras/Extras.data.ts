import { EXTRAS, extraPriceLabel, type ExtraId } from "@/lib/pricing";
import type { ExtraIconName } from "./ExtraIcon";

/** Extra diensten op /prijzen, in de volgorde van de prijslijst. Namen en prijzen komen uit lib/pricing.ts. */

const ICONS: Record<ExtraId, ExtraIconName> = {
  pagina: "pagina",
  feedback: "feedback",
  copywriting: "tekst",
  "seo-setup": "seo",
  "seo-plus": "seo-plus",
  koppeling: "koppeling",
  workflow: "workflow",
  migratie: "verhuis",
  development: "uurwerk",
  spoed: "spoed",
};

export type ExtraItem = { id: ExtraId; title: string; price: string; icon: ExtraIconName };

export const EXTRA_ITEMS: readonly ExtraItem[] = EXTRAS.map((e) => ({
  id: e.id,
  title: e.name,
  price: extraPriceLabel(e),
  icon: ICONS[e.id],
}));
