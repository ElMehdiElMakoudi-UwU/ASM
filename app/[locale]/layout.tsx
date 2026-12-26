import type { Metadata } from "next";
import { Geologica, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PageTransition } from "@/components/page-transition";
import { SiteLoader } from "@/components/site-loader";
import { Dock } from "@/components/site/dock";
import { SiteMotion } from "@/components/site/site-motion";
import { dict } from "@/content/dictionary";
import { getSettings } from "@/lib/data";
import { isLocale, type Locale } from "@/lib/i18n";
import { noindex } from "@/lib/site";
import { baseUrl, defaultOgImage, jsonLd, languageAlternates, siteGraph, studioDescription } from "@/lib/seo";
import "../globals.css";
import "../site.css";

const display = Geologica({
  subsets: ["latin", "latin-ext"],
  axes: ["SHRP"],
  variable: "--font-geologica",
  display: "swap",
});

const sans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

/**
 * Nothing is prerendered: the build has no access to the live database, so its
 * pages would show the seed content after every deploy. Each page is rendered
 * on its first visit instead, then cached until an admin edit revalidates it.
 */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : "fr";
  const site = await getSettings();

  const description = studioDescription(l);
  const title = `${site.fullName} — ${l === "fr" ? "Architecte à Tanger" : "Architects in Tangier"}`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: title,
      template: `%s — ${site.fullName}, ${l === "fr" ? "architecte à Tanger" : "architect in Tangier"}`,
    },
    description,
    alternates: {
      canonical: `/${l}`,
      languages: languageAlternates(),
    },
    openGraph: {
      type: "website",
      siteName: site.fullName,
      locale: l === "fr" ? "fr_MA" : "en_US",
      alternateLocale: l === "fr" ? ["en_US"] : ["fr_MA"],
      title,
      description,
      url: `/${l}`,
      images: [{ ...defaultOgImage, alt: site.fullName }],
    },
    twitter: { card: "summary_large_image" },
    keywords:
      l === "fr"
        ? ["architecte Tanger", "atelier d'architecture Tanger", "architecte nord du Maroc", "architecture intérieure Tanger", "urbanisme Tanger", "suivi de chantier", site.founder]
        : ["architect Tangier", "architecture studio Tangier", "architect Morocco", "interior architect Tangier", "urban planning Morocco", "site supervision", site.founder],
    authors: [{ name: site.founder }],
    creator: site.founder,
    category: "architecture",
    robots: { index: !noindex, follow: !noindex },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const site = await getSettings();

  return (
    <html
      lang={locale}
      className={`site ${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before paint. Marks the page as scripted (so headings and
            reveals start hidden, ready to animate) or as motion-free; and
            hides the real logo whenever SiteLoader is about to run its
            threshold splash (every full page load), so its animated stand-in
            is never doubled up with the real one. Mirrors SiteLoader's gate. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var h=document.documentElement;h.classList.add("js");if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("no-motion")}else{h.setAttribute("data-intro-active","")}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip">
          {dict.common.skipToContent[locale]}
        </a>
        <SiteLoader />
        <PageTransition />
        <SiteHeader locale={locale} settings={site} />
        <main id="main">{children}</main>
        <SiteFooter locale={locale} settings={site} />
        <Dock locale={locale} settings={site} />
        <SiteMotion />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(siteGraph(site, locale))}
        />
      </body>
    </html>
  );
}
