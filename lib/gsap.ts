"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Phones skip the full-screen curtain and splash: pages open at once. */
export function isSmallScreen() {
  return window.matchMedia("(max-width: 720px)").matches;
}

/**
 * Fired when a page is uncovered: by SiteLoader when the splash hands off, and
 * by PageTransition as its curtain starts to lift.
 */
export const PAGE_READY_EVENT = "asm:page-ready";

/**
 * Runs `callback` once the page is actually visible — immediately if nothing
 * covers it, otherwise when the splash or the page-transition curtain lifts.
 * Returns a function that cancels the wait.
 */
export function whenPageReady(callback: () => void) {
  const html = document.documentElement;
  const covered = () =>
    html.hasAttribute("data-intro-active") || html.hasAttribute("data-transitioning");
  if (!covered()) {
    callback();
    return () => {};
  }
  // Listen for the event, and also watch the attributes themselves, so a
  // wait that starts mid-splash can never miss the moment it lifts.
  let done = false;
  const stop = () => {
    window.removeEventListener(PAGE_READY_EVENT, onReady);
    observer.disconnect();
  };
  const onReady = () => {
    if (done) return;
    done = true;
    stop();
    // The event is dispatched from inside the splash's (or the curtain's)
    // GSAP timeline callback. GSAP adds any tween created synchronously there
    // to *that* context, which is reverted when the splash unmounts — so run
    // the callback on the next microtask, outside it.
    queueMicrotask(callback);
  };
  const observer = new MutationObserver(() => {
    if (!covered()) onReady();
  });
  observer.observe(html, {
    attributes: true,
    attributeFilter: ["data-intro-active", "data-transitioning"],
  });
  window.addEventListener(PAGE_READY_EVENT, onReady);
  return () => {
    done = true;
    stop();
  };
}
