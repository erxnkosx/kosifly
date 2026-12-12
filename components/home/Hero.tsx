import { ClientStrip } from "./ClientStrip";
import { HeroGlass } from "./HeroGlass";

/** Homepage-hero (components/home/HeroGlass.tsx) met de klantenstrook eronder. */
export function Hero() {
  return (
    <HeroGlass>
      <ClientStrip />
    </HeroGlass>
  );
}
