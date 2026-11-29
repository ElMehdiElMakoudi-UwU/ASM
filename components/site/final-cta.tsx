import Image from "next/image";
import Link from "next/link";
import { Lines } from "@/components/site/lines";
import { dict } from "@/content/dictionary";
import type { Locale } from "@/lib/i18n";

/** The closing band of every page: a full-bleed image and the way in. */
export function FinalCta({ locale, image }: { locale: Locale; image: string }) {
  const h = dict.home;
  return (
    <section className="final">
      <div className="final-img" data-parallax="6">
        <Image src={image} alt="" fill sizes="100vw" />
      </div>
      <div className="final-body">
        <Lines className="display d-l">{h.ctaTitle[locale]}</Lines>
        <p className="lede" data-reveal>
          {h.ctaBody[locale]}
        </p>
        <div className="btn-row" data-reveal>
          <Link className="btn" href={`/${locale}/contact`}>
            {h.ctaButton[locale]} <span className="arr" aria-hidden="true">→</span>
          </Link>
          <Link className="btn ghost" href={`/${locale}/projects`}>
            {h.allProjects[locale]}
          </Link>
        </div>
      </div>
    </section>
  );
}
