import Link from "next/link";
import { FooterMark } from "@/components/form-scenes";
import { dict, services } from "@/content/dictionary";
import type { Locale } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/db/settings";

export function SiteFooter({
  locale,
  settings: site,
}: {
  locale: Locale;
  settings: SiteSettings;
}) {
  const year = new Date().getFullYear();

  const links = [
    { href: `/${locale}/projects`, label: dict.nav.projects[locale] },
    { href: `/${locale}/services`, label: dict.nav.services[locale] },
    { href: `/${locale}/studio`, label: dict.nav.studio[locale] },
    { href: `/${locale}/contact`, label: dict.nav.contact[locale] },
  ];

  const social = (
    [
      ["Instagram", site.social.instagram],
      ["LinkedIn", site.social.linkedin],
    ] as const
  ).filter(([, href]) => href);

  return (
    <footer className="foot">
      <div className="foot-grid">
        <div>
          <FooterMark />
          <p>
            {dict.footer.tagline[locale]} · {site.coordinates}
          </p>
        </div>

        <nav aria-label={dict.footer.navLabel[locale]}>
          <h4>{dict.footer.navLabel[locale]}</h4>
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h4>{dict.nav.services[locale]}</h4>
          <ul>
            {services.map((s) => (
              <li key={s.key}>
                <Link href={`/${locale}/services#${s.key}`}>{s.title[locale]}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>{dict.footer.contactLabel[locale]}</h4>
          <ul>
            <li>
              <a href={`tel:${site.phoneHref}`}>{site.phoneDisplay}</a>
            </li>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            {site.street[locale] && <li className="muted">{site.street[locale]}</li>}
            <li className="muted">{site.postalCity[locale]}</li>
            {social.map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer noopener">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="foot-end">
        <span>
          © {year} {site.fullName} — {dict.footer.rights[locale]}
        </span>
        <Link href={`/${locale}/confidentialite`}>{dict.footer.privacy[locale]}</Link>
        {site.ordreNumber && <span>{site.ordreNumber}</span>}
      </div>
    </footer>
  );
}
