import Link from "next/link";
import { FallenForms } from "@/components/form-scenes";
import { dict } from "@/content/dictionary";

export default function NotFound() {
  // The locale segment is not available to not-found, so this page is bilingual.
  return (
    <section className="nf">
      <FallenForms className="w-full max-w-[18rem]" />
      <span className="eyebrow">404</span>
      <h1 className="display d-l">
        {dict.common.notFoundTitle.fr}
        <span className="muted" style={{ display: "block" }}>
          {dict.common.notFoundTitle.en}
        </span>
      </h1>
      <p className="lede">
        {dict.common.notFoundBody.fr}
        <br />
        <span className="muted">{dict.common.notFoundBody.en}</span>
      </p>
      <div className="btn-row">
        <Link href="/fr" className="btn">
          {dict.common.backHome.fr} <span className="arr" aria-hidden="true">→</span>
        </Link>
        <Link href="/en" className="btn ghost">
          {dict.common.backHome.en}
        </Link>
      </div>
    </section>
  );
}
