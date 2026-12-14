import type { Metadata } from "next";
import { Suspense } from "react";
import { Login } from "@/components/portaal/Login";

export const metadata: Metadata = { title: "Inloggen" };

export default function Page() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}
