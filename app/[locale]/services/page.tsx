import type { Metadata } from "next";
import { defaultOgImage, languageAlternates, ogBase } from "@/lib/seo";
import Image from "next/image";
import { FinalCta } from "@/components/site/final-cta";
import { HorizontalPin } from "@/components/site/horizontal-pin";
import { Lines } from "@/components/site/lines";
import { dict, processStages, services } from "@/content/dictionary";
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
    title: dict.services.title[l],
    description: dict.services.lead[l],
    alternates: {
      canonical: `/${l}/services`,
      languages: languageAlternates("/services"),
    },
    openGraph: { ...ogBase(l), url: `/${l}/services`, images: [defaultOgImage] },
  };
}

/** One picture per line of work, from the projects themselves. */
const serviceImages: Record<string, { src: string; alt: { fr: string; en: string } }> = {
  architecture: { src: "/projects/villa-arcades-cover.jpg", alt: { fr: "Villa aux arcades", en: "Villa aux arcades" } },
  urbanism: { src: "/projects/alma-marrakech-02.jpg", alt: { fr: "Alma Marrakech, l'entrée de la résidence", en: "Alma Marrakech, the entrance to the residence" } },
  management: { src: "/projects/le-stade-05.jpg", alt: { fr: "Le stade", en: "Le stade" } },
  visualisation: { src: "/projects/centre-de-sante-01.jpg", alt: { fr: "Centre de santé, maquette d'étude", en: "Centre de santé, study model" } },
};

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const s = dict.services;
  const ui = dict.ui;

  return (
    <>
      <section className="page-head">
        <span className="eyebrow">{s.title[locale]}</span>
        <Lines as="h1" className="display d-xl" hero>
          {ui.servicesHead[locale]}
        </Lines>
        <p className="lede" data-reveal>
          {s.lead[locale]}
        </p>
      </section>

      <section className="section wrap light" style={{ paddingTop: "clamp(30px,4vw,60px)" }}>
        {services.map((service) => {
          const img = serviceImages[service.key];
          return (
            <article key={service.key} id={service.key} className="invest-item">
              <div className="ii-img" data-reveal="img">
                {img && <Image src={img.src} alt={img.alt[locale]} fill sizes="(min-width: 1041px) 55vw, 100vw" />}
              </div>
              <div>
                <Lines className="display d-m">{service.title[locale]}</Lines>
                <p className="lede" style={{ marginTop: 16 }} data-reveal>
                  {service.body[locale]}
                </p>
                <ul className="checks" data-reveal>
                  {service.includes[locale].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>

      <HorizontalPin className="stages-pin" trackSelector=".stages-track">
        <div className="wrap">
          <span className="eyebrow">{s.processLabel[locale]}</span>
          <h2 className="display d-l" style={{ marginTop: 10 }}>
            {ui.stagesTitle[locale]}
          </h2>
          <p className="muted" style={{ marginTop: 14, maxWidth: "36em" }}>
            {s.processNote[locale]}
          </p>
        </div>
        <ol className="stages-track">
          {processStages.map((stage, i) => (
            <li key={stage.title.fr} className="stage">
              <b>{String(i + 1).padStart(2, "0")}</b>
              <h3>{stage.title[locale]}</h3>
              <p>{stage.body[locale]}</p>
              <small>
                {ui.pathDuration[locale]} · {stage.duration[locale]}
              </small>
            </li>
          ))}
        </ol>
      </HorizontalPin>

      <FinalCta locale={locale} image="/projects/le-stade-cover.jpg" />
    </>
  );
}
