import type { Metadata } from "next";
import { Suspense } from "react";
import { Rapporten } from "@/components/portaal/Rapporten";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Maandrapporten" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Rapporten />
    </Suspense>
  );
}
