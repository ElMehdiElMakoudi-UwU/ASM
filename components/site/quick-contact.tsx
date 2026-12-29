import { dict } from "@/content/dictionary";
import type { SiteSettings } from "@/lib/db/settings";
import type { Locale } from "@/lib/i18n";
import { whatsappLink } from "@/lib/site";

/** Call and WhatsApp, one tap each. */
export function QuickContact({
  locale,
  settings: site,
  className,
}: {
  locale: Locale;
  settings: SiteSettings;
  className: string;
}) {
  return (
    <div className={className}>
      <a className="btn ghost" href={`tel:${site.phoneHref}`}>
        {dict.ui.dockCall[locale]} <span className="num">{site.phoneDisplay}</span>
      </a>
      <a
        className="btn ghost"
        href={whatsappLink(dict.contact.whatsappPrefill[locale], site.whatsappNumber)}
        target="_blank"
        rel="noreferrer noopener"
      >
        {dict.ui.dockWhatsapp[locale]}
      </a>
    </div>
  );
}
