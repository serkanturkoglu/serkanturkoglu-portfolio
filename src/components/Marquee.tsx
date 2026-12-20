/**
 * A slow, endless strip of names. The list is drawn twice side by side and
 * the strip moves by exactly one copy, so the loop has no seam. It pauses
 * under the pointer and stands still for visitors who prefer reduced motion.
 */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const row = (hidden: boolean) => (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-10 pr-10">
          <span>{item}</span>
          <span className="h-1 w-1 rounded-full bg-foreground/30" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={label} className="marquee border-y border-border py-6 md:py-8">
      <div className="marquee-track font-display text-xl font-semibold uppercase tracking-[0.06em] text-foreground/70 md:text-3xl">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
