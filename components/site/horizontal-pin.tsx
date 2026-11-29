"use client";

import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/**
 * Pins its content while the page scrolls, and slides `trackSelector`
 * sideways by its overflow — the project rail on the home page and the
 * stages on the practice page. Below 720px (and without motion) the track
 * simply scrolls by hand.
 *
 * The pinned element is an inner wrapper, so ScrollTrigger's pin-spacer sits
 * inside this component's own element and React can unmount the page cleanly.
 */
export function HorizontalPin({
  className,
  trackSelector,
  children,
}: {
  className: string;
  trackSelector: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const pin = el?.firstElementChild as HTMLElement | null;
      const track = el?.querySelector<HTMLElement>(trackSelector);
      if (!el || !pin || !track || prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 721px)", () => {
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
        gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={className}>
      <div>{children}</div>
    </section>
  );
}
