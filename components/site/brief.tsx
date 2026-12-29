"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Lines } from "@/components/site/lines";
import { QuickContact } from "@/components/site/quick-contact";
import { dict } from "@/content/dictionary";
import { contactErrors } from "@/lib/contact";
import type { SiteSettings } from "@/lib/db/settings";
import type { Locale } from "@/lib/i18n";
import { whatsappLink } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * The contact page's step-by-step brief: what the project is, where it
 * stands, the details, then a summary to send by email (through
 * /api/contact) or on WhatsApp. The picture beside it changes with the type
 * of project chosen.
 */
export function Brief({
  locale,
  settings: site,
  sideImages,
}: {
  locale: Locale;
  settings: SiteSettings;
  /** One image per project type (same order as the options), plus a default last. */
  sideImages: string[];
}) {
  const b = dict.brief;
  const c = dict.contact;
  const types = c.subjectOptions[locale];
  const stages = b.stages[locale];
  const total = 4;

  const [at, setAt] = useState(0);
  const [type, setType] = useState<number | null>(null);
  const [stage, setStage] = useState<number | null>(null);
  const [f, setF] = useState({ city: "", name: "", email: "", phone: "", message: "", company: "" });
  const [err, setErr] = useState("");
  const [bad, setBad] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");

  // `?type=<n>` from a project page pre-selects the type.
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("type");
    const t = raw === null || raw === "" ? NaN : Number(raw);
    if (Number.isInteger(t) && t >= 0 && t < types.length) {
      setType(t);
      setAt(1);
    }
  }, [types.length]);

  // Each step starts at the top of the brief.
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".brief");
    if (!el || el.getBoundingClientRect().top >= 0) return;
    if (window.asmLenis) window.asmLenis.scrollTo(el);
    else el.scrollIntoView({ behavior: "smooth" });
  }, [at]);

  const show = (n: number) => {
    setErr("");
    setBad([]);
    setAt(n);
  };

  const pick = (setter: (n: number) => void, n: number) => {
    setter(n);
    setErr("");
    window.setTimeout(() => setAt((a) => Math.min(a + 1, total - 1)), 240);
  };

  const validate = (): { msg: string; fields: string[] } => {
    if (at === 0 && type === null) return { msg: b.errType[locale], fields: [] };
    if (at === 1 && stage === null) return { msg: b.errStage[locale], fields: [] };
    if (at === 2) {
      const fields: string[] = [];
      if (f.name.trim().length < 2) fields.push("name");
      fields.push(...contactErrors(f.email.trim(), f.phone.trim()));
      if (f.message.trim().length < 10) fields.push("message");
      if (fields.length) {
        const msg =
          fields[0] === "name"
            ? c.errorName[locale]
            : fields[0] === "message"
              ? c.errorMessage[locale]
              : !f.email.trim() && !f.phone.trim()
                ? c.errorContact[locale]
                : fields[0] === "phone"
                  ? c.errorPhone[locale]
                  : c.errorEmail[locale];
        return { msg, fields };
      }
    }
    return { msg: "", fields: [] };
  };

  const next = () => {
    const { msg, fields } = validate();
    if (msg) {
      setErr(msg);
      setBad(fields);
      if (fields[0]) document.getElementById(`brief-${fields[0]}`)?.focus();
      return;
    }
    show(Math.min(at + 1, total - 1));
  };

  const rows = useMemo(
    () =>
      (
        [
          [b.sType[locale], type !== null ? types[type] : ""],
          [b.sStage[locale], stage !== null ? stages[stage][0] : ""],
          [b.sCity[locale], f.city.trim()],
          [b.sName[locale], f.name.trim()],
          [b.sEmail[locale], f.email.trim()],
          [b.sPhone[locale], f.phone.trim()],
          [b.sMsg[locale], f.message.trim()],
        ] as [string, string][]
      ).filter(([, v]) => v),
    [b, locale, type, types, stage, stages, f],
  );

  const waText = [b.waIntro[locale], ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");

  const sendEmail = async () => {
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name.trim(),
          email: f.email.trim(),
          phone: f.phone.trim(),
          subject: type !== null ? types[type] : "",
          message: [
            stage !== null ? `${b.sStage[locale]}: ${stages[stage][0]}` : "",
            f.city.trim() ? `${b.sCity[locale]}: ${f.city.trim()}` : "",
            "",
            f.message.trim(),
          ]
            .filter((l, i) => l || i === 2)
            .join("\n"),
          company: f.company,
          locale,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const sideKey = type ?? sideImages.length - 1;
  const field = (key: keyof typeof f, label: string, type = "text", required = false) => (
    <label className="field">
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      {key === "message" ? (
        <textarea
          id={`brief-${key}`}
          rows={3}
          value={f[key]}
          placeholder={c.messagePlaceholder[locale]}
          aria-invalid={bad.includes(key)}
          onChange={(e) => setF({ ...f, [key]: e.target.value })}
        />
      ) : (
        <input
          id={`brief-${key}`}
          type={type}
          value={f[key]}
          autoComplete={key === "name" ? "name" : key === "email" ? "email" : key === "phone" ? "tel" : "off"}
          aria-invalid={bad.includes(key)}
          onChange={(e) => setF({ ...f, [key]: e.target.value })}
        />
      )}
    </label>
  );

  return (
    <section className="brief">
      <div className="brief-side" aria-hidden="true">
        {sideImages.map((src, i) => (
          <div key={i} className={i === sideKey ? "on" : ""} style={{ position: "absolute", inset: 0 }}>
            <Image src={src} alt="" fill sizes="34vw" priority={i === sideImages.length - 1} />
          </div>
        ))}
      </div>

      <form className="brief-main" onSubmit={(e) => e.preventDefault()} noValidate>
        <QuickContact locale={locale} settings={site} className="btn-row brief-direct" />
        <div className="brief-bar">
          <i style={{ width: `${((at + 1) / total) * 100}%` }} />
        </div>

        {status === "sent" ? (
          <div className="step on brief-done" role="status">
            <span className="eyebrow">{c.title[locale]}</span>
            <h2 className="display d-m">{c.success[locale]}</h2>
            <button
              type="button"
              className="link"
              onClick={() => {
                setStatus("idle");
                setType(null);
                setStage(null);
                setF({ city: "", name: "", email: "", phone: "", message: "", company: "" });
                show(0);
              }}
            >
              {b.again[locale]}
            </button>
          </div>
        ) : (
          <>
            <div key={at} className="step on">
              <span className="eyebrow">
                {b.stepOf[locale].replace("{n}", String(at + 1)).replace("{total}", String(total))}
              </span>

              {at === 0 && (
                <>
                  <Lines as="h1" className="display d-m" hero>
                    {b.typeTitle[locale]}
                  </Lines>
                  <div className="opts" role="group" aria-label={b.typeTitle[locale]}>
                    {types.map((t, i) => (
                      <button
                        key={t}
                        type="button"
                        className="opt"
                        aria-pressed={type === i}
                        onClick={() => pick(setType, i)}
                      >
                        <strong>{t}</strong>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {at === 1 && (
                <>
                  <h1 className="display d-m">{b.stageTitle[locale]}</h1>
                  <div className="opts" role="group" aria-label={b.stageTitle[locale]}>
                    {stages.map(([t, sub], i) => (
                      <button
                        key={t}
                        type="button"
                        className="opt"
                        aria-pressed={stage === i}
                        onClick={() => pick(setStage, i)}
                      >
                        <strong>{t}</strong>
                        <small>{sub}</small>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {at === 2 && (
                <>
                  <h1 className="display d-m">{b.detailsTitle[locale]}</h1>
                  {field("city", b.city[locale])}
                  <div className="fields-2">
                    {field("name", c.name[locale], "text", true)}
                    {field("phone", `${c.phone[locale]} (${c.phoneOrEmail[locale]})`, "tel")}
                  </div>
                  {field("email", c.email[locale], "email")}
                  {field("message", c.message[locale], "text", true)}
                  <p className="muted" style={{ fontSize: 14 }}>
                    {c.privacyNotice[locale]}{" "}
                    <a className="link" href={`/${locale}/confidentialite`} target="_blank">
                      {dict.privacy.title[locale]}
                    </a>
                  </p>
                  <label className="hp" aria-hidden="true">
                    Company
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={f.company}
                      onChange={(e) => setF({ ...f, company: e.target.value })}
                    />
                  </label>
                </>
              )}

              {at === 3 && (
                <>
                  <h1 className="display d-m">{b.summaryTitle[locale]}</h1>
                  <p className="muted" style={{ marginBottom: 22, maxWidth: "36em" }}>
                    {b.summaryLead[locale]}
                  </p>
                  <dl className="summary">
                    {rows.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="btn-row">
                    <button
                      type="button"
                      className="btn"
                      disabled={status === "sending"}
                      onClick={sendEmail}
                    >
                      {status === "sending" ? c.sending[locale] : b.sendEmail[locale]}{" "}
                      <span className="arr" aria-hidden="true">→</span>
                    </button>
                    <a
                      className="btn ghost"
                      href={whatsappLink(waText, site.whatsappNumber)}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {b.sendWhatsapp[locale]}
                    </a>
                  </div>
                  {status === "error" && (
                    <p className="brief-err" role="alert">
                      {c.errorGeneric[locale]} <a href={`mailto:${site.email}`}>{site.email}</a>.
                    </p>
                  )}
                </>
              )}
            </div>

            <p className="brief-err" role="alert">
              {err}
            </p>
            <div className="brief-nav">
              <button
                type="button"
                className="link"
                style={{ visibility: at === 0 ? "hidden" : "visible" }}
                onClick={() => show(Math.max(0, at - 1))}
              >
                ← {b.back[locale]}
              </button>
              {at < total - 1 && (
                <button type="button" className="btn" onClick={next}>
                  {at === total - 2 ? b.review[locale] : b.next[locale]}{" "}
                  <span className="arr" aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </section>
  );
}
