import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProjectsOverview } from "@/components/projects/ProjectsOverview";
import { projectSummaries } from "@/lib/projects";
export const metadata: Metadata = {
  title: "Cases: websites en software voor KMO’s | W3BVISION",
  description:
    "Bekijk ons werk voor Taxi Bornem, Vteck, Primelabs, Bloem & Belofte, Futsalytix en Ay Gold: websites en software voor echte bedrijven.",
  alternates: { canonical: "/projecten" },
};
export default function ProjectsPage() {
  return (
    <>
      <Navbar active="Projects" />
      <main id="main-content">
        <ProjectsOverview items={projectSummaries} />
      </main>
      <Footer />
    </>
  );
}
