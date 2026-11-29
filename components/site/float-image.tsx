"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * The image that follows the pointer over a list. Rows inside `scope` carry
 * `data-float="<key>"`; hovering one shows the image with the same key.
 * Mouse and trackpad only.
 */
export function FloatImage({
  scope,
  images,
}: {
  /** CSS selector of the element holding the rows. */
  scope: string;
  images: { key: string; src: string }[];
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const float = ref.current;
    const root = document.querySelector(scope);
    if (!float || !root || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const motion = !prefersReducedMotion();
    const qx = motion ? gsap.quickTo(float, "x", { duration: 0.55, ease: "power3" }) : null;
    const qy = motion ? gsap.quickTo(float, "y", { duration: 0.55, ease: "power3" }) : null;
    const imgs = [...float.querySelectorAll<HTMLElement>("[data-key]")];
    let current: Element | null = null;

    const onMove = (e: PointerEvent) => {
      const row = (e.target as Element | null)?.closest?.("[data-float]") ?? null;
      if (row !== current) {
        current = row;
        if (row) {
          const key = row.getAttribute("data-float");
          imgs.forEach((i) => i.classList.toggle("on", i.dataset.key === key));
          float.style.opacity = "1";
          float.style.scale = "1.16";
        } else {
          float.style.opacity = "0";
          float.style.scale = "1";
        }
      }
      if (!row) return;
      const x = Math.min(e.clientX + 24, window.innerWidth - float.offsetWidth * 1.1);
      const y = e.clientY - float.offsetHeight * 0.55;
      if (qx && qy) {
        qx(x);
        qy(y);
      } else float.style.transform = `translate(${x}px,${y}px)`;
    };
    const onLeave = () => {
      current = null;
      float.style.opacity = "0";
      float.style.scale = "1";
    };
    root.addEventListener("pointermove", onMove as EventListener);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove as EventListener);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [scope]);

  return (
    <div ref={ref} className="float-img" aria-hidden="true">
      {images.map((im) => (
        <div key={im.key} data-key={im.key} style={{ position: "absolute", inset: 0 }}>
          <Image src={im.src} alt="" fill sizes="430px" />
        </div>
      ))}
    </div>
  );
}
