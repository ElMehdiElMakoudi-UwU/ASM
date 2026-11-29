"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";

/**
 * Two images of the same view, split by a slanted line. Drag (or use the
 * arrow keys on the hidden range input) to move the split; with a mouse it
 * also follows the pointer. The first time it scrolls into view it moves on
 * its own, once, to show that it can.
 */
export function Compare({
  before,
  after,
  beforeLabel,
  afterLabel,
  ariaLabel,
  className = "",
  tease = true,
  sizes = "100vw",
}: {
  before: string;
  after: string;
  beforeLabel: string;
  afterLabel: string;
  ariaLabel: string;
  className?: string;
  tease?: boolean;
  sizes?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [x, setX] = useState(tease ? 78 : 50);

  useEffect(() => {
    const el = ref.current;
    if (!el || !tease || prefersReducedMotion()) return;
    const o = { x: 78 };
    let tween: gsap.core.Tween | null = null;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 55%",
      once: true,
      onEnter: () => {
        if (touched.current) return;
        tween = gsap.to(o, {
          x: 34,
          duration: 2,
          ease: "power2.inOut",
          onUpdate: () => {
            if (!touched.current) setX(o.x);
          },
        });
      },
    });
    return () => {
      st.kill();
      tween?.kill();
    };
  }, [tease]);

  const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <div
      ref={ref}
      className={`compare ${className}`}
      style={{ "--x": `${x}%` } as React.CSSProperties}
      onMouseMove={(e) => {
        if (e.buttons || !fine()) return;
        touched.current = true;
        const r = e.currentTarget.getBoundingClientRect();
        setX(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
      }}
    >
      <Image src={before} alt={beforeLabel} fill sizes={sizes} />
      <div className="after">
        <Image src={after} alt={afterLabel} fill sizes={sizes} />
      </div>
      <span className="compare-line" aria-hidden="true" />
      <span className="compare-handle" aria-hidden="true" />
      <span className="compare-tag l">{beforeLabel}</span>
      <span className="compare-tag r">{afterLabel}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(x)}
        aria-label={ariaLabel}
        onPointerDown={() => (touched.current = true)}
        onChange={(e) => {
          touched.current = true;
          setX(Number(e.target.value));
        }}
      />
    </div>
  );
}
