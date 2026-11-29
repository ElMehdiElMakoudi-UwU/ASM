"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Lines } from "@/components/site/lines";
import { StageBuild } from "@/components/form-scenes";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

export type PathStage = { name: string; body: string; duration: string; now: string };

/**
 * The commission, stage by stage. The intro (and the little building that
 * goes up beside it) stays in view while the stages scroll past; each stage
 * lights up as it reaches the middle of the screen and a gold line fills down
 * the track.
 */
export function ProcessPath({
  eyebrow,
  title,
  lede,
  start,
  durationLabel,
  stages,
  note,
  cta,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  start: string;
  durationLabel: string;
  stages: PathStage[];
  note: string;
  cta: { href: string; label: string };
}) {
  const ref = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(0);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      el.querySelectorAll<HTMLElement>(".path-step").forEach((s, i) => {
        ScrollTrigger.create({
          trigger: s,
          start: "top 62%",
          onEnter: () => setLit(i + 1),
          onLeaveBack: () => setLit(i),
        });
      });
      gsap.fromTo(
        el.querySelector(".path-fill"),
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el.querySelector(".path-steps"),
            start: "top 62%",
            end: "bottom 62%",
            scrub: 0.4,
          },
        },
      );
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="wrap path" id="process">
      <div className="path-intro">
        <span className="eyebrow">{eyebrow}</span>
        <Lines className="display d-m">{title}</Lines>
        <p className="lede" data-reveal>
          {lede}
        </p>
        <div className="path-visual" aria-hidden="true">
          <StageBuild />
          <p className="path-now">{lit ? stages[lit - 1].now : start}</p>
        </div>
        <div className="path-cta">
          <Link className="btn" href={cta.href}>
            {cta.label} <span className="arr" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <div className="path-flow">
        <div className="path-track">
          <span className="path-fill" aria-hidden="true" />
          <ol className="path-steps">
            {stages.map((s, i) => (
              <li
                key={s.name}
                className={`path-step${i < lit ? " lit" : ""}${i === lit - 1 ? " now" : ""}`}
              >
                <span className="path-n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="path-body">
                  <h3>{s.name}</h3>
                  <p className="path-desc">{s.body}</p>
                  <p className="path-get">
                    <span>{durationLabel}</span>
                    {s.duration}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="lede path-note" data-reveal>
          {note}
        </p>
      </div>
    </section>
  );
}
