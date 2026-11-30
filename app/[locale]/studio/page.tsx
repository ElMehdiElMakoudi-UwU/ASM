import type { Metadata } from "next";
import { defaultOgImage, languageAlternates, ogBase } from "@/lib/seo";
import Image from "next/image";
import { Placeholder } from "@/components/placeholder";
import { FinalCta } from "@/components/site/final-cta";
import { Lines } from "@/components/site/lines";
import { dict, figures, principles } from "@/content/dictionary";
import { getSettings } from "@/lib/data";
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
    title: dict.studio.title[l],
    description: dict.studio.lead[l],
    alternates: {
      canonical: `/${l}/studio`,
      languages: languageAlternates("/studio"),
    },
    openGraph: { ...ogBase(l), url: `/${l}/studio`, images: [defaultOgImage] },
  };
}

export default async function StudioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const s = dict.studio;
  const site = await getSettings();

  return (
    <>
      <section className="page-head">
        <span className="eyebrow">{s.title[locale]}</span>
        <Lines as="h1" className="display d-xl" hero>
          {dict.ui.studioHead[locale]}
        </Lines>
        <p className="lede" data-reveal>
          {s.lead[locale]}
        </p>
      </section>

      <section className="wrap" style={{ paddingBottom: "clamp(60px,8vw,120px)" }}>
        <div className="founder">
          <div className="partner" data-reveal>
            <div className="partner-img">
              {site.portrait ? (
                <Image src={site.portrait} alt={site.founder} fill sizes="(min-width: 1041px) 42vw, 100vw" />
              ) : (
                <Placeholder seed="souhail-mharrech-portrait" className="absolute inset-0 h-full w-full" />
              )}
            </div>
            <div className="partner-body">
              <p className="display d-s">{site.founder}</p>
              <span className="eyebrow" style={{ color: "var(--plaster)", marginTop: 6 }}>
                {s.founderRole[locale]}
              </span>
            </div>
          </div>
          <div className="prose" data-reveal style={{ fontSize: "clamp(1.02rem,1.2vw,1.2rem)" }}>
            {site.bio[locale].map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap light">
        <span className="eyebrow">{s.principlesLabel[locale]}</span>
        <Lines className="display d-l">{dict.ui.rulesTitle[locale]}</Lines>
        <div className="values" style={{ marginTop: "clamp(36px,5vw,80px)" }}>
          {principles.map((principle, i) => (
            <div key={principle.title.fr} data-reveal>
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display d-s">{principle.title[locale]}</h3>
              <p className="muted">{principle.body[locale]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section wrap">
        <span className="eyebrow" style={{ marginBottom: "clamp(24px,3vw,44px)" }}>
          {s.figuresLabel[locale]}
        </span>
        <dl className="facts">
          {figures.map((figure) => {
            const n = Number(figure.value);
            return (
              <div key={figure.label.fr} className="fact" style={{ display: "flex", flexDirection: "column-reverse" }}>
                <dt>
                  <span>{figure.label[locale]}</span>
                </dt>
                <dd>
                  <strong
                    {...(Number.isFinite(n) && n < 100
                      ? { "data-count": n, "data-pad": figure.value.length }
                      : {})}
                  >
                    {figure.value}
                  </strong>
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <FinalCta locale={locale} image="/projects/interieurs-villa-01.jpg" />
    </>
  );
}
