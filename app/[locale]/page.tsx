import Link from "next/link";
import { BeforeWall } from "@/components/site/before-wall";
import { Compare } from "@/components/site/compare";
import { FinalCta } from "@/components/site/final-cta";
import { FloatImage } from "@/components/site/float-image";
import { HeroSlideshow, type HeroSlide } from "@/components/site/hero-slideshow";
import { HorizontalPin } from "@/components/site/horizontal-pin";
import { Lines } from "@/components/site/lines";
import { Marquee } from "@/components/site/marquee";
import { ProcessPath } from "@/components/site/process-path";
import { ProjectCard } from "@/components/site/project-card";
import { dict, figures, processStages, services } from "@/content/dictionary";
import { getFeaturedProjects, getSettings, listProjects } from "@/lib/data";
import { isLocale, type Locale } from "@/lib/i18n";

/** One picture per line of work, for the image that follows the pointer. */
const serviceImages: Record<string, string> = {
  architecture: "/projects/dar-el-hayat-cover.jpg",
  urbanism: "/projects/hybride-urbain-cover.jpg",
  management: "/projects/le-stade-04.jpg",
  visualisation: "/projects/centre-de-sante-01.jpg",
};

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const h = dict.home;
  const ui = dict.ui;
  const [site, featured, projects] = await Promise.all([
    getSettings(),
    getFeaturedProjects(),
    listProjects(),
  ]);

  // Featured projects, in register order. The stadium uses the night view.
  const slides: HeroSlide[] = featured
    .filter((p) => p.cover)
    .map((p) => ({
      src: p.slug === "le-stade" ? "/hero.jpg" : p.cover!,
      alt: p.title,
      title: p.title,
      place: p.location[locale],
      href: `/${locale}/projects/${p.slug}`,
    }));
  if (slides.length === 0) slides.push({ src: "/hero.jpg", alt: "", title: site.fullName, place: site.city });

  const marquee = [
    ...figures.map((f) => ({ big: f.value, small: f.label[locale] })),
    ...site.areaServed.map((city) => ({ big: city, small: ui.north[locale] })),
  ];

  // The first before/after pair in any project's gallery, for the slider band.
  const pairProject = projects.find((p) => p.gallery.some((g) => g.shape === "pair" && g.src && g.pair?.src));
  const pair = pairProject?.gallery.find((g) => g.shape === "pair" && g.src && g.pair?.src);

  return (
    <>
      <HeroSlideshow slides={slides} label={ui.heroSlides[locale]}>
        <Lines as="h1" className="display d-xl" hero>
          {h.heroDisplay[locale]}
        </Lines>
        <div className="hero-foot">
          <div data-reveal>
            <p className="lede">{h.heroLead[locale]}</p>
            <div className="btn-row">
              <Link className="btn" href={`/${locale}/projects`}>
                {h.heroCta[locale]} <span className="arr" aria-hidden="true">→</span>
              </Link>
              <Link className="btn ghost" href={`/${locale}/contact`}>
                {ui.heroSecondary[locale]}
              </Link>
            </div>
          </div>
        </div>
      </HeroSlideshow>

      <Marquee items={marquee} />

      <section className="section wrap" id="approach">
        <span className="eyebrow">{h.manifestoLabel[locale]}</span>
        <div className="approach" style={{ marginTop: 18 }}>
          <Lines className="display d-l">{h.manifesto[locale][0]}</Lines>
          <div className="approach-side" data-reveal>
            <p className="lede">{h.manifesto[locale][1]}</p>
            <Link className="link" href={`/${locale}/studio`}>
              {h.manifestoLink[locale]} →
            </Link>
          </div>
        </div>
      </section>

      <BeforeWall
        title={dict.beforeWall.title[locale]}
        steps={dict.beforeWall.steps[locale].map(([a, b]) => [a, b] as [string, string])}
        wall={dict.beforeWall.wall[locale]}
        note={dict.beforeWall.note[locale]}
      />

      <HorizontalPin className="rail-wrap" trackSelector=".rail">
        <div className="rail-head">
          <Lines className="display d-l">{ui.railTitle[locale]}</Lines>
          <Link className="link" href={`/${locale}/projects`}>
            {h.allProjects[locale]}
          </Link>
        </div>
        <div className="rail">
          {projects.map((p) => (
            <ProjectCard
              key={p.slug}
              project={p}
              locale={locale}
              cursor={ui.view[locale]}
              sizes="(min-width: 721px) 68vw, 84vw"
            />
          ))}
        </div>
      </HorizontalPin>

      {pair && pairProject && (
        <section className="hours">
          <div className="hours-copy">
            <span className="eyebrow" style={{ color: "inherit" }}>
              {ui.compareEyebrow[locale]}
            </span>
            <h2 className="display d-l" style={{ maxWidth: "10em", marginTop: 10 }}>
              {ui.compareTitle[locale]}
            </h2>
          </div>
          <Compare
            before={pair.src!}
            after={pair.pair!.src!}
            beforeLabel={pair.caption[locale]}
            afterLabel={pair.pair!.caption[locale]}
            ariaLabel={`${pairProject.title} — ${ui.compareHint[locale]}`}
          />
          <Link className="link hours-link" href={`/${locale}/projects/${pairProject.slug}`}>
            {pairProject.title} →
          </Link>
        </section>
      )}

      <section className="section wrap light" id="practice">
        <span className="eyebrow">{h.servicesLabel[locale]}</span>
        <Lines className="display d-l" id="practice-title">
          {ui.practiceTitle[locale]}
        </Lines>
        <div className="types" id="practice-types" style={{ marginTop: "clamp(28px,4vw,60px)" }}>
          {services.map((s) => (
            <Link key={s.key} className="type" data-float={s.key} href={`/${locale}/services#${s.key}`}>
              <span className="display d-m">{s.title[locale]}</span>
              <p className="muted">{s.body[locale]}</p>
            </Link>
          ))}
        </div>
      </section>
      <FloatImage
        scope="#practice-types"
        images={services.map((s) => ({ key: s.key, src: serviceImages[s.key] }))}
      />

      <ProcessPath
        eyebrow={ui.pathEyebrow[locale]}
        title={ui.pathTitle[locale]}
        lede={ui.pathLede[locale]}
        start={ui.pathStart[locale]}
        durationLabel={ui.pathDuration[locale]}
        stages={processStages.map((s, i) => ({
          name: s.title[locale],
          body: s.body[locale],
          duration: s.duration[locale],
          now: ui.pathStage[locale].replace("{n}", String(i + 1)).replace("{name}", s.title[locale]),
        }))}
        note={dict.services.processNote[locale]}
        cta={{ href: `/${locale}/contact`, label: h.ctaButton[locale] }}
      />

      <FinalCta locale={locale} image="/projects/hotel-azla-01.jpg" />
    </>
  );
}
