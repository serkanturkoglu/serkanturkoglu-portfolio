"use client";

import Player from "@vimeo/player";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { arrangeClips, type HighlightClip } from "@/lib/highlight-clips";

/** How long each clip stays on screen once it is playing. */
const CLIP_DURATION_MS = 6500;
/** Crossfade between two clips (keep in sync with the CSS duration below). */
const CROSSFADE_MS = 1000;
const SDK_CALL_TIMEOUT_MS = 4000;
/** How long a clip may take to actually start moving before it is skipped. */
const START_TIMEOUT_MS = 5000;

/**
 * The Vimeo Player SDK's command promises (play/ready/setCurrentTime) can
 * occasionally never settle — e.g. when a postMessage acknowledgement gets
 * dropped. Racing against a timeout keeps one flaky call from freezing the
 * whole rotation forever.
 */
function withTimeout<T>(promise: Promise<T>, ms = SDK_CALL_TIMEOUT_MS): Promise<T | undefined> {
  return Promise.race([
    promise.catch(() => undefined),
    new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), ms)),
  ]);
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Slot {
  player: Player | null;
  clip: HighlightClip | null;
  /** Video width / height, used to size the iframe so it always covers the hero. */
  ratio: number;
}

/**
 * Full-bleed hero background that cycles through a short mid-clip of each
 * showreel project.
 *
 * Why two players: creating a fresh Vimeo player for every clip meant each
 * cut showed the new player loading, seeking and buffering on screen — the
 * stutter visitors saw. Now two players take turns: while one is on screen
 * the next clip loads, seeks and buffers in the hidden one, and the cut only
 * happens once that clip is actually playing, as a crossfade.
 */
