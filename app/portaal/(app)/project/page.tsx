import type { Metadata } from "next";
import { Suspense } from "react";
import { Project } from "@/components/portaal/Project";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Project" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Project />
    </Suspense>
  );
}
