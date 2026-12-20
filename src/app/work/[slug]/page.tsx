import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { SplitText } from "@/components/SplitText";
import { VimeoEmbed } from "@/components/VimeoEmbed";
import { CATEGORY_LABELS, about } from "@/data/siteContent";
import { SITE_URL } from "@/lib/site-url";
import { getAllProjects, getProjectBySlug, getProjectSlug } from "@/lib/content";
import { placeholderGradient } from "@/lib/placeholder";
import { resolveProject } from "@/lib/resolve-project";

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: getProjectSlug(project) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const resolved = await resolveProject(project);
  const title = `${resolved.title} — ${about.name}`;
  const url = `/work/${resolved.slug}`;

  return {
    title,
    description: resolved.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: resolved.description,
      url,
      images: resolved.thumbnailUrl ? [resolved.thumbnailUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: resolved.description,
      images: resolved.thumbnailUrl ? [resolved.thumbnailUrl] : undefined,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const resolved = await resolveProject(project);

  // The next project in the same mixed order as the "All" tab, wrapping
  // around at the end, so every project page leads on to another film.
  const all = getAllProjects();
  const position = all.findIndex((item) => getProjectSlug(item) === resolved.slug);
  const next = await resolveProject(all[(position + 1) % all.length]);

  const info: { label: string; value: string }[] = [
    { label: "Category", value: CATEGORY_LABELS[resolved.category] },
    { label: "Year", value: String(resolved.year) },
    ...(resolved.client ? [{ label: "Client", value: resolved.client }] : []),
    ...(resolved.role ? [{ label: "Role", value: resolved.role }] : []),
  ];

  // What search engines read about this film. Only facts the site already
  // has are stated; anything unknown (e.g. the publication day of a video
  // Vimeo does not share it for) is left out rather than guessed.
  const pageUrl = `${SITE_URL}/work/${resolved.slug}`;
  const videoData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: resolved.title.trim(),
    ...(resolved.description?.trim() ? { description: resolved.description.trim() } : {}),
    url: pageUrl,
    genre: CATEGORY_LABELS[resolved.category],
    dateCreated: String(resolved.year),
    director: { "@type": "Person", name: about.name, url: SITE_URL },
    ...(resolved.thumbnailUrl ? { thumbnailUrl: resolved.thumbnailUrl } : {}),
    ...(resolved.uploadDate ? { uploadDate: resolved.uploadDate } : {}),
    ...(resolved.durationSeconds ? { duration: `PT${Math.round(resolved.durationSeconds)}S` } : {}),
    ...(resolved.vimeoId
      ? {
          embedUrl: `https://player.vimeo.com/video/${resolved.vimeoId}${resolved.vimeoHash ? `?h=${resolved.vimeoHash}` : ""}`,
        }
      : {}),
    ...(resolved.client ? { sourceOrganization: { "@type": "Organization", name: resolved.client } } : {}),
  };
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/work` },
      { "@type": "ListItem", position: 3, name: resolved.title, item: pageUrl },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-36 md:px-10 md:pb-32 md:pt-44">
      <JsonLd data={videoData} />
      <JsonLd data={breadcrumbData} />
      <Link
        href="/work"
        className="mb-10 inline-block text-xs font-medium uppercase tracking-[0.18em] text-muted transition-all duration-200 hover:text-foreground active:scale-95"
      >
        ← All Work
      </Link>

      <h1 className="font-display max-w-3xl text-3xl font-bold leading-[1.05] sm:text-4xl sm:leading-[0.95] md:text-6xl">
        <SplitText
          text={resolved.title}
          delay={100}
          step={Math.max(12, Math.min(32, Math.round(700 / resolved.title.length)))}
        />
      </h1>

      <ViewTransition name={`media-${resolved.slug}`} share="media-morph" default="none">
      <div className="mt-12">
        <VimeoEmbed
          vimeoId={resolved.vimeoId}
          vimeoHash={resolved.vimeoHash}
          title={resolved.title}
          seed={resolved.slug}
          aspectRatio={resolved.aspectRatio}
          posterUrl={resolved.thumbnailUrl}
        />
      </div>
      </ViewTransition>

      <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-[1fr_280px]">
        <Reveal>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            {resolved.description}
          </p>
        </Reveal>

        <dl className="flex flex-col gap-5 border-t border-border pt-6 md:border-t-0 md:border-l md:pl-10 md:pt-0">
          {info.map((item, index) => (
            <Reveal key={item.label} delay={120 + index * 90}>
              <dt className="text-xs uppercase tracking-[0.16em] text-muted">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm">{item.value}</dd>
            </Reveal>
          ))}
        </dl>
      </div>

      {next.slug !== resolved.slug && (
        <section className="mt-28 border-t border-border pt-10 md:mt-36 md:pt-14">
          <Link
            href={`/work/${next.slug}`}
            data-cursor="Next"
            className="group grid grid-cols-1 items-end gap-8 focus-visible:outline-none md:grid-cols-[1fr_360px] md:gap-12"
          >
            <div className="min-w-0">
              <Reveal>
                <p className="link-arrow mb-5 text-xs uppercase tracking-[0.2em] text-muted">
                  Next Project <span aria-hidden="true">→</span>
                </p>
              </Reveal>
              <Reveal variant="mask" delay={80}>
                <h2 className="font-display text-3xl font-bold leading-[0.95] sm:text-4xl md:text-6xl">
                  <span className="inline-block break-words transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3">
                    {next.title}
                  </span>
                </h2>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-5 text-xs uppercase tracking-[0.14em] text-muted">
                  {CATEGORY_LABELS[next.category]}
                  {next.client ? ` — ${next.client}` : ""} · {next.year}
                </p>
              </Reveal>
            </div>

            <Reveal variant="media" delay={120}>
              {/* Shares its name with the next page's video, so on click the
                  still grows into the player. */}
              <ViewTransition name={`media-${next.slug}`} share="media-morph" default="none">
                <div
                  className="card-media relative aspect-[16/10] overflow-hidden rounded-sm"
                  style={next.thumbnailUrl ? undefined : { background: placeholderGradient(next.slug) }}
                >
                  {next.thumbnailUrl ? (
                    <div className="card-zoom absolute inset-0">
                      <div className="card-parallax absolute inset-x-0 -inset-y-[8%]">
                        <Image
                          src={next.thumbnailUrl}
                          alt={`${next.title} — ${CATEGORY_LABELS[next.category]}`}
                          fill
                          quality={90}
                          sizes="(min-width: 768px) 360px, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="grain" />
                  )}
                </div>
              </ViewTransition>
            </Reveal>
          </Link>
        </section>
      )}
    </div>
  );
}
