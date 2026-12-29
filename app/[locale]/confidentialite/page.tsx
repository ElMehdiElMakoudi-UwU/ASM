import type { Metadata } from "next";
import { Lines } from "@/components/site/lines";
import { dict } from "@/content/dictionary";
import { getSettings } from "@/lib/data";
import { isLocale, type Locale } from "@/lib/i18n";
import { defaultOgImage, languageAlternates, ogBase } from "@/lib/seo";
import { privacyFacts } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : "fr";
  return {
    title: dict.privacy.title[l],
    description: dict.privacy.lead[l],
    alternates: {
      canonical: `/${l}/confidentialite`,
      languages: languageAlternates("/confidentialite"),
    },
    openGraph: { ...ogBase(l), url: `/${l}/confidentialite`, images: [defaultOgImage] },
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const p = dict.privacy;
  const site = await getSettings();

  // A section with nothing confirmed to say is left out.
  const sections = [
    { title: p.whoTitle[locale], body: [privacyFacts.controller[locale] || `${site.fullName}, ${site.postalCity[locale]}.`] },
    { title: p.whatTitle[locale], body: p.what[locale] },
    { title: p.whyTitle[locale], body: p.why[locale] },
    { title: p.recipientsTitle[locale], body: [...p.recipients[locale], privacyFacts.hosting[locale]] },
    { title: p.retentionTitle[locale], body: [privacyFacts.retention[locale]] },
    { title: p.cookiesTitle[locale], body: p.cookies[locale] },
    { title: p.rightsTitle[locale], body: [...p.rights[locale], privacyFacts.cndp[locale]] },
  ]
    .map((s) => ({ ...s, body: s.body.filter(Boolean) }))
    .filter((s) => s.body.length > 0);

  return (
    <>
      <section className="page-head">
        <span className="eyebrow">{dict.footer.privacy[locale]}</span>
        <Lines as="h1" className="display d-l" hero>
          {p.title[locale]}
        </Lines>
        <p className="lede">{p.lead[locale]}</p>
      </section>
      <section className="section wrap light">
        {sections.map((s) => (
          <div key={s.title} className="prose" style={{ marginBottom: 40 }}>
            <h2 className="display d-s" style={{ marginBottom: 12 }}>
              {s.title}
            </h2>
            {s.body.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        ))}
        <p className="prose">
          <a className="link" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </p>
      </section>
    </>
  );
}
