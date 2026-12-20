import { placeholderGradient } from "@/lib/placeholder";

/** Shapes the player may take: anything from a 9:16 vertical to 2.4:1 scope. */
const MIN_RATIO = 0.5;
const MAX_RATIO = 2.4;

export function VimeoEmbed({
  vimeoId,
  vimeoHash,
  title,
  seed,
  aspectRatio,
  posterUrl,
}: {
  vimeoId?: string;
  vimeoHash?: string;
  title: string;
  seed: string;
  /** Width ÷ height of the film. The player takes the film's own shape, so
      4:3 and scope pictures are not boxed inside a 16:9 frame. */
  aspectRatio?: number;
  /** Still shown behind the player while it loads, instead of a black box. */
  posterUrl?: string;
}) {
  if (!vimeoId) {
    return (
      <div
        className="relative flex aspect-video items-center justify-center overflow-hidden rounded-sm"
        style={{ background: placeholderGradient(seed) }}
      >
        <span className="grain" />
        <div className="relative flex flex-col items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-foreground/25">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 translate-x-px fill-foreground/70"
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">
            Video coming soon
          </p>
        </div>
      </div>
    );
  }

  const params = new URLSearchParams({ title: "0", byline: "0", portrait: "0" });
  if (vimeoHash) params.set("h", vimeoHash);

  const ratio = aspectRatio ? Math.min(MAX_RATIO, Math.max(MIN_RATIO, aspectRatio)) : 16 / 9;
  // Portrait and near-square films would be taller than the screen at full
  // width, so they are narrowed and centred instead.
  const narrow = ratio < 1.5;

  return (
    <div
      className="relative mx-auto overflow-hidden rounded-sm bg-surface bg-cover bg-center"
      style={{
        aspectRatio: String(ratio),
        maxWidth: narrow ? `min(100%, calc(78dvh * ${ratio.toFixed(4)}))` : undefined,
        backgroundImage: posterUrl ? `url("${posterUrl}")` : undefined,
      }}
    >
      <iframe
        src={`https://player.vimeo.com/video/${vimeoId}?${params.toString()}`}
        title={title}
        className="absolute inset-0 h-full w-full"
        allow="autoplay; fullscreen; picture-in-picture"
        loading="lazy"
        allowFullScreen
      />
    </div>
  );
}
