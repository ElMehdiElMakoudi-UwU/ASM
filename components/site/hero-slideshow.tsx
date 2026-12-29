"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, isSmallScreen, prefersReducedMotion, whenPageReady } from "@/lib/gsap";

export type HeroSlide = {
  src: string;
  alt: string;
  title: string;
  place?: string;
  href?: string;
};

const DURATION = 6.5;

/**
 * Full-screen slideshow: each slide wipes in on a diagonal while the image
 * settles from a slight zoom; the bars at the bottom fill with the time left.
 * The pointer moves the images a little, for depth. The other slides load
 * after the first one is up; on phones they load, and move, only on demand.
 */
export function HeroSlideshow({
  slides,
  label,
  children,
}: {
  slides: HeroSlide[];
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [autoplay, setAutoplay] = useState(false);
  const [loadAll, setLoadAll] = useState(false);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const tween = useRef<gsap.core.Tween | null>(null);

  const go = useCallback(
    (n: number) => {
      setCur((c) => {
        if (n === c) return c;
        setPrev(c);
        return n;
      });
    },
    [],
  );

  useEffect(() => {
    if (prefersReducedMotion() || isSmallScreen()) return;
    let timer = 0;
    const cancel = whenPageReady(() => {
      setAutoplay(true);
      timer = window.setTimeout(() => setLoadAll(true), 2000);
    });
    return () => {
      cancel();
      window.clearTimeout(timer);
    };
  }, []);

  // Progress bar of the current slide; it moves on when full (or just marks
  // the slide, without autoplay).
  useEffect(() => {
    bars.current.forEach((b, i) => {
      if (b) gsap.set(b, { scaleX: i < cur || (i === cur && !autoplay) ? 1 : 0 });
    });
    if (!autoplay || slides.length < 2) return;
    tween.current?.kill();
    tween.current = gsap.fromTo(
      bars.current[cur],
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: DURATION,
        ease: "none",
        onComplete: () => go((cur + 1) % slides.length),
      },
    );
    return () => {
      tween.current?.kill();
    };
  }, [cur, autoplay, slides.length, go]);

  // Pointer parallax
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const targets = el.querySelectorAll(".hero-move");
    const onMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      gsap.to(targets, { x: x * -24, y: y * -16, duration: 1.4, ease: "power3.out", overwrite: "auto" });
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  const s = slides[cur];

  return (
    <section ref={ref} className="hero" aria-roledescription="carousel" aria-label={label}>
      {slides.map((slide, i) => {
        const state =
          i === cur ? (prev === null ? "on" : "entering") : i === prev ? "leaving" : "";
        return (
          <div
            key={slide.src + i}
            className={`hero-slide ${state}`}
            aria-hidden={i !== cur}
            onAnimationEnd={(e) => {
              if (e.target !== e.currentTarget || i !== cur) return;
              setPrev(null);
            }}
          >
            <div className="hero-move">
              {(i === 0 || i === cur || i === prev || loadAll) && (
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="100vw"
                  priority={i === 0}
                  // Restart the settle-in zoom each time the slide comes back.
                  style={i === cur ? undefined : { animation: "none" }}
                />
              )}
            </div>
          </div>
        );
      })}
      <div className="hero-body">
        {children}
        <div className="hero-meta">
          <span className="hero-caption" aria-live="polite">
            {s.href ? (
              <Link href={s.href}>
                <strong>{s.title}</strong>
                {s.place ? ` · ${s.place}` : ""}
              </Link>
            ) : (
              <>
                <strong>{s.title}</strong>
                {s.place ? ` · ${s.place}` : ""}
              </>
            )}
          </span>
          {slides.length > 1 && (
            <div className="hero-bars">
              {slides.map((slide, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={slide.title}
                  aria-current={i === cur}
                  onClick={() => go(i)}
                >
                  <i ref={(el) => void (bars.current[i] = el)} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
