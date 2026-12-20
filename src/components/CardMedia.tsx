"use client";

import Player from "@vimeo/player";
import { useEffect, useRef, useState, type ReactNode } from "react";

const HOVER_DELAY_MS = 280;

/**
 * Thumbnail area of a project card. On devices with a real mouse, resting on
 * a card for a moment plays a short muted preview of the video in place of
 * the still. Only one preview loads at a time, it starts partway into the
 * video, and it fades in only once frames are actually moving, so there is no
 * flash of a loading player. Touch devices keep the still image.
 */
export function CardMedia({
  vimeoId,
  vimeoHash,
  durationSeconds,
  className,
  style,
  children,
}: {
  vimeoId?: string;
  vimeoHash?: string;
  durationSeconds?: number;
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [showing, setShowing] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    if (!hovering || !vimeoId) return;
    const root = rootRef.current;
    const mount = mountRef.current;
    if (!root || !mount) return;

    let player: Player | null = null;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      player = new Player(mount, {
        url: vimeoHash
          ? `https://player.vimeo.com/video/${vimeoId}?h=${vimeoHash}`
          : `https://player.vimeo.com/video/${vimeoId}`,
        background: true,
        muted: true,
        autopause: false,
        dnt: true,
        quality: "540p",
      });
      try {
        await player.ready();
        const [w, h] = await Promise.all([player.getVideoWidth(), player.getVideoHeight()]);
        if (cancelled) return;
        const ratio = w && h ? w / h : 16 / 9;
        const width = Math.max(root.clientWidth, root.clientHeight * ratio);
        setSize({ w: Math.ceil(width) + 2, h: Math.ceil(width / ratio) + 2 });
        if (durationSeconds && durationSeconds > 20) {
          await player.setCurrentTime(Math.round(durationSeconds * 0.3));
        }
        let first: number | null = null;
        player.on("timeupdate", ({ seconds }: { seconds: number }) => {
          if (first === null) first = seconds;
          // Shown only after frames have really advanced for a moment, so
          // neither a loading player nor a blank first frame is ever seen.
          else if (seconds > first + 0.35 && !cancelled) setShowing(true);
        });
        await player.play();
      } catch {
        // A preview that cannot play simply never appears; the still stays.
      }
    }, HOVER_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      setShowing(false);
      player?.destroy().catch(() => undefined);
      mount.innerHTML = "";
    };
  }, [hovering, vimeoId, vimeoHash, durationSeconds]);

  return (
    <div
      ref={rootRef}
      className={className}
      style={style}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches) setHovering(true);
      }}
      onPointerLeave={() => setHovering(false)}
    >
      {children}
      {vimeoId && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ease-out ${
            showing ? "opacity-100" : "opacity-0"
          }`}
          style={size ? { width: size.w, height: size.h } : { inset: 0 }}
        >
          <div ref={mountRef} className="card-preview h-full w-full" />
        </div>
      )}
    </div>
  );
}
