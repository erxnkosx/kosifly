import { ClientStrip } from "./ClientStrip";
import { HeroWerk } from "./HeroWerk";

/** Homepage-hero (components/home/HeroWerk.tsx) met de klantenstrook eronder. */
export function Hero() {
  return (
    <HeroWerk>
      <ClientStrip />
    </HeroWerk>
  );
}
