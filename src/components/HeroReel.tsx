"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The showreel is one pre-edited montage (public/showreel/), served from the
 * site itself as a plain looping video. One file, cut in advance, means no
 * player to load between clips and nothing that can stall mid-cut.
 *
 * Three files are kept: a vertical 720×1280 edit for upright phones and
 * tablets, where every shot is framed on its subject, a lighter 960×540 file
 * for small landscape screens and a 1600px file for larger ones. Only the one
 * that fits is downloaded; turning the device switches to the other shape. Visitors whose device asks to save data see the
 * still poster only.
 *
 * To change the reel, replace the files in public/showreel/ with a new edit
 * (same names): showreel-720.mp4, showreel-1600.mp4 and poster.jpg,
 * plus showreel-portrait.mp4 and poster-portrait.jpg for the vertical edit.
 */
// The ?v= number makes returning visitors load a new edit at once: raise it
// whenever the files change.
const POSTER = "/showreel/poster.jpg?v=3";
const SMALL = "/showreel/showreel-720.mp4?v=3";
const PORTRAIT = "/showreel/showreel-portrait.mp4?v=3";
const POSTER_PORTRAIT = "/showreel/poster-portrait.jpg?v=3";
const PORTRAIT_QUERY = "(max-aspect-ratio: 4/5)";
const LARGE = "/showreel/showreel-1600.mp4?v=3";

export function HeroReel() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const portrait = window.matchMedia(PORTRAIT_QUERY);
    const pick = () => {
      const large = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1400;
      setVisible(false);
      setSrc(portrait.matches ? PORTRAIT : large ? LARGE : SMALL);
    };
    pick();
    portrait.addEventListener("change", pick);
    return () => portrait.removeEventListener("change", pick);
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
      <picture>
        <source media={PORTRAIT_QUERY} srcSet={POSTER_PORTRAIT} />
        <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_35%]" fetchPriority="high" />
      </picture>
      {src && (
        <video
          ref={videoRef}
          src={src}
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
