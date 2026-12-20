"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The showreel is one pre-edited montage (public/showreel/), served from the
 * site itself as a plain looping video. One file, cut in advance, means no
 * player to load between clips and nothing that can stall mid-cut.
 *
 * Two sizes are kept: a lighter 960×540 file for phones and small screens and a
 * 1600px file for larger screens. The right one is picked once on load, so
 * only one is ever downloaded. Visitors whose device asks to save data see the
 * still poster only.
 *
 * To change the reel, replace the files in public/showreel/ with a new edit
 * (same names): showreel-720.mp4, showreel-1600.mp4 and poster.jpg.
 */
const POSTER = "/showreel/poster.jpg";
const SMALL = "/showreel/showreel-720.mp4";
const LARGE = "/showreel/showreel-1600.mp4";

export function HeroReel() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const large = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1400;
    // A one-time choice from the screen size, which the server cannot know.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrc(large ? LARGE : SMALL);
  }, []);

  // The reel never stops: there is no pause control, and if the browser
  // pauses it (autoplay refused, low-power mode, returning to the tab) it is
  // started again at the next chance.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    const play = () => {
      if (!document.hidden && video.paused) video.play().catch(() => undefined);
    };
    play();
    video.addEventListener("pause", play);
    document.addEventListener("visibilitychange", play);
    window.addEventListener("pointerdown", play, { passive: true });
    window.addEventListener("touchstart", play, { passive: true });
    window.addEventListener("scroll", play, { passive: true });
    return () => {
      video.removeEventListener("pause", play);
      document.removeEventListener("visibilitychange", play);
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("touchstart", play);
      window.removeEventListener("scroll", play);
    };
  }, [src]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-background">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_35%]" fetchPriority="high" />
      {src && (
        <video
          ref={videoRef}
          src={src}
          poster={POSTER}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          aria-hidden="true"
          onPlaying={() => setVisible(true)}
          className={`absolute inset-0 h-full w-full object-cover object-[50%_35%] transition-opacity duration-700 ease-out ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      <span className="grain" />
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/35 to-background" />
    </div>
  );
}
