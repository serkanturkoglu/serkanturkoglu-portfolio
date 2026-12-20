import type { ProjectCategory } from "@/data/siteContent";
import type { ResolvedProject } from "@/lib/resolve-project";

export interface HighlightClip {
  vimeoId: string;
  vimeoHash?: string;
  /** Seconds into the video where the hero montage should start playing. */
  start: number;
  category: ProjectCategory;
  thumbnailUrl?: string;
}

/**
 * Picks a starting point a little before the middle of the video instead of
 * frame one, since intros/logos rarely make a good loop for a background
 * reel. Falls back to the very start if the duration isn't known yet.
 */
export function computeClipStart(durationSeconds: number | undefined, clipLength = 7): number {
  if (!durationSeconds || durationSeconds <= clipLength * 2) return 0;
  return Math.max(0, Math.round(durationSeconds * 0.42 - clipLength / 2));
}

/**
 * Builds the hero montage playlist from the showreel projects that have a
 * Vimeo link. Mark a project with `showreel: true` and it joins the rotation.
 */
export function buildHighlightClips(projects: ResolvedProject[]): HighlightClip[] {
  return projects
    .filter((project): project is ResolvedProject & { vimeoId: string } =>
      Boolean(project.vimeoId)
    )
    .map((project) => ({
      vimeoId: project.vimeoId,
      vimeoHash: project.vimeoHash,
      start: computeClipStart(project.durationSeconds),
      category: project.category,
      thumbnailUrl: project.thumbnailUrl,
    }));
}

/** Fisher-Yates — gives each page load a different playback order. */
function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles the reel, then avoids two clips of the same category back to back
 * where possible, so a music video, a commercial and a fashion film alternate.
 */
export function arrangeClips(clips: HighlightClip[]): HighlightClip[] {
  const pool = shuffle(clips);
  const result: HighlightClip[] = [];
  while (pool.length > 0) {
    const last = result[result.length - 1];
    const index = pool.findIndex((clip) => clip.category !== last?.category);
    result.push(pool.splice(index === -1 ? 0 : index, 1)[0]);
  }
  return result;
}
