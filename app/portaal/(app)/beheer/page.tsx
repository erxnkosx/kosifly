import type { Metadata } from "next";
import { Suspense } from "react";
import { Beheer } from "@/components/portaal/Beheer";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Beheer" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Beheer />
    </Suspense>
  );
}