export function HeroReel({ clips }: { clips: HighlightClip[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mountRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const slotsRef = useRef<Slot[]>([
    { player: null, clip: null, ratio: 16 / 9 },
    { player: null, clip: null, ratio: 16 / 9 },
  ]);
  const userPausedRef = useRef(false);

  const [active, setActive] = useState<0 | 1 | null>(null);
  const [sizes, setSizes] = useState<{ w: number; h: number }[]>([
    { w: 0, h: 0 },
    { w: 0, h: 0 },
  ]);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    const mounts = [mountRefs[0].current, mountRefs[1].current];
    if (!root || !mounts[0] || !mounts[1] || clips.length === 0) return;

    // Visitors who asked their device to save data get the still poster only.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    const order = arrangeClips(clips);
    const slots = slotsRef.current;
    const quality = window.innerWidth * (window.devicePixelRatio || 1) >= 1600 ? "1080p" : "720p";
    let destroyed = false;
    let cursor = 0;
    let current: 0 | 1 | null = null;

    function coverSize(ratio: number) {
      const w = root!.clientWidth;
      const h = root!.clientHeight;
      const width = Math.max(w, h * ratio);
      return { w: Math.ceil(width) + 2, h: Math.ceil(width / ratio) + 2 };
    }

    function resize() {
      setSizes([coverSize(slots[0].ratio), coverSize(slots[1].ratio)]);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(root);

    function nextClip() {
      const clip = order[cursor % order.length];
      cursor += 1;
      return clip;
    }

    /** Loads a clip into a hidden slot and seeks to its start, without playing. */
    async function prepare(index: 0 | 1, clip: HighlightClip): Promise<boolean> {
      const slot = slots[index];
      if (slot.player) await withTimeout(slot.player.destroy());
      mounts[index]!.innerHTML = "";

      const player = new Player(mounts[index]!, {
        url: clip.vimeoHash
          ? `https://player.vimeo.com/video/${clip.vimeoId}?h=${clip.vimeoHash}`
          : `https://player.vimeo.com/video/${clip.vimeoId}`,
        autoplay: false,
        autopause: false,
        muted: true,
        loop: true,
        controls: false,
        title: false,
        byline: false,
        portrait: false,
        dnt: true,
        playsinline: true,
        quality,
      });
      slot.player = player;
      slot.clip = clip;

      let failed = false;
      player.on("error", () => {
        failed = true;
      });

      const isReady = await withTimeout(player.ready().then(() => true));
      if (destroyed || failed || !isReady) return false;

      const [width, height] = await Promise.all([
        withTimeout(player.getVideoWidth()),
        withTimeout(player.getVideoHeight()),
      ]);
      if (width && height) {
        slot.ratio = width / height;
        resize();
      }
      await withTimeout(player.setCurrentTime(clip.start));
      return !destroyed && !failed;
    }

    /** Starts a prepared slot and resolves once frames are really moving. */
    async function startPlaying(index: 0 | 1): Promise<boolean> {
      const player = slots[index].player;
      if (!player) return false;
      const moving = new Promise<boolean>((resolve) => {
        let firstTime: number | null = null;
        const onTime = (data: { seconds: number }) => {
          if (firstTime === null) firstTime = data.seconds;
          else if (data.seconds > firstTime + 0.15) {
            player.off("timeupdate", onTime);
            resolve(true);
          }
        };
        player.on("timeupdate", onTime);
        setTimeout(() => {
          player.off("timeupdate", onTime);
          resolve(false);
        }, START_TIMEOUT_MS);
      });
      player.play().catch(() => undefined);
      return moving;
    }

    /** Fills a hidden slot with the next clip that loads, skipping broken ones. */
    async function fill(index: 0 | 1) {
      for (let attempt = 0; attempt < order.length && !destroyed; attempt++) {
        if (await prepare(index, nextClip())) return true;
      }
      return false;
    }

    async function run() {
      if (!(await fill(0)) || destroyed) return;
      let showing: 0 | 1 = 0;
      // First clip: only reveal it (over the poster) once it is playing.
      if (!(await startPlaying(0))) {
        if (!(await fill(0)) || destroyed) return;
        await startPlaying(0);
      }
      if (destroyed) return;
      current = 0;
      setActive(0);
      if (order.length < 2) return;

      let preparing = fill(1);
      while (!destroyed) {
        await wait(CLIP_DURATION_MS);
        while (!destroyed && (userPausedRef.current || document.hidden)) await wait(400);
        if (destroyed) return;

        const next: 0 | 1 = showing === 0 ? 1 : 0;
        const ok = (await preparing) && (await startPlaying(next));
        if (destroyed) return;
        if (!ok) {
          // That clip would not start in time — keep the current one on
          // screen and try the following clip instead.
          preparing = fill(next);
          continue;
        }

        current = next;
        setActive(next);
        const previous = showing;
        showing = next;
        await wait(CROSSFADE_MS + 100);
        if (destroyed) return;
        slots[previous].player?.pause().catch(() => undefined);
        preparing = fill(previous);
      }
    }

    function onVisibility() {
      if (current === null) return;
      const player = slots[current].player;
      if (document.hidden) player?.pause().catch(() => undefined);
      else if (!userPausedRef.current) player?.play().catch(() => undefined);
    }
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    run();

    return () => {
      destroyed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      for (const slot of slots) {
        slot.player?.destroy().catch(() => undefined);
        slot.player = null;
      }
    };
    // mountRefs are stable refs created on every render; clips drive the effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clips]);

  function togglePlayback() {
    if (active === null) return;
    const player = slotsRef.current[active].player;
    userPausedRef.current = !userPausedRef.current;
    setPlaying(!userPausedRef.current);
    if (userPausedRef.current) player?.pause().catch(() => undefined);
    else player?.play().catch(() => undefined);
  }

  const posterUrl = clips[0]?.thumbnailUrl;

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden bg-background">
      {clips.length === 0 ? (
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 0%, hsl(0 0% 19%) 0%, hsl(0 0% 9%) 60%, hsl(0 0% 6%) 100%)",
          }}
        />
      ) : (
        <>
          {posterUrl && (
            <Image
              src={posterUrl}
              alt=""
              fill
              priority
              quality={90}
              sizes="100vw"
              className={`hero-poster object-cover transition-opacity duration-1000 ease-out ${
                active === null ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
          {[0, 1].map((index) => (
            <div
              key={index}
              aria-hidden="true"
              className={`hero-slot pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity ease-in-out ${
                active === index ? "z-[1] opacity-100" : "z-0 opacity-0"
              }`}
              style={{
                width: sizes[index].w || "100%",
                height: sizes[index].h || "100%",
                transitionDuration: `${CROSSFADE_MS}ms`,
              }}
            >
              <div ref={mountRefs[index]} className="h-full w-full" />
            </div>
          ))}
        </>
      )}

      <span className="grain z-[2]" />
      <div className="absolute inset-0 z-[2] bg-black/30" />
      <div className="absolute inset-0 z-[2] bg-gradient-to-b from-black/20 via-black/35 to-background" />

      {active !== null && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? "Pause showreel" : "Play showreel"}
          className="absolute bottom-6 right-6 z-[3] flex h-11 w-11 items-center justify-center rounded-full border border-foreground/25 text-foreground/80 backdrop-blur-sm transition-all duration-200 hover:border-foreground/60 active:scale-90 md:bottom-10 md:right-10"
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
