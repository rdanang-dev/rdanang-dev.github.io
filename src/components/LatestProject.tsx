import { useEffect, useRef, useState } from 'react';
import projectData from '../data/latestproject.json';
import { ChevronLeft, ChevronRight, ExternalLink, Github, X, Youtube } from 'lucide-react';

interface Project {
  image: string;
  featured?: boolean;
  title: string;
  desc: string;
  backendRole?: string;
  frontendRole?: string;
  devopsRole?: string;
  tags: string[];
  links?: string;
  demo?: string;
  frontend?: string;
  backend?: string;
  screenshots?: { title: string; image: string; aspect?: string }[];
}

const ProjectCarousel = ({ title, screenshots }: { title: string; screenshots: NonNullable<Project['screenshots']> }) => {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStart = useRef<number | null>(null);
  const screenshot = screenshots[active];

  useEffect(() => {
    if (screenshots.length <= 1 || lightboxOpen) return;
    const id = setInterval(() => {
      setActive((index) => (index + 1) % screenshots.length);
    }, 4000);
    return () => clearInterval(id);
  }, [screenshots.length, lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxOpen(false);
      if (event.key === 'ArrowLeft') setActive((index) => (index - 1 + screenshots.length) % screenshots.length);
      if (event.key === 'ArrowRight') setActive((index) => (index + 1) % screenshots.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, screenshots.length]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} screenshots`}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          setActive((index) => (index - 1 + screenshots.length) % screenshots.length);
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          setActive((index) => (index + 1) % screenshots.length);
        }
      }}
      onTouchStart={(event) => { touchStart.current = event.changedTouches[0].clientX; }}
      onTouchEnd={(event) => {
        if (touchStart.current === null) return;
        const distance = event.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(distance) > 40) {
          setActive((index) => (index + (distance < 0 ? 1 : -1) + screenshots.length) % screenshots.length);
        }
        touchStart.current = null;
      }}
      className="group/carousel relative flex flex-col justify-center p-4 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-6 sm:pb-3"
    >
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label={`View larger screenshot: ${screenshot.title}`}
        className="relative aspect-[16/9] w-full cursor-zoom-in overflow-hidden rounded-xl border border-border bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        style={screenshot.aspect ? { aspectRatio: screenshot.aspect } : undefined}
      >
        <img src={`/projects/${screenshot.image}`} alt={screenshot.title} className="h-full w-full object-contain" />
      </button>
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={screenshot.title}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close full view"
            className="absolute right-4 top-4 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X size={22} aria-hidden="true" />
          </button>
          {screenshots.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setActive((index) => (index - 1 + screenshots.length) % screenshots.length);
              }}
              aria-label="Previous screenshot"
              className="absolute left-4 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
          )}
          <div onClick={(event) => event.stopPropagation()} className="flex max-h-[90vh] max-w-[90vw] flex-col items-center gap-3">
            <img src={`/projects/${screenshot.image}`} alt={screenshot.title} className="max-h-[82vh] w-auto rounded-lg object-contain" />
            <p className="text-sm font-medium text-white">{screenshot.title}{screenshots.length > 1 ? ` · ${active + 1} / ${screenshots.length}` : ''}</p>
          </div>
          {screenshots.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setActive((index) => (index + 1) % screenshots.length);
              }}
              aria-label="Next screenshot"
              className="absolute right-4 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {screenshots.length > 1 && (
        <>
          <div className="flex items-center justify-between gap-3 px-1 pt-2">
            <p aria-live="polite" className="min-w-0 truncate text-sm font-medium text-foreground">{screenshot.title}</p>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{active + 1} / {screenshots.length}</span>
          </div>
          <div className="flex justify-center gap-1" aria-label="Choose screenshot">
            {screenshots.map((item, index) => (
              <button key={item.image} type="button" onClick={() => setActive(index)} aria-label={`Show screenshot ${index + 1}: ${item.title}`} aria-current={index === active ? 'true' : undefined} className={`min-h-11 min-w-11 rounded-full before:mx-auto before:block before:size-2.5 before:rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${index === active ? 'before:bg-primary' : 'before:bg-muted-foreground/50'}`} />
            ))}
          </div>
        </>
      )}
      <p className="sr-only">Screenshots show saved demos, not a live feed. Swipe, use the arrows, or focus the image and press the left or right arrow key.</p>
    </div>
  );
};

const LatestProject = () => {
  const data = projectData.data as Project[];

  return (
    <section className="w-full px-4 pb-32 pt-16 sm:px-6 sm:py-20 md:py-28" aria-labelledby="projects-title">
      <div className="mb-12 flex items-end justify-between gap-6">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">Selected work</p>
          <h2 id="projects-title" className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">Projects<span className="text-primary">.</span></h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">A few products I helped bring to life, from backend systems to polished user experiences.</p>
        </div>
        <a href="https://github.com/rdanang-dev" target="_blank" rel="noreferrer" className="hidden shrink-0 items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:inline-flex">
          More on GitHub <ExternalLink size={16} aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        {data.map((project) => (
          <article key={project.title} className={`group overflow-hidden rounded-2xl border border-border bg-card/50 transition-colors hover:border-primary/60 ${project.featured ? 'lg:col-span-2 lg:grid lg:grid-cols-2' : ''}`}>
            <ProjectCarousel
              title={project.title}
              screenshots={project.screenshots ?? [{ title: project.title, image: project.image }]}
            />

            <div className="flex flex-col p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-foreground sm:text-3xl">{project.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{project.desc}</p>
                </div>
                {(project.links || project.demo) && <ExternalLink className="mt-1 shrink-0 text-primary" size={20} aria-hidden="true" />}
              </div>

              <div className="mt-5 flex flex-wrap gap-2" aria-label={`${project.title} technologies`}>
                {project.tags.map((tag) => <span key={tag} className="rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-medium text-foreground">{tag}</span>)}
              </div>

              {(project.backendRole || project.frontendRole || project.devopsRole) && (
                <details className="group/details mt-6 border-t border-border pt-4">
                  <summary className="min-h-11 cursor-pointer list-none text-sm font-semibold text-primary marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    <span className="group-open/details:hidden">What I worked on <span aria-hidden="true">+</span></span>
                    <span className="hidden group-open/details:inline">Hide project details <span aria-hidden="true">−</span></span>
                  </summary>
                  <div className="space-y-4 pt-3 text-sm leading-relaxed text-muted-foreground">
                    {project.backendRole && <p><span className="font-semibold text-foreground">Backend · </span>{project.backendRole}</p>}
                    {project.frontendRole && <p><span className="font-semibold text-foreground">Frontend · </span>{project.frontendRole}</p>}
                    {project.devopsRole && <p><span className="font-semibold text-foreground">DevOps · </span>{project.devopsRole}</p>}
                  </div>
                </details>
              )}

              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                {project.links && <a href={project.links} target="_blank" rel="noreferrer" aria-label={`Visit ${project.title} website`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"><ExternalLink size={16} aria-hidden="true" /> Visit site</a>}
                {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" aria-label={`Watch ${project.title} demo`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Youtube size={16} aria-hidden="true" /> Watch demo</a>}
                {(project.frontend || project.backend) && <div className="flex gap-2">
                  {project.frontend && <a href={project.frontend} target="_blank" rel="noreferrer" aria-label={`${project.title} frontend repository`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Github size={18} aria-hidden="true" /></a>}
                  {project.backend && <a href={project.backend} target="_blank" rel="noreferrer" aria-label={`${project.title} backend repository`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Github size={18} aria-hidden="true" /></a>}
                </div>}
              </div>
            </div>
          </article>
        ))}
      </div>

      <a href="https://github.com/rdanang-dev" target="_blank" rel="noreferrer" className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:hidden">
        More on GitHub <ExternalLink size={16} aria-hidden="true" />
      </a>
    </section>
  );
};

export default LatestProject;
