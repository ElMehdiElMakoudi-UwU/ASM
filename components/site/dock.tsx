"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dict } from "@/content/dictionary";
import type { Locale } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/db/settings";
import { whatsappLink } from "@/lib/site";

/** The floating "talk to the architect" button, with WhatsApp, call and email. */
export function Dock({ locale, settings: site }: { locale: Locale; settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`dock${open ? " open" : ""}`}>
      <div className="dock-menu" id="dock-menu" inert={!open}>
        <a
          href={whatsappLink(dict.contact.whatsappPrefill[locale], site.whatsappNumber)}
          target="_blank"
          rel="noreferrer noopener"
        >
          {dict.ui.dockWhatsapp[locale]} · {site.whatsappDisplay}
        </a>
        <a href={`tel:${site.phoneHref}`}>
          {dict.ui.dockCall[locale]} · {site.phoneDisplay}
        </a>
        <a href={`mailto:${site.email}`}>{dict.ui.dockEmail[locale]}</a>
        <Link href={`/${locale}/contact`} onClick={() => setOpen(false)}>
          {dict.ui.dockBrief[locale]}
        </Link>
      </div>
      <button
        type="button"
        className="dock-btn"
        aria-expanded={open}
        aria-controls="dock-menu"
        aria-label={dict.ui.dock[locale]}
        onClick={() => setOpen((v) => !v)}
      >
        <i aria-hidden="true" />
        <span>{dict.ui.dock[locale]}</span>
      </button>
    </div>
  );
}
