import type { Metadata } from "next";
import { Suspense } from "react";
import { Overzicht } from "@/components/portaal/Overzicht";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Overzicht" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Overzicht />
    </Suspense>
  );
}
