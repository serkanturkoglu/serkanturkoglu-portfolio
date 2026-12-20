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
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const large = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1400;
    // A one-time choice from the screen size, which the server cannot know.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrc(large ? LARGE : SMALL);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    // Visitors who ask their device for reduced motion get the still poster
    // and can start the reel themselves with the button.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
      return;
    }
    video.play().catch(() => {
      // Autoplay refused (e.g. low-power mode): the poster stays and the
      // button lets the visitor start it.
      setPlaying(false);
    });
  }, [src]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => undefined);
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-background">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      {src && (
        <video
          ref={videoRef}
          src={src}
          poster={POSTER}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onPlaying={() => setVisible(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      <span className="grain" />
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/35 to-background" />

      {src && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? "Pause showreel" : "Play showreel"}
          className="absolute bottom-6 right-6 flex h-11 w-11 items-center justify-center rounded-full border border-foreground/25 text-foreground/80 backdrop-blur-sm transition-all duration-200 hover:border-foreground/60 active:scale-90 md:bottom-10 md:right-10"
        >
          {playing ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4 translate-x-px fill-current" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
