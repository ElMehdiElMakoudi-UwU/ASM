"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Phase = "text" | "words" | "lines";

/**
 * A heading whose real lines slide up from behind a mask.
 *
 * The lines are measured once the web font has set the line breaks: the text
 * is first rendered as words, the words are grouped by their vertical offset,
 * then rendered again as masked lines. Everything stays React-owned, so client
 * navigation can unmount it safely. They play when they scroll into view.
 *
 * A heading on the first screen (`hero`) is plain text with no motion: it can
 * be read as soon as the HTML arrives, and even a slide delays the measured LCP.
 */
type LinesProps = {
  children: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  id?: string;
};

export function Lines({ hero = false, ...props }: LinesProps & { hero?: boolean }) {
  if (!hero) return <MaskedLines {...props} />;
  const { as: Tag = "h2", className = "", id, children } = props;
  return (
    <Tag id={id} className={`${className} hero-title`}>
      {children}
    </Tag>
  );
}

function MaskedLines({ children, as = "h2", className = "", id }: LinesProps) {
  const Tag = as as ElementType;
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("text");
  const [lines, setLines] = useState<string[]>([]);
  const played = useRef(false);
  const words = children.trim().split(/\s+/);

  // Wait for the font, then measure.
  useEffect(() => {
    let cancelled = false;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (!cancelled) setPhase("words");
    });
    let width = window.innerWidth;
    let timer = 0;
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setPhase("words"), 180);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, [children]);

  useIso(() => {
    if (phase !== "words" || !ref.current) return;
    const spans = [...ref.current.querySelectorAll<HTMLElement>("[data-w]")];
    const out: { top: number; words: string[] }[] = [];
    for (const s of spans) {
      const top = s.offsetTop;
      const last = out[out.length - 1];
      if (last && Math.abs(last.top - top) < 6) last.words.push(s.textContent ?? "");
      else out.push({ top, words: [s.textContent ?? ""] });
    }
    setLines(out.map((l) => l.words.join(" ")));
    setPhase("lines");
  }, [phase]);

  useIso(() => {
    if (phase !== "lines" || !ref.current) return;
    const el = ref.current;
    const inner = el.querySelectorAll<HTMLElement>(".line>span");
    if (played.current || prefersReducedMotion()) {
      gsap.set(inner, { yPercent: 0, y: 0 });
      ScrollTrigger.refresh();
      return;
    }
    played.current = true;
    const tween = gsap.to(inner, {
      y: 0,
      yPercent: 0,
      duration: 1.25,
      ease: "expo.out",
      stagger: 0.1,
      scrollTrigger: { trigger: el, start: "top 86%", once: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [phase, lines]);

  return (
    <Tag
      ref={ref}
      id={id}
      data-lines=""
      aria-label={children}
      className={`${className}${phase === "lines" ? " split" : ""}`}
    >
      {phase === "text" && children}
      {phase === "words" &&
        words.map((w, i) => (
          <span key={i} aria-hidden="true">
            <span data-w="" style={{ display: "inline-block" }}>
              {w}
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      {phase === "lines" &&
        lines.map((l, i) => (
          <span key={i} className="line" aria-hidden="true">
            <span>{l}</span>
          </span>
        ))}
    </Tag>
  );
}
