/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGetAllEducationQuery } from '../redux/api/educationApi';
import PortraitFallback from '../assets/image.png';
const PORTRAIT_URL = 'https://res.cloudinary.com/dmolheokh/image/upload/v1744097393/Bhagwan_au3zhm.jpg';
import {
  ABOUT_STORY,
  CRAFT_RAIL,
  EXPERIENCE_LIST,
  PROCESS_STEPS,
} from './assets/portfolioData';
import ExpandedCraftRail from './components/ExpandedCraftRail';
import { useReducedMotion } from './hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const ProcessIcon = ({ index }) => {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12">
          <circle cx="32" cy="32" r="28" stroke="#2b2b2b" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="17" stroke="#2b2b2b" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="5" fill="#fc4778" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12">
          <rect x="6" y="6" width="32" height="32" rx="4" stroke="#2b2b2b" strokeWidth="1.5" />
          <rect x="16" y="16" width="32" height="32" rx="4" stroke="#2b2b2b" strokeWidth="1.5" />
          <rect x="26" y="26" width="32" height="32" rx="4" stroke="#fc4778" strokeWidth="1.5" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12">
          <rect x="8" y="10" width="20" height="20" rx="4" stroke="#2b2b2b" strokeWidth="1.5" />
          <rect x="36" y="10" width="20" height="20" rx="4" stroke="#2b2b2b" strokeWidth="1.5" />
          <rect x="8" y="36" width="48" height="18" rx="4" stroke="#2b2b2b" strokeWidth="1.5" />
          <circle cx="46" cy="45" r="3.5" fill="#fc4778" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12">
          <path
            d="M12 46 L28 30 L38 38 L52 18"
            stroke="#2b2b2b"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M40 18 H52 V30"
            stroke="#2b2b2b"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="52" cy="18" r="4.5" fill="#fc4778" />
        </svg>
      );
  }
};

/**
 * Studio Process, About, Interactive Craft Rail, and Experience Timeline.
 */
