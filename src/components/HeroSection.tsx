"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The full-height hero. While it scrolls away, it writes its progress (0 to 1)
 * into the --hero-p CSS variable: the showreel slowly zooms and darkens and
 * the text drifts up faster than the page (see .hero-* in globals.css).
 */
export function HeroSection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  // The letterbox opening plays once per browser session: after it has run,
  // later visits to the home page start straight on the full frame.
  useEffect(() => {
    const timer = setTimeout(() => {
      document.documentElement.classList.add("intro-seen");
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {
        // Storage can be unavailable (private mode); the class still applies.
      }
    }, 2600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / (section.offsetHeight || 1)));
      section.style.setProperty("--hero-p", progress.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} className="hero relative flex min-h-dvh flex-col justify-end overflow-hidden">
      {children}
    </section>
  );
}
