"use client";

import { useRef, type ReactNode } from "react";
import { Lines } from "@/components/site/lines";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/*
 * Three drawings on one line that ends at a wall: the plot (what it allows),
 * the building (what it can hold), the feeling (living in it). Every stroke
 * carries pathLength={1} so it can be drawn on; fills (`bw-fade`) fade in.
 */
const drawings: ReactNode[] = [
  // The plot, with the buildable footprint dashed in gold.
  <>
    <polygon points="100,30 185,75 100,120 15,75" pathLength={1} />
    <polygon className="bw-sun bw-fade" strokeDasharray="4 4" points="100,55 138,75 100,95 62,75" />
  </>,
  // The building, its floors stacked on the plot.
  <>
    <polygon className="bw-faint" points="100,30 185,75 100,120 15,75" pathLength={1} />
    <path className="bw-sun" d="M100 10 138 30 100 50 62 30Z M62 30V75L100 95V50M138 30V75L100 95" pathLength={1} />
    <path d="M62 45 100 65 138 45M62 60 100 80 138 60" pathLength={1} />
  </>,
  // The feeling: the sun, a lit window, a shadow on the ground.
  <>
    <polygon className="bw-faint" points="100,30 185,75 100,120 15,75" pathLength={1} />
    <polygon className="bw-shadow bw-fade" points="62,75 100,95 80,105 42,85" />
    <path d="M100 10 138 30 100 50 62 30Z M62 30V75L100 95V50M138 30V75L100 95" pathLength={1} />
    <polygon className="bw-lit bw-fade" points="110,57 128,47.5 128,57.5 110,67" />
    <circle className="bw-lit bw-fade" cx="172" cy="22" r="9" />
  </>,
];

/**
 * "Before the first wall" (from the MMA site). Scrubbed by scroll: each
 * drawing draws itself, its dot lights up and the gold line runs on to the
 * next step; the hatched wall rises last. Without motion it is shown whole.
 */
export function BeforeWall({
  title,
  steps,
  wall,
  note,
}: {
  title: string;
  steps: [string, string][];
  wall: string;
  note: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const q = gsap.utils.selector(el);
      const items = q(".bw-step");
      const mm = gsap.matchMedia();

      mm.add({ wide: "(min-width: 721px)", narrow: "(max-width: 720px)" }, (ctx) => {
        const wide = ctx.conditions?.wide;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: q(".bw-steps")[0],
            start: wide ? "top 78%" : "top 85%",
            end: wide ? "bottom 55%" : "bottom 70%",
            scrub: 0.6,
          },
        });

        items.forEach((li, i) => {
          const at = i * 1;
          const strokes = li.querySelectorAll(".bw-draw > :not(.bw-fade)");
          const fades = li.querySelectorAll(".bw-fade");
          const dot = li.querySelector(".bw-dot");
          const fill = li.querySelector(".bw-fill");
          tl.fromTo(dot, { scale: 0.4, backgroundColor: "#8FA3A8" }, { scale: 1, backgroundColor: "#D3A83B", duration: 0.15 }, at);
          tl.fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55, stagger: 0.12 }, at);
          tl.fromTo(fades, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, stagger: 0.08 }, at + 0.45);
          tl.fromTo(li.querySelector("div"), { autoAlpha: 0.25, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3 }, at);
          tl.fromTo(fill, wide ? { scaleX: 0 } : { scaleY: 0 }, wide ? { scaleX: 1, duration: 0.85 } : { scaleY: 1, duration: 0.85 }, at + 0.15);
        });

        const wallAt = items.length;
        tl.fromTo(q(".bw-block"), wide ? { scaleY: 0 } : { scaleX: 0 }, wide ? { scaleY: 1, duration: 0.5, ease: "power2.out" } : { scaleX: 1, duration: 0.5, ease: "power2.out" }, wallAt);
        tl.fromTo(q(".bw-wall > div"), { autoAlpha: 0.25, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3 }, wallAt + 0.2);
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="section wrap before-wall">
      <Lines className="display d-l">{title}</Lines>
      <ol className="bw-steps">
        {steps.map(([name, sub], i) => (
          <li key={name} className="bw-step">
            <svg className="bw-draw" viewBox="0 0 200 130" aria-hidden="true">
              {drawings[i]}
            </svg>
            <span className="bw-axis" aria-hidden="true">
              <b className="bw-fill" />
              <i className="bw-dot" />
            </span>
            <div>
              <h3 className="display d-s">{name}</h3>
              <p className="muted">{sub}</p>
            </div>
          </li>
        ))}
        <li className="bw-wall">
          <span className="bw-block" aria-hidden="true" />
          <div>
            <h3 className="display d-s">{wall}</h3>
          </div>
        </li>
      </ol>
      <p className="lede bw-note" data-reveal>
        {note}
      </p>
    </section>
  );
}