const AboutTheme8 = () => {
  const { data: serverEducation } = useGetAllEducationQuery();
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const timelineItems = useMemo(() => {
    if (Array.isArray(serverEducation) && serverEducation.length > 0) {
      const mapped = serverEducation.map((item) => ({
        period: item.year || 'Completed',
        role: item.degree || item.stream || 'Computer Science',
        organization: item.institute || item.college || 'University',
        location:
          item.college && item.institute && item.college !== item.institute
            ? item.college
            : 'Maharashtra, India',
        summary: item.stream
          ? `Specialization: ${item.stream}${item.desc ? ` — ${item.desc}` : ''}`
          : item.desc || '',
      }));
      return [...EXPERIENCE_LIST.slice(0, 2), ...mapped];
    }
    return EXPERIENCE_LIST;
  }, [serverEducation]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return undefined;

    const reveals = container.querySelectorAll('[data-ed-reveal]');
    const ctx = gsap.context(() => {
      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, container);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className="tg-root">
      {/* ── 01 HOW I WORK (PROCESS) ── */}
      <section
        id="ed-process"
        aria-label="How I work"
        className="py-20 sm:py-28 px-4 sm:px-8 lg:px-12"
      >
        <div className="max-w-7xl mx-auto">
          <div data-ed-reveal className="max-w-2xl mb-12 sm:mb-16 space-y-3">
            <p className="tg-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
              01 &mdash; How I work
            </p>
            <h2 className="tg-display text-4xl sm:text-5xl lg:text-6xl font-normal text-[#141414]">
              An engineering process you can count on.
            </h2>
            <p className="text-base text-[#4a4a4a] leading-relaxed">
              From system architecture to polished motion—here is how every web or
              mobile build moves smoothly from idea to production.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROCESS_STEPS.map((step, idx) => (
              <article
                key={step.num}
                data-ed-reveal
                className="tg-card p-7 sm:p-8 flex flex-col justify-between gap-7 group hover:-translate-y-1.5"
              >
                <div className="flex items-start justify-between">
                  <div className="transition-transform duration-500 group-hover:scale-105 group-hover:rotate-3">
                    <ProcessIcon index={idx} />
                  </div>
                  <span className="tg-mono text-xs font-bold text-[#fc4778] px-2.5 py-1 rounded-full bg-[#fc4778]/10">
                    {step.num}
                  </span>
                </div>

                <div className="space-y-3">
                  <span className="tg-mono text-[10px] uppercase tracking-[0.16em] text-[#767676] block">
                    {step.tag}
                  </span>
                  <h3 className="tg-display text-2xl font-medium text-[#141414] group-hover:text-[#fc4778] transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#525252] leading-relaxed">
                    {step.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── 02 ABOUT & INTERACTIVE CRAFT RAIL ── */}
      <section
        id="ed-about"
        aria-label="About"
        className="py-20 sm:py-28 px-4 sm:px-8 lg:px-12 border-t border-[rgba(43,43,43,0.1)]"
      >
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Portrait Card */}
            <div data-ed-reveal className="lg:col-span-5">
              <div className="tg-card p-3 overflow-hidden group">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-[15px] bg-[#e6e5e2]">
                  <img
                    src={PORTRAIT_URL}
                    alt="Bhagwan Babasaheb Gire"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PortraitFallback;
                    }}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="pt-4 pb-2 px-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#141414]">
                      Bhagwan Gire
                    </p>
                    <p className="tg-mono text-[11px] text-[#666666]">
                      Chhatrapati Sambhajinagar, India
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#f1f1f1] border border-[rgba(43,43,43,0.1)] text-[10px] tg-mono uppercase tracking-[0.12em] text-[#2b2b2b]">
                    Full-Stack
                  </span>
                </div>
              </div>
            </div>

            {/* Bio & Interactive Tech Pills */}
            <div data-ed-reveal className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <p className="tg-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                  02 &mdash; {ABOUT_STORY.eyebrow}
                </p>
                <h2 className="tg-display text-4xl sm:text-5xl lg:text-6xl font-normal text-[#141414]">
                  {ABOUT_STORY.heading}
                </h2>
              </div>

              <div className="space-y-5 text-base sm:text-lg text-[#4a4a4a] leading-relaxed">
                {ABOUT_STORY.paragraphs.map((text, idx) => (
                  <p key={idx}>{text}</p>
                ))}
              </div>

              <div className="pt-6 border-t border-[rgba(43,43,43,0.1)]">
                <p className="tg-mono text-xs uppercase tracking-[0.14em] text-[#666666] mb-4">
                  Core Technologies
                </p>
                <div className="flex flex-wrap gap-2">
                  {ABOUT_STORY.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#2b2b2b] bg-[#fafafa] border border-[rgba(43,43,43,0.12)] hover:border-[#fc4778] hover:text-[#141414] hover:-translate-y-0.5 transition-all cursor-default"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Craft Pillars (Thinking Gods Expanded Cards) */}
          <div data-ed-reveal className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="tg-mono text-xs uppercase tracking-[0.16em] text-[#666666] mb-2">
                  Capabilities &mdash; Interactive
                </p>
                <h3 className="tg-display text-3xl sm:text-4xl font-normal text-[#141414]">
                  What I build best.
                </h3>
              </div>
              <p className="tg-mono text-[11px] uppercase tracking-[0.12em] text-[#767676]">
                Hover or tap any card to expand
              </p>
            </div>

            <ExpandedCraftRail items={CRAFT_RAIL} />
          </div>
        </div>
      </section>

      {/* ── 03 EXPERIENCE & EDUCATION ── */}
      <section
        id="ed-experience"
        aria-label="Experience and Education"
        className="py-20 sm:py-28 px-4 sm:px-8 lg:px-12 border-t border-[rgba(43,43,43,0.1)]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div data-ed-reveal className="lg:col-span-4 space-y-3">
              <p className="tg-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                03 &mdash; Experience
              </p>
              <h2 className="tg-display text-4xl sm:text-5xl font-normal text-[#141414]">
                Background &amp; Roles.
              </h2>
              <p className="text-sm text-[#555555] leading-relaxed">
                Internship, freelance production builds, and academic foundation in
                Computer Science.
              </p>
            </div>

            <div className="lg:col-span-8 space-y-3.5">
              {timelineItems.map((item, idx) => (
                <div
                  key={idx}
                  data-ed-reveal
                  className="tg-card p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start group"
                >
                  <div className="sm:col-span-4 space-y-1">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#f1f1f1] border border-[rgba(43,43,43,0.1)] tg-mono text-[11px] uppercase tracking-[0.12em] text-[#2b2b2b]">
                      {item.period}
                    </span>
                    <p className="text-xs text-[#767676] pt-1">{item.location}</p>
                  </div>

                  <div className="sm:col-span-8">
                    <h3 className="tg-display text-xl sm:text-2xl font-medium text-[#141414] group-hover:text-[#fc4778] transition-colors">
                      {item.role}
                    </h3>
                    <p className="tg-mono text-xs uppercase tracking-[0.1em] text-[#e5484d] mt-1 mb-2.5">
                      {item.organization}
                    </p>
                    {item.summary && (
                      <p className="text-sm text-[#4a4a4a] leading-relaxed">
                        {item.summary}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutTheme8;
