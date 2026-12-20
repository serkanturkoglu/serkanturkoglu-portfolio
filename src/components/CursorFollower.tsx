"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * On desktops, a round label ("Play") follows the pointer while it is over
 * an element marked with data-cursor. Hidden on touch devices and for
 * visitors who prefer reduced motion; the normal pointer always stays.
 */
export function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  // The last label stays written while the circle shrinks away, so the text
  // does not vanish before the circle does.
  const [shown, setShown] = useState("");
  const pathname = usePathname();

  // A new page means whatever was under the pointer is gone: hide the label
  // until the pointer moves again.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLabel(null);
  }, [pathname]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let frame = 0;

    // Runs only while the circle is still catching up with the pointer.
    const loop = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(loop);
      const target = (event.target as Element | null)?.closest?.("[data-cursor]");
      const next = target ? target.getAttribute("data-cursor") : null;
      setLabel(next);
      if (next) setShown(next);
    };
    const onLeave = () => setLabel(null);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[60]">
      <div
        className={`-translate-x-1/2 -translate-y-1/2 flex h-20 w-20 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold uppercase tracking-[0.2em] text-background transition-[scale,opacity] duration-300 ease-out ${
          label ? "scale-100 opacity-100" : "scale-50 opacity-0"
        }`}
      >
        {label ?? shown}
      </div>
    </div>
  );
}
