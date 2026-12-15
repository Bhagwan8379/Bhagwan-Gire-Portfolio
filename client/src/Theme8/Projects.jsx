// eslint-disable-next-line no-unused-vars
import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useGetAllProjectsQuery } from '../redux/api/projectsApi';
import DashboardMockup from '../assets/dashboard_mockup.png';
import MobileMockup from '../assets/mobile_mockup.png';
import TerminalMockup from '../assets/terminal_mockup.png';
import {
  DELIVERY_HIGHLIGHTS,
  SELECTED_WORK,
  TESTIMONIALS,
} from './assets/portfolioData';

const MOCKUP_FALLBACKS = [DashboardMockup, TerminalMockup, MobileMockup];
import ProjectDetailModal from './components/ProjectDetailModal';
import { useReducedMotion } from './hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial Studio Selected Work + "See for yourself" Testimonials Stage + Delivery Strip.
 */
const ProjectsTheme8 = () => {
  const { data: serverProjects } = useGetAllProjectsQuery();
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeQuote, setActiveQuote] = useState(0);
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const projects = useMemo(() => {
    if (Array.isArray(serverProjects) && serverProjects.length > 0) {
      return serverProjects.map((proj, idx) => {
        const rawTech = Array.isArray(proj.techStack)
          ? proj.techStack
          : Array.isArray(proj.technology)
          ? proj.technology
              .flatMap((t) => String(t).split(','))
              .map((t) => t.trim())
              .filter(Boolean)
          : typeof proj.technology === 'string' && proj.technology.trim()
          ? proj.technology
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [];

        const inferredCategory =
          proj.category ||
          (rawTech.some((t) => /native|expo|mobile/i.test(t))
            ? 'Mobile'
            : rawTech.some((t) => /node|mongo|express/i.test(t))
            ? 'Full-Stack'
            : 'UI Systems');

        const hasGenericAvatar =
          !proj.hero ||
          /Bhagwan_au3zhm/i.test(proj.hero) ||
          proj.hero === 'undefined';

        const resolvedHero = hasGenericAvatar
          ? inferredCategory === 'Mobile'
            ? MobileMockup
            : MOCKUP_FALLBACKS[idx % MOCKUP_FALLBACKS.length]
          : proj.hero;

        return {
          ...proj,
          hero: resolvedHero,
          category: inferredCategory,
          techStack: rawTech.length > 0 ? rawTech : ['Full-Stack'],
          role:
            proj.category ||
            (rawTech.length > 0
              ? rawTech.slice(0, 3).join(' · ')
              : 'Full-Stack Engineering'),
          year:
            proj.year ||
            (proj.createdAt
              ? String(new Date(proj.createdAt).getFullYear())
              : String(2025 - Math.floor(idx / 2))),
        };
      });
    }
    return SELECTED_WORK;
  }, [serverProjects]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category || 'Full-Stack'))
    );
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projects;
    return projects.filter((p) => (p.category || 'Full-Stack') === activeFilter);
  }, [projects, activeFilter]);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container || reducedMotion) return undefined;

    const cards = container.querySelectorAll('[data-work-card]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, container);

    return () => ctx.revert();
  }, [reducedMotion, filteredProjects.length]);

  const activeTestimonial = TESTIMONIALS[activeQuote] || TESTIMONIALS[0];

  const nextQuote = () =>
    setActiveQuote((prev) => (prev + 1) % TESTIMONIALS.length);
  const prevQuote = () =>
    setActiveQuote((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <>
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <div className="tg-root">
        {/* ── 04 SELECTED WORK ── */}
        <section
          id="ed-work"
          ref={sectionRef}
          aria-label="Selected Work"
          className="py-20 sm:py-28 px-4 sm:px-8 lg:px-12 border-t border-[rgba(43,43,43,0.1)]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 mb-12 border-b border-[rgba(43,43,43,0.1)]">
              <div className="space-y-3">
                <p className="tg-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                  04 &mdash; Selected Work
                </p>
                <h2 className="tg-display text-4xl sm:text-5xl lg:text-6xl font-normal text-[#141414]">
                  Recent projects.
                </h2>
              </div>

              {/* Filter Pill Switcher */}
              <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-white border border-[rgba(43,43,43,0.12)] self-start lg:self-auto max-w-full">
                {categories.map((cat) => {
                  const active = activeFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveFilter(cat)}
                      className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-[#555555] hover:text-[#141414]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="tg-work-filter"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#141518]"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {filteredProjects.map((project, idx) => (
                <article
                  key={project._id || idx}
                  data-work-card
                  data-cursor="Explore"
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  className="tg-card p-4 sm:p-5 group cursor-pointer flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[15px] bg-[#e6e5e2] border border-[rgba(43,43,43,0.08)]">
                      <img
                        src={project.hero}
                        alt={project.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] tg-mono uppercase tracking-[0.14em] text-[#141414] border border-[rgba(43,43,43,0.1)]">
                        {project.year || '2025'}
                      </span>
                    </div>

                    <div className="pt-5 px-1 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="tg-display text-2xl sm:text-3xl font-medium text-[#141414] group-hover:text-[#fc4778] transition-colors duration-300">
                          {project.name}
                        </h3>
                        <span className="w-9 h-9 rounded-full border border-[rgba(43,43,43,0.14)] flex items-center justify-center shrink-0 text-[#141414] group-hover:bg-[#141518] group-hover:text-white group-hover:border-[#141518] transition-colors">
                          <ArrowUpRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </span>
                      </div>

                      <p className="text-sm text-[#525252] leading-relaxed line-clamp-2">
                        {project.desc}
                      </p>
                    </div>
                  </div>

                  {/* Thinking Gods style mono bottom fact strip */}
                  <div className="px-1 pt-3 border-t border-[rgba(43,43,43,0.09)] flex flex-wrap items-center justify-between gap-2 text-[11px] tg-mono uppercase tracking-[0.11em] text-[#666666]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[#2b2b2b] font-bold">
                        {project.client || project.category || 'Engineering'}
                      </span>
                      <span className="opacity-40">&middot;</span>
                      <span>
                        {(project.techStack || []).slice(0, 2).join(' / ')}
                      </span>
                    </div>
                    <span className="text-[#fc4778] font-bold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      View project &rarr;
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── 05 TESTIMONIALS SPOTLIGHT ("SEE FOR YOURSELF") & DELIVERY STRIP ── */}
        <section
          id="ed-testimonials"
          aria-label="Testimonials and delivery highlights"
          className="py-20 sm:py-24 px-4 sm:px-8 lg:px-12 border-t border-[rgba(43,43,43,0.1)]"
        >
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left Light Editorial Panel */}
              <div className="lg:col-span-5 tg-card p-8 sm:p-11 flex flex-col justify-between gap-10">
                <div className="space-y-4">
                  <p className="tg-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                    05 &mdash; Endorsements
                  </p>
                  <h2 className="tg-display text-4xl sm:text-5xl font-normal text-[#141414]">
                    See for yourself.
                  </h2>
                  <p className="text-sm sm:text-base text-[#525252] leading-relaxed">
                    Feedback from engineering leads and collaborators across web
                    platforms and mobile product launches.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-[rgba(43,43,43,0.1)]">
                  <span className="tg-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                    0{activeQuote + 1} / 0{TESTIMONIALS.length}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-magnetic
                      onClick={prevQuote}
                      aria-label="Previous endorsement"
                      className="w-10 h-10 rounded-full border border-[rgba(43,43,43,0.16)] bg-white flex items-center justify-center text-[#141414] hover:bg-[#141518] hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <button
                      type="button"
                      data-magnetic
                      onClick={nextQuote}
                      aria-label="Next endorsement"
                      className="w-10 h-10 rounded-full border border-[rgba(43,43,43,0.16)] bg-white flex items-center justify-center text-[#141414] hover:bg-[#fc4778] hover:border-[#fc4778] hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Dark Charcoal Dot-Matrix Quote Stage */}
              <div className="lg:col-span-7 relative rounded-[24px] bg-[#141518] text-white border border-white/10 p-8 sm:p-11 flex flex-col justify-between gap-10 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.16)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 tg-dot-surface-dark opacity-70"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none -top-16 -right-16 absolute w-64 h-64 rounded-full blur-[80px] opacity-25"
                  style={{ backgroundColor: '#fc4778' }}
                />

                <div className="relative z-10 flex items-center justify-between">
                  <span
                    aria-hidden="true"
                    className="tg-display text-5xl leading-none text-white/30 select-none"
                  >
                    &ldquo;
                  </span>
                  <span className="tg-mono text-[10px] uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-white/10 text-white/75 border border-white/10">
                    Verified Feedback
                  </span>
                </div>

                <div className="relative z-10 min-h-[160px] flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    <motion.blockquote
                      key={activeQuote}
                      initial={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 12, filter: 'blur(4px)' }
                      }
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, filter: 'blur(3px)' }
                      }
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-6"
                    >
                      <p className="tg-display text-2xl sm:text-3xl lg:text-[2.1rem] text-white leading-[1.2] font-normal">
                        {activeTestimonial.quote}
                      </p>
                      <footer className="space-y-1">
                        <p className="text-sm font-semibold text-white">
                          {activeTestimonial.author}
                        </p>
                        <p className="tg-mono text-[11px] uppercase tracking-[0.16em] text-white/55">
                          {activeTestimonial.context}
                        </p>
                      </footer>
                    </motion.blockquote>
                  </AnimatePresence>
                </div>

                {/* Pagination Dots */}
                <div className="relative z-10 flex items-center gap-2 pt-2">
                  {TESTIMONIALS.map((item, idx) => (
                    <button
                      key={item.author + idx}
                      type="button"
                      aria-label={`Testimonial ${idx + 1}`}
                      onClick={() => setActiveQuote(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activeQuote
                          ? 'w-8 bg-[#fc4778]'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Delivery Proof Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {DELIVERY_HIGHLIGHTS.map((item) => (
                <div
                  key={item.metric}
                  className="tg-card p-6 sm:p-7 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <h3 className="tg-display text-2xl sm:text-3xl font-medium text-[#141414]">
                      {item.metric}
                    </h3>
                    <p className="text-sm text-[#525252] leading-relaxed">
                      {item.caption}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[rgba(43,43,43,0.1)] tg-mono text-[10px] uppercase tracking-[0.12em] text-[#2b2b2b]">
                      {item.tagA}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[rgba(43,43,43,0.1)] tg-mono text-[10px] uppercase tracking-[0.12em] text-[#666666]">
                      {item.tagB}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ProjectsTheme8;
