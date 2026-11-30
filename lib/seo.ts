import type { Project } from "@/content/projects";
import { categoryLabels } from "@/content/projects";
import { services } from "@/content/dictionary";
import type { SiteSettings } from "@/lib/db/settings";
import type { Locale } from "@/lib/i18n";
import { site as siteDefaults } from "@/lib/site";

/**
 * Structured data and shared metadata helpers.
 *
 * Search engines and AI answer engines (ChatGPT search, Perplexity, Google AI
 * Overviews, Claude) lean on schema.org JSON-LD to know *what* an entity is:
 * who the architect is, where the studio works, what it offers. Every node
 * carries a stable `@id` so the pages describe one connected entity rather
 * than eight unrelated ones.
 *
 * Only facts already on the site go in here — never invent an address,
 * registration number or award.
 */

export const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? siteDefaults.url).replace(/\/$/, "");

export const ids = {
  business: `${baseUrl}/#studio`,
  founder: `${baseUrl}/#founder`,
  website: `${baseUrl}/#website`,
};

export function absolute(path: string) {
  return path.startsWith("http") ? path : `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** hreflang map for a path that exists under both locales, e.g. "/studio". */
export function languageAlternates(path = "") {
  return { fr: `/fr${path}`, en: `/en${path}`, "x-default": `/fr${path}` };
}

export const defaultOgImage = { url: "/hero.jpg", width: 2400, height: 1445 };

export function studioDescription(locale: Locale) {
  return locale === "fr"
    ? "Atelier d'architecture à Tanger fondé par l'architecte Souhail Mharrech. Architecture, architecture intérieure, urbanisme, maîtrise d'œuvre et suivi de chantier à Tanger, Tétouan, Asilah, Martil, Chefchaouen et dans tout le nord du Maroc."
    : "Architecture studio in Tangier, Morocco, founded by architect Souhail Mharrech. Architecture, interior design, urban planning, project management and site supervision in Tangier, Tetouan, Asilah, Martil, Chefchaouen and across northern Morocco.";
}

/** The site-wide graph: the studio, its founder and the website. */
export function siteGraph(site: SiteSettings, locale: Locale) {
  const sameAs = [site.social.instagram, site.social.linkedin].filter(Boolean);
  const bio = site.bio[locale]?.join(" ") || undefined;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["ArchitecturalService", "ProfessionalService", "LocalBusiness"],
        "@id": ids.business,
        name: site.fullName,
        alternateName: [site.name, `${site.name} Architecture`, `Architecte ${site.founder}`],
        description: studioDescription(locale),
        url: `${baseUrl}/${locale}`,
        logo: absolute("/icon.svg"),
        image: absolute(defaultOgImage.url),
        email: site.email,
        telephone: site.phoneHref,
        founder: { "@id": ids.founder },
        address: {
          "@type": "PostalAddress",
          addressLocality: site.city,
          addressRegion: "Tanger-Tétouan-Al Hoceïma",
          addressCountry: "MA",
          ...(site.street[locale] ? { streetAddress: site.street[locale] } : {}),
        },
        geo: { "@type": "GeoCoordinates", latitude: 35.7667, longitude: -5.8 },
        areaServed: [
          ...site.areaServed.map((name) => ({ "@type": "City", name })),
          { "@type": "AdministrativeArea", name: locale === "fr" ? "Nord du Maroc" : "Northern Morocco" },
        ],
        knowsLanguage: ["ar", "fr", "en", "es"],
        knowsAbout: [
          "Architecture",
          "Interior design",
          "Urban planning",
          "Site supervision",
          "Adaptive reuse",
          "Public buildings",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: locale === "fr" ? "Services" : "Services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title[locale],
              description: service.body[locale],
              provider: { "@id": ids.business },
              areaServed: locale === "fr" ? "Nord du Maroc" : "Northern Morocco",
            },
          })),
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: site.phoneHref,
          email: site.email,
          availableLanguage: ["Arabic", "French", "English", "Spanish"],
        },
        sameAs,
      },
      {
        "@type": "Person",
        "@id": ids.founder,
        name: site.founder,
        jobTitle: locale === "fr" ? "Architecte" : "Architect",
        alumniOf: { "@type": "CollegeOrUniversity", name: "École Nationale d'Architecture de Tétouan" },
        knowsLanguage: ["ar", "fr", "en", "es"],
        ...(bio ? { description: bio } : {}),
        ...(site.portrait ? { image: absolute(site.portrait) } : {}),
        worksFor: { "@id": ids.business },
        workLocation: { "@type": "City", name: site.city },
        url: `${baseUrl}/${locale}/studio`,
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: baseUrl,
        name: site.fullName,
        alternateName: site.name,
        inLanguage: ["fr", "en"],
        publisher: { "@id": ids.business },
      },
    ],
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export function projectGraph(project: Project, locale: Locale) {
  const images = [project.cover, ...project.gallery.map((g) => g.src)]
    .filter((src): src is string => Boolean(src))
    .map(absolute);

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${baseUrl}/${locale}/projects/${project.slug}#project`,
    name: project.title,
    headline: project.title,
    description: project.summary[locale],
    text: project.body[locale].join("\n\n"),
    genre: categoryLabels[project.category][locale],
    about: project.programme[locale],
    ...(project.location[locale]
      ? { locationCreated: { "@type": "Place", name: project.location[locale] } }
      : {}),
    ...(/^\d{4}$/.test(project.year) ? { dateCreated: project.year } : {}),
    inLanguage: locale,
    url: `${baseUrl}/${locale}/projects/${project.slug}`,
    image: images,
    creator: { "@id": ids.founder },
    publisher: { "@id": ids.business },
    isPartOf: { "@id": ids.website },
  };
}

/** Escape so a "</script>" in content can never close the tag early. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Open Graph fields every page repeats (a page's openGraph replaces the layout's). */
export function ogBase(locale: Locale) {
  return {
    siteName: siteDefaults.fullName,
    locale: locale === "fr" ? "fr_MA" : "en_US",
    alternateLocale: locale === "fr" ? ["en_US"] : ["fr_MA"],
  };
}
