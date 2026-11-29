"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, whenPageReady } from "@/lib/gsap";

declare global {
  interface Window {
    asmLenis?: Lenis | null;
  }
}

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Site-wide motion, set up once in the layout:
 *
 * - smooth scrolling (Lenis, mouse and trackpad only), driving ScrollTrigger;
 * - per page: `[data-reveal]` blocks rise in, `[data-reveal="img"]` images
 *   open with a diagonal wipe, `[data-parallax]` drifts, `[data-count]` counts
 *   up — re-armed on every route change;
 * - magnetic `.btn`s and the round cursor label for `[data-cursor]`, both by
 *   delegation so they cover every page without rebinding.
 *
 * Everything has a usable state without it: `.no-motion` (set in <head> for
 * reduced motion) shows the content as it is.
 */
export function SiteMotion() {
  const pathname = usePathname();
  const cursorRef = useRef<HTMLDivElement>(null);

  // Smooth scrolling, magnetic buttons, cursor label.
  useEffect(() => {
    // The <head> script sets these before paint; React may rewrite <html>'s
    // class list on a later render, so restate them.
    const html = document.documentElement;
    html.classList.add("js");
    if (prefersReducedMotion()) {
      html.classList.add("no-motion");
      return;
    }
    const fine = finePointer();
    const ac = new AbortController();
    const { signal } = ac;

    let lenis: Lenis | null = null;
    let raf: ((t: number) => void) | null = null;
    if (fine) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      raf = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      window.asmLenis = lenis;
    }

    if (fine) {
      // Magnetic buttons
      let active: HTMLElement | null = null;
      document.addEventListener(
        "pointermove",
        (e) => {
          const b = (e.target as Element | null)?.closest?.<HTMLElement>(".site .btn");
          if (active && active !== b) {
            gsap.to(active, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,.45)" });
            active = null;
          }
          if (!b) return;
          active = b;
          const r = b.getBoundingClientRect();
          gsap.to(b, {
            x: (e.clientX - r.left - r.width / 2) * 0.16,
            y: (e.clientY - r.top - r.height / 2) * 0.24,
            duration: 0.5,
            ease: "power3.out",
          });
        },
        { signal },
      );

      // Cursor label
      const cursor = cursorRef.current;
      if (cursor) {
        const qx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
        const qy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
        let over: Element | null = null;
        document.addEventListener(
          "pointermove",
          (e) => {
            qx(e.clientX);
            qy(e.clientY);
            const el = (e.target as Element | null)?.closest?.("[data-cursor]") ?? null;
            if (el === over) return;
            over = el;
            if (el) {
              cursor.textContent = el.getAttribute("data-cursor");
              gsap.to(cursor, { scale: 1, opacity: 1, duration: 0.45, ease: "expo.out" });
            } else {
              gsap.to(cursor, { scale: 0, opacity: 0, duration: 0.3 });
            }
          },
          { signal },
        );
        document.addEventListener(
          "pointerleave",
          () => {
            over = null;
            gsap.to(cursor, { scale: 0, opacity: 0, duration: 0.3 });
          },
          { signal },
        );
      }
    }

    return () => {
      ac.abort();
      if (raf) gsap.ticker.remove(raf);
      lenis?.destroy();
      window.asmLenis = null;
    };
  }, []);

  // Per-page scroll effects.
  useEffect(() => {
    const root = document.documentElement;
    if (prefersReducedMotion()) return;
    const main = document.getElementById("main");
    if (!main) return;
    // A new page starts at the top, with the cursor label hidden.
    window.asmLenis?.scrollTo(window.scrollY, { immediate: true });
    if (cursorRef.current) gsap.set(cursorRef.current, { scale: 0, opacity: 0 });

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );

    const cancels: (() => void)[] = [];
    const ctx = gsap.context(() => {
      main.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.dataset.reveal === "img") {
          // A clipped image never "enters" for lazy loading, so load it now.
          el.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
          io.observe(el);
          return;
        }
        const inHero = !!el.closest(".hero, .ph-hero, .page-head");
        const tween = () =>
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 1.05,
            ease: "expo.out",
            delay: inHero ? 0.55 : 0,
            scrollTrigger: inHero ? undefined : { trigger: el, start: "top 92%", once: true },
          });
        if (inHero) {
          // Runs now if nothing covers the page (we are still inside the
          // context), otherwise when the splash or curtain lifts.
          let sync = true;
          cancels.push(whenPageReady(() => (sync ? tween() : ctx.add(tween))));
          sync = false;
        } else tween();
      });

      main.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = Number(el.dataset.parallax) || 8;
        gsap.fromTo(
          el,
          { yPercent: -amount },
          {
            yPercent: amount,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });

      main.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const pad = el.dataset.pad ? Number(el.dataset.pad) : 0;
        const o = { v: 0 };
        gsap.to(o, {
          v: end,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(o.v)).padStart(pad, "0");
          },
        });
      });
    }, main);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);

    root.classList.remove("menu-open");
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(t);
      io.disconnect();
      cancels.forEach((c) => c());
      ctx.revert();
    };
  }, [pathname]);

  return <div ref={cursorRef} className="cursor" aria-hidden="true" />;
}
