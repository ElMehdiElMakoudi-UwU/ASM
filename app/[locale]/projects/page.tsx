import type { Metadata } from "next";
import { defaultOgImage, languageAlternates, ogBase } from "@/lib/seo";
import { FinalCta } from "@/components/site/final-cta";
import { Lines } from "@/components/site/lines";
import { ProjectsIndex } from "@/components/site/projects-index";
import { dict } from "@/content/dictionary";
import { listProjects } from "@/lib/data";
import { isLocale, locales, type Locale } from "@/lib/i18n";

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : "fr";
  return {
    title: dict.projects.title[l],
    description: dict.projects.leadTouch[l],
    alternates: {
      canonical: `/${l}/projects`,
      languages: languageAlternates("/projects"),
    },
    openGraph: { ...ogBase(l), url: `/${l}/projects`, images: [defaultOgImage] },
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const projects = await listProjects();

  return (
    <>
      <section className="page-head">
        <span className="eyebrow">{dict.projects.title[locale]}</span>
        <Lines as="h1" className="display d-xl" hero>
          {dict.ui.projectsHead[locale]}
        </Lines>
        <p className="lede" data-reveal>
          {dict.projects.leadTouch[locale]}
        </p>
      </section>
      <ProjectsIndex projects={projects} locale={locale} />
      <FinalCta locale={locale} image="/projects/hybride-urbain-cover.jpg" />
    </>
  );
}
