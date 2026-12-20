import Link from "next/link";
import { HeroReel } from "@/components/HeroReel";
import { JsonLd } from "@/components/JsonLd";
import { HeroSection } from "@/components/HeroSection";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { SplitText } from "@/components/SplitText";
import { about } from "@/data/siteContent";
import { SITE_URL } from "@/lib/site-url";
import { getFeaturedProjects } from "@/lib/content";
import { resolveProjects } from "@/lib/resolve-project";

const SELECTED_WORK_COUNT = 3;

export default async function HomePage() {
  const selectedProjects = getFeaturedProjects().slice(0, SELECTED_WORK_COUNT);
  const featured = await resolveProjects(selectedProjects);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Person",
              "@id": `${SITE_URL}/#person`,
              name: about.name,
              jobTitle: about.role,
              description: about.shortBio,
              url: SITE_URL,
              image: `${SITE_URL}/images/profile.jpg`,
              email: about.email,
              sameAs: about.socials.map((social) => social.href),
            },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: SITE_URL,
              name: about.name,
              publisher: { "@id": `${SITE_URL}/#person` },
            },
          ],
        }}
      />
      <HeroSection>
        {/* hero-frame: pulls the reel into a framed screen while the hero
            scrolls away. hero-media: opens like a cinema letterbox on the
            first visit of a session, then zooms and darkens on scroll. */}
        <div className="hero-frame absolute inset-0">
          <div className="hero-media absolute inset-0">
            <HeroReel />
          </div>
        </div>

        <div className="hero-content relative z-10 mx-auto w-full max-w-6xl px-6 pb-20 pt-40 md:px-10 md:pb-28">
          <p className="intro-rise mb-6 text-xs uppercase tracking-[0.2em] text-muted" style={{ animationDelay: "200ms" }}>
            {about.role} — {about.location}
          </p>
          <h1
            className="w-fit font-display font-extrabold uppercase leading-[0.98] tracking-tight drop-shadow-[0_12px_30px_rgba(0,0,0,0.55)]"
            style={{ fontSize: "var(--text-display)" }}
          >
            <SplitText text={about.name} delay={350} step={40} />
          </h1>

          <div className="intro-line relative mt-10 flex flex-col gap-6 pt-8 md:flex-row md:items-end md:justify-between">
            <p className="intro-rise max-w-sm text-sm leading-relaxed text-muted" style={{ animationDelay: "1000ms" }}>
              {about.shortBio}
            </p>
            <Link
              href="/work"
              className="intro-rise link-sweep w-fit shrink-0 text-xs font-medium uppercase tracking-[0.18em]"
              style={{ animationDelay: "1150ms" }}
            >
              View All Work
            </Link>
          </div>
        </div>

        <div className="scroll-cue pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" aria-hidden="true">
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted">Scroll</span>
          <span className="scroll-cue-line" />
        </div>
      </HeroSection>

      <section className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Reveal>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">Selected Work</p>
            </Reveal>
            <Reveal variant="mask" delay={80}>
              <h2 className="font-display max-w-xl text-3xl font-bold leading-[0.95] md:text-5xl">
                Bazı Projeler
              </h2>
            </Reveal>
          </div>
          <Reveal delay={160}>
            <Link
              href="/work"
              className="link-arrow shrink-0 text-xs font-medium uppercase tracking-[0.18em] text-muted transition-colors duration-200 hover:text-foreground"
            >
              View All Work <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((project, index) => (
            <Reveal key={project.slug} variant="card" delay={index * 110}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
