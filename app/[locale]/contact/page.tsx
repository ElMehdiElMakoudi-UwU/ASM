import type { Metadata } from "next";
import { defaultOgImage, languageAlternates, ogBase } from "@/lib/seo";
import { Brief } from "@/components/site/brief";
import { dict } from "@/content/dictionary";
import { isLocale, locales, type Locale } from "@/lib/i18n";
import { whatsappLink } from "@/lib/site";
import { getSettings } from "@/lib/data";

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
    title: dict.contact.title[l],
    description: dict.contact.lead[l],
    alternates: {
      canonical: `/${l}/contact`,
      languages: languageAlternates("/contact"),
    },
    openGraph: { ...ogBase(l), url: `/${l}/contact`, images: [defaultOgImage] },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const c = dict.contact;
  const site = await getSettings();

  // Beside the brief: one picture per type of project (same order as
  // dict.contact.subjectOptions), then the default.
  const sideImages = [
    "/projects/villa-arcades-cover.jpg",
    "/projects/alma-marrakech-cover.jpg",
    "/projects/gare-routiere-cover.jpg",
    "/projects/le-stade-04.jpg",
    "/projects/centre-de-sante-cover.jpg",
    "/projects/alma-marrakech-05.jpg",
    "/projects/interieurs-villa-cover.jpg",
    "/hero.jpg",
  ];

  return (
    <>
      <Brief locale={locale} whatsappNumber={site.whatsappNumber} email={site.email} sideImages={sideImages} />

      <section className="section wrap light">
        <span className="eyebrow">{c.title[locale]}</span>
        <h2 className="display d-l" style={{ marginBottom: "clamp(30px,4vw,60px)" }}>
          {dict.ui.contactDetails[locale]}
        </h2>
        <div className="contact-grid">
          <div data-reveal>
            <h3 className="eyebrow">{c.studioLabel[locale]}</h3>
            {site.street[locale] && <p>{site.street[locale]}</p>}
            <p>{site.postalCity[locale]}</p>
            <a
              className="link"
              style={{ marginTop: 10, display: "inline-block" }}
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              {c.mapLink[locale]}
            </a>
          </div>
          <div data-reveal>
            <h3 className="eyebrow">{c.phoneLabel[locale]}</h3>
            <a href={`tel:${site.phoneHref}`}>{site.phoneDisplay}</a>
            <a
              href={whatsappLink(c.whatsappPrefill[locale], site.whatsappNumber)}
              target="_blank"
              rel="noreferrer noopener"
            >
              WhatsApp {site.whatsappDisplay}
            </a>
          </div>
          <div data-reveal>
            <h3 className="eyebrow">{c.emailLabel[locale]}</h3>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div data-reveal>
            <h3 className="eyebrow">{c.hoursLabel[locale]}</h3>
            {c.hours[locale].map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
