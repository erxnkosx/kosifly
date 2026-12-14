import type { Metadata } from "next";
import { Suspense } from "react";
import { Aanvragen } from "@/components/portaal/Aanvragen";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Aanvragen" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Aanvragen />
    </Suspense>
  );
}
