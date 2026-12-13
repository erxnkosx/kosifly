import { ClientStrip } from "./ClientStrip";
import { HeroFlow } from "./HeroFlow";

/** Homepage-hero (components/home/HeroFlow.tsx) met de klantenstrook eronder. */
export function Hero() {
  return (
    <HeroFlow>
      <ClientStrip />
    </HeroFlow>
  );
}
