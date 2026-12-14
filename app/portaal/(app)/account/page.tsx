import type { Metadata } from "next";
import { Suspense } from "react";
import { Account } from "@/components/portaal/Account";
import { Laden } from "@/components/portaal/ui";

export const metadata: Metadata = { title: "Team en account" };

export default function Page() {
  return (
    <Suspense fallback={<Laden />}>
      <Account />
    </Suspense>
  );
}
