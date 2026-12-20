"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type ProjectCategory,
} from "@/data/siteContent";
import type { ResolvedProject } from "@/lib/resolve-project";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";

type Filter = "all" | ProjectCategory;

function isCategory(value: string): value is ProjectCategory {
  return (CATEGORY_ORDER as string[]).includes(value);
}

export function WorkGrid({ projects }: { projects: ResolvedProject[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const tablistRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // Lets header dropdown links like /work#music-video land on the right
  // tab. This is a one-time sync from the URL (a client-only external
  // source the server can't see), not state derived from props/render, so
  // the setState-in-effect lint rule doesn't apply here.
  useLayoutEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (isCategory(hash)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFilter(hash);
    }
  }, []);

  // One underline slides between the tabs instead of jumping. It is placed
  // under the active tab after layout (and again when the tabs reflow), and
  // moved with transform only.
  useLayoutEffect(() => {
    const list = tablistRef.current;
    const bar = indicatorRef.current;
    if (!list || !bar) return;
    const place = () => {
      const active = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!active) return;
      // First placement happens without a slide (it would sweep in from the corner).
      const first = bar.style.opacity !== "1";
      if (first) bar.style.transition = "none";
      bar.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop + active.offsetHeight - 1}px) scaleX(${active.offsetWidth / 100})`;
      bar.style.opacity = "1";
      if (first) {
        void bar.offsetWidth;
        bar.style.transition = "";
      }
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [filter]);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? projects
        : projects
            .filter((project) => project.category === filter)
            // Kategori sekmesi kendi sırasını kullanır (categoryOrder);
            // "All" sekmesindeki karışık düzen bundan etkilenmez.
            .sort(
              (a, b) =>
                (a.categoryOrder ?? a.order) - (b.categoryOrder ?? b.order)
            ),
    [projects, filter]
  );

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...CATEGORY_ORDER.map((category) => ({
      id: category,
      label: CATEGORY_LABELS[category],
    })),
  ];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter projects by category"
        ref={tablistRef}
        className="relative flex flex-wrap gap-x-8 gap-y-1 border-b border-border pb-6"
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="tab-indicator pointer-events-none absolute left-0 top-0 h-px w-[100px] origin-left bg-foreground opacity-0"
        />
        {tabs.map((tab) => {
          const active = tab.id === filter;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`py-3 text-xs font-medium uppercase tracking-[0.16em] transition-[color,scale] duration-200 ease-out active:scale-95 ${
                active ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="py-20 text-center text-sm uppercase tracking-[0.14em] text-muted">
          No projects in this category yet.
        </p>
      ) : (
        <div
          key={filter}
          className="grid grid-cols-1 gap-x-8 gap-y-14 pt-12 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((project, index) => (
            <Reveal key={project.slug} variant="card" delay={(index % 3) * 110}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
