import type { Metadata } from "next";
import { Suspense } from "react";
import { Facturen } from "@/components/portaal/Facturen";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Facturen" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Facturen />
    </Suspense>
  );
}
