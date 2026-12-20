"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type RevealVariant = "fade" | "mask" | "card" | "media";

/**
 * Animates its content in the first time it scrolls into view.
 *
 * - fade:  fades and lifts in (default)
 * - mask:  the child slides up out of a clipping mask (headings)
 * - card:  a project card — the thumbnail opens like a curtain and the image
 *          settles from a slight zoom, then the caption fades in
 * - media: an image block, same curtain without a caption
 *
 * Before hydration the server HTML is hidden only when JavaScript runs (the
 * `js` class on <html>), with a CSS failsafe that shows it after 2.5s, so the
 * page never stays blank. Visitors who prefer reduced motion get no motion.
 */
export function Reveal({
  children,
  delay = 0,
  variant = "fade",
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  variant?: RevealVariant;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const onScreen = rect.top < window.innerHeight * 0.95 && rect.bottom > 0;
    if (onScreen || typeof IntersectionObserver === "undefined") {
      // Already on screen when the page opens: play the entrance right away.
      const frame = requestAnimationFrame(() => setState("shown"));
      return () => cancelAnimationFrame(frame);
    }
    // Below the fold: hold it back until it scrolls into view.
    setState("hidden");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={state}
      data-variant={variant}
      className={className}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
