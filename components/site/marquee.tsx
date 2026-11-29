"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** A band of figures that runs sideways, faster while the page scrolls. */
export function Marquee({ items }: { items: { big: string; small: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = ref.current?.querySelector(".marquee-track");
      if (!track || prefersReducedMotion()) return;
      const tween = gsap.to(track, { xPercent: -50, duration: 36, ease: "none", repeat: -1 });
      ScrollTrigger.create({
        onUpdate: (s) => {
          gsap.to(tween, {
            timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 700, 4),
            duration: 0.2,
            overwrite: true,
          });
          gsap.to(tween, { timeScale: 1, duration: 1, delay: 0.25 });
        },
      });
    },
    { scope: ref },
  );

  const row = (copy: number) =>
    items.map((it, i) => (
      <span key={`${copy}-${i}`} aria-hidden={copy > 0 || undefined}>
        {it.big} <small>{it.small}</small>
      </span>
    ));

  return (
    <div ref={ref} className="marquee">
      <div className="marquee-track">
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
}
