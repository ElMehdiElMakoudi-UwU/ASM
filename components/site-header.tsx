"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { LOGO_INTRO_EVENT } from "@/components/site-loader";
import { dict } from "@/content/dictionary";
import { locales, switchLocalePath, type Locale } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/db/settings";

/**
 * Fixed header: transparent over the hero, a blurred night band once the page
 * scrolls, tucked away while scrolling down. Under 1180px the links move into
 * a full-screen menu that opens with a wipe.
 */
export function SiteHeader({
  locale,
  settings: site,
}: {
  locale: Locale;
  settings: SiteSettings;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 500);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menuOpen);
    if (menuOpen) window.asmLenis?.stop();
    else window.asmLenis?.start();
  }, [menuOpen]);

  const links = [
    { href: `/${locale}/projects`, label: dict.nav.projects[locale] },
    { href: `/${locale}/services`, label: dict.nav.services[locale] },
    { href: `/${locale}/studio`, label: dict.nav.studio[locale] },
    { href: `/${locale}/contact`, label: dict.nav.contact[locale] },
  ];

  const langSwitch = (
    <div className="lang" role="group" aria-label={dict.footer.langLabel[locale]}>
      {locales.map((code) =>
        code === locale ? (
          <span key={code} aria-current="true">
            {code.toUpperCase()}
          </span>
        ) : (
          <Link key={code} href={switchLocalePath(pathname, code)} hrefLang={code} lang={code}>
            {code.toUpperCase()}
          </Link>
        ),
      )}
    </div>
  );

  return (
    <>
      <header className={`head${scrolled ? " scrolled" : ""}${hidden && !menuOpen ? " hidden" : ""}`}>
        <Link
          href={`/${locale}`}
          className="logo"
          aria-label={`${site.fullName} — ${dict.common.backHome[locale]}`}
          data-no-transition
          onClick={() => {
            // From another page the logo replays the full threshold splash
            // (SiteLoader listens for this) instead of the page curtain.
            if (!isHome) window.dispatchEvent(new Event(LOGO_INTRO_EVENT));
          }}
        >
          {/* Hidden while the splash runs, so its animated stand-in is the
              only mark on screen until it lands here. */}
          <span data-logo-content className="logo">
            <Logo height={24} onDark />
            <span data-logo-name className="logo-name">
              {site.fullName}
            </span>
          </span>
        </Link>

        <nav className="nav" aria-label={dict.footer.navLabel[locale]}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          {langSwitch}
          <Link className="btn" href={`/${locale}/contact`}>
            {dict.ui.headerCta[locale]}
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? dict.nav.close[locale] : dict.nav.menu[locale]}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </nav>
      </header>

      <div id="mobile-menu" className="mobile-menu" aria-hidden={!menuOpen} inert={!menuOpen}>
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="display">
            {link.label}
          </Link>
        ))}
        {langSwitch}
        <a className="muted" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </div>
    </>
  );
}
