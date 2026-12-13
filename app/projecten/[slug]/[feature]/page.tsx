import type { Metadata } from "next";
import { CASE_SEO } from "@/lib/case-seo";
import { notFound } from "next/navigation";
import { caseHref, projects } from "@/lib/projects";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CasePage } from "@/components/projects/CasePage";
export const dynamicParams = false;
/** Gerichte cases over één onderdeel van een project, bv. /projecten/vteck/visualiser. */
export function generateStaticParams() {
  return projects.flatMap(({ slug, feature }) =>
    feature ? [{ slug, feature: feature.slug }] : [],
  );
}
type Props = { params: Promise<{ slug: string; feature: string }> };
function find(slug: string, featureSlug: string) {
  const project = projects.find((p) => p.slug === slug);
  return project?.feature?.slug === featureSlug ? { project, feature: project.feature } : null;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, feature: featureSlug } = await params;
  const found = find(slug, featureSlug);
  if (!found) return {};
  const { project, feature } = found;
  const seo = CASE_SEO[`${project.slug}/${feature.slug}`];
  return {
    title: `${seo?.title ?? `${project.name} ${feature.name} — ${feature.title.replace(/\.$/, "")}`} | W3BVISION`,
    description: seo?.description ?? feature.intro,
    alternates: { canonical: caseHref(project.slug, feature) },
  };
}
export default async function ProjectFeaturePage({ params }: Props) {
  const { slug, feature: featureSlug } = await params;
  const found = find(slug, featureSlug);
  if (!found) notFound();
  return (
    <>
      <Navbar active="Projects" />
      <main id="main-content">
        <CasePage project={found.project} feature={found.feature} />
      </main>
      <Footer />
    </>
  );
}
