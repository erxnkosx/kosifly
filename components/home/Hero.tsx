import { ClientStrip } from "./ClientStrip";
import { HeroReis } from "./HeroReis";

/** Homepage-hero (components/home/HeroReis.tsx) met de klantenstrook eronder. */
export function Hero() {
  return (
    <HeroReis>
      <ClientStrip />
    </HeroReis>
  );
}
