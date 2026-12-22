import { ArrowDown } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { HeroShowcase } from '@/components/HeroShowcase';
import { Navbar } from '@/components/Navbar';
import { ProjectGrid } from '@/components/ProjectGrid';
import { getPublishedProjects } from '@/lib/projects';
import { SITE_CONFIG } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { projects, configured, error } = await getPublishedProjects();

  return (
    <div id="home" className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-orange-secondary">
                {SITE_CONFIG.tagline}
              </p>
              <h1
                className="mt-4 font-display text-[clamp(2.4rem,4.6vw,3.9rem)] font-extrabold leading-[1.08] tracking-tight text-ink-dark"
                style={{ textWrap: 'balance' }}
              >
                {SITE_CONFIG.heroHeading}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                {SITE_CONFIG.heroDescription}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#projects"
                  className="clay-button inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full px-7 py-3 text-sm font-semibold sm:text-base"
                >
                  {SITE_CONFIG.heroCta}
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#about"
                  className="clay-button-secondary inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold sm:text-base"
                >
                  Behind The Builds
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroShowcase />
            </div>
          </div>
        </section>

        {/* Projects Showcase Section */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="projects-heading"
                  className="font-display text-3xl font-bold tracking-tight text-ink-dark sm:text-4xl"
                >
                  Published Projects
                </h2>
                <p className="mt-2 max-w-xl text-sm text-ink-soft sm:text-base">
                  Click any card below to launch its live website in a new tab.
                </p>
              </div>
              {projects.length > 0 ? (
                <p className="tabular-nums text-sm font-medium text-ink-soft">
                  {projects.length} {projects.length === 1 ? 'project' : 'projects'} live
                </p>
              ) : null}
            </div>

            <ProjectGrid
              projects={projects}
              configured={configured}
              error={error}
            />
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-4xl">
            <div className="clay-card rounded-[36px] px-7 py-12 text-center sm:px-14 sm:py-16">
              <h2
                id="about-heading"
                className="font-display text-3xl font-bold tracking-tight text-ink-dark sm:text-4xl"
              >
                {SITE_CONFIG.aboutHeading}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
                {SITE_CONFIG.aboutDescription}
              </p>
              <div className="mt-8">
                <a
                  href="#projects"
                  className="clay-button-secondary inline-flex min-h-[44px] items-center rounded-full px-6 py-2.5 text-sm font-semibold"
                >
                  Back to Projects
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
