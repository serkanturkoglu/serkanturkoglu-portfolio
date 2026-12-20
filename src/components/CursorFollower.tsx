"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * On desktops a small dot trails the pointer with a little weight. Over
 * links and buttons it opens into a ring; over an element marked with
 * data-cursor (project cards) it grows into a labelled circle ("Play").
 * Every click sends a soft ring outwards from the pointer, on touch screens
 * too. The normal pointer always stays; visitors who prefer reduced motion
 * get none of this.
 */
export function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"hidden" | "dot" | "ring" | "label">("hidden");
  // The last label stays written while the circle shrinks away.
  const [shown, setShown] = useState("");
  const pathname = usePathname();

  // A new page means whatever was under the pointer is gone.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode((current) => (current === "hidden" ? current : "dot"));
  }, [pathname]);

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

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return () => window.removeEventListener("pointerdown", pulse);

    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;
    let started = false;

    // Runs only while the dot is still catching up with the pointer.
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      if (!started) {
        started = true;
        cx = x;
        cy = y;
      }
      if (!frame) frame = requestAnimationFrame(loop);
      const target = event.target as Element | null;
      const labelled = target?.closest?.("[data-cursor]");
      if (labelled) {
        setShown(labelled.getAttribute("data-cursor") ?? "");
        setMode("label");
      } else if (target?.closest?.("a, button, [role='tab']")) {
        setMode("ring");
      } else {
        setMode("dot");
      }
    };
    const onLeave = () => setMode("hidden");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointerdown", pulse);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[60]">
      <div className="cursor-dot" data-mode={mode}>
        <span>{shown}</span>
      </div>
    </div>
  );
}
