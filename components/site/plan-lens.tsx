"use client";

import { useRef } from "react";

const ZOOM = 2.6;
const R = 120;

/** A drawing on white with a round magnifying lens that follows the pointer. */
export function PlanLens({ src, alt }: { src: string; alt: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const lens = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={wrap}
      className="plan-wrap"
      onMouseEnter={() => {
        if (!lens.current || !img.current) return;
        lens.current.style.opacity = "1";
        lens.current.style.backgroundImage = `url(${img.current.currentSrc || img.current.src})`;
      }}
      onMouseLeave={() => {
        if (lens.current) lens.current.style.opacity = "0";
      }}
      onMouseMove={(e) => {
        const l = lens.current, i = img.current, w = wrap.current;
        if (!l || !i || !w) return;
        const r = i.getBoundingClientRect();
        const wr = w.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        l.style.left = `${e.clientX - wr.left}px`;
        l.style.top = `${e.clientY - wr.top}px`;
        l.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
        l.style.backgroundPosition = `${R - x * ZOOM}px ${R - y * ZOOM}px`;
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the lens needs the full-size file and its natural aspect */}
      <img ref={img} src={src} alt={alt} loading="lazy" decoding="async" />
      <div ref={lens} className="lens" aria-hidden="true" />
    </div>
  );
}
