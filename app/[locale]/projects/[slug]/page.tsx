import type { Metadata } from "next";
import { breadcrumbs, defaultOgImage, ogBase, jsonLd, languageAlternates, projectGraph } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/placeholder";
import { Compare } from "@/components/site/compare";
import { Lines } from "@/components/site/lines";
import { PlanLens } from "@/components/site/plan-lens";
import { dict } from "@/content/dictionary";
import { categoryLabels, type Category, type GalleryItem } from "@/content/projects";
import { getProject, listProjects } from "@/lib/data";
import { isLocale, locales, type Locale } from "@/lib/i18n";

export async function generateStaticParams() {
  const projects = await listProjects();
  return locales.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : "fr";
  const project = await getProject(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.summary[l],
    alternates: {
      canonical: `/${l}/projects/${slug}`,
      languages: languageAlternates(`/projects/${slug}`),
    },
    openGraph: {
      ...ogBase(l),
      title: project.title,
      description: project.summary[l],
      type: "article",
      url: `/${l}/projects/${slug}`,
      images: [project.cover ? { url: project.cover, alt: project.title } : defaultOgImage],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const [project, projects] = await Promise.all([getProject(slug), listProjects()]);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];
  const p = dict.project;
  const ui = dict.ui;

  const facts: { label: string; value: string }[] = [
    { label: p.ref[locale], value: project.ref },
    { label: p.programme[locale], value: project.programme[locale] },
    { label: p.location[locale], value: project.location[locale] },
    { label: p.frame[locale], value: project.frame[locale] },
    { label: p.role[locale], value: project.role[locale] },
    { label: p.year[locale], value: project.year },
  ].filter((f) => f.value);

  const structuredData = [
    projectGraph(project, locale),
    breadcrumbs([
      { name: locale === "fr" ? "Accueil" : "Home", path: `/${locale}` },
      { name: dict.projects.title[locale], path: `/${locale}/projects` },
      { name: project.title, path: `/${locale}/projects/${project.slug}` },
    ]),
  ];

  let planHintShown = false;
  const figure = (item: GalleryItem, i: number) => {
    const caption = item.caption[locale];
    if (item.shape === "pair" && item.src && item.pair?.src) {
      return (
        <figure key={i} className="g-full">
          <Compare
            className="ph-compare"
            before={item.src}
            after={item.pair.src}
            beforeLabel={caption}
            afterLabel={item.pair.caption[locale]}
            ariaLabel={`${project.title} — ${ui.compareHint[locale]}`}
          />
          <figcaption>{ui.compareHint[locale]}</figcaption>
        </figure>
      );
    }
    if (item.shape === "plan" && item.src) {
      const hint = !planHintShown;
      planHintShown = true;
      return (
        <figure key={i} className="g-full" data-reveal>
          <PlanLens src={item.src} alt={caption} />
          <figcaption>
            {caption}
            {hint && <span className="lens-hint"> · {ui.planHint[locale]}</span>}
          </figcaption>
        </figure>
      );
    }
    const wide = item.shape !== "tall";
    return (
      <figure key={i} className={wide ? "g-full" : "g-half"}>
        <div className="gal-media" data-reveal="img">
          {item.src ? (
            <Image src={item.src} alt={caption} fill sizes={wide ? "100vw" : "(min-width: 721px) 50vw, 100vw"} />
          ) : (
            <Placeholder seed={`${project.slug}-${i}`} className="absolute inset-0 h-full w-full" />
          )}
        </div>
        <figcaption>{caption}</figcaption>
      </figure>
    );
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />

      <section className="ph-hero">
        <div className="ph-hero-img">
          {project.cover ? (
            <Image src={project.cover} alt={project.title} fill sizes="100vw" priority />
          ) : (
            <Placeholder seed={project.slug} className="absolute inset-0 h-full w-full" />
          )}
        </div>
        <div className="ph-hero-body">
          <Link className="ph-back" href={`/${locale}/projects`}>
            ← {p.backToProjects[locale]}
          </Link>
          <span className="eyebrow" style={{ color: "var(--plaster)" }}>
            {[categoryLabels[project.category][locale], project.location[locale], project.year]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <Lines as="h1" className="display d-xl" hero>
            {project.title}
          </Lines>
        </div>
      </section>

      <section className="section wrap white">
        <div className="ph-intro">
          <div>
            <Lines className="display d-m">{project.summary[locale]}</Lines>
            <div className="prose" style={{ marginTop: "clamp(22px,2.4vw,36px)" }} data-reveal>
              {project.body[locale].map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            <div className="btn-row" style={{ marginTop: 32 }} data-reveal>
              <Link className="btn ink" href={`/${locale}/contact?type=${contactType[project.category]}`}>
                {ui.projectCta[locale]} <span className="arr" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div data-reveal>
            <span className="eyebrow" style={{ marginBottom: 12 }}>
              {p.facts[locale]}
            </span>
            <dl className="spec">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {project.gallery.length > 0 && (
        <section style={{ paddingBlock: "clamp(50px,7vw,110px)" }}>
          <div className="wrap" style={{ marginBottom: "clamp(20px,3vw,44px)" }}>
            <Lines className="display d-m">{ui.galleryTitle[locale]}</Lines>
          </div>
          <div className="gal">{project.gallery.map(figure)}</div>
        </section>
      )}

      {next && next.slug !== project.slug && (
        <Link className="next" href={`/${locale}/projects/${next.slug}`} data-cursor={ui.next[locale]}>
          <div className="next-img">
            {next.cover ? (
              <Image src={next.cover} alt="" fill sizes="100vw" />
            ) : (
              <Placeholder seed={next.slug} className="absolute inset-0 h-full w-full" />
            )}
          </div>
          <div className="next-body">
            <span className="eyebrow" style={{ color: "var(--plaster)" }}>
              {p.next[locale]}
            </span>
            <p className="display d-xl" style={{ marginTop: 12 }}>
              {next.title}
            </p>
          </div>
        </Link>
      )}
    </article>
  );
}

/** Which "type of project" the contact brief opens on, from a project's family. */
const contactType: Record<Category, number> = {
  equipment: 4,
  lodging: 1,
  housing: 0,
  urban: 5,
  reuse: 2,
};
