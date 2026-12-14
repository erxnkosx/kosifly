import { Shell } from "@/components/portaal/Shell";

/** Alle schermen achter de login delen het menu en de gegevens van de ingelogde gebruiker. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
