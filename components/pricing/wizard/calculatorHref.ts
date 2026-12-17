import type { Track } from "@/lib/pricing";

type CalculatorPreset = {
  /** Meteen bij een dienst beginnen. */
  dienst?: Track;
  /** Een pakket klaarzetten (bepaalt ook de dienst). */
  pakket?: string;
  /** Een maandpakket klaarzetten; zonder dienst of pakket is dat onderhoud voor een bestaande site. */
  onderhoud?: string;
};

/**
 * Link die de prijsberekenaar opent, eventueel bij een dienst, met een pakket of met een maandpakket
 * (zie readSelection in lib/pricing.ts).
 */
export function calculatorHref(preset: CalculatorPreset = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(preset)) if (value) params.set(key, value);
  const query = params.toString();
  return `/prijzen${query ? `?${query}` : ""}#prijsberekenaar`;
}
