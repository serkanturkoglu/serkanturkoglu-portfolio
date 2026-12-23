"use client";

import { useEffect } from "react";

/**
 * Every click or tap sends a soft ring outwards from the pointer. Visitors
 * who prefer reduced motion do not get it.
 */
export function ClickPulse() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pulse = (event: PointerEvent) => {
      const ring = document.createElement("span");
      ring.className = "click-pulse";
      ring.style.left = `${event.clientX}px`;
      ring.style.top = `${event.clientY}px`;
      ring.addEventListener("animationend", () => ring.remove());
      document.body.appendChild(ring);
    };
    window.addEventListener("pointerdown", pulse, { passive: true });
    return () => window.removeEventListener("pointerdown", pulse);
  }, []);

  return null;
}
