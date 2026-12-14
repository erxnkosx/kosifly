import type { Metadata } from "next";
import { Suspense } from "react";
import { Bestanden } from "@/components/portaal/Bestanden";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Bestanden" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Bestanden />
    </Suspense>
  );
}
