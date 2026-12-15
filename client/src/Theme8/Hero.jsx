// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { HERO_CONTENT } from './assets/portfolioData';
import HeroSculpture from './scenes/HeroSculpture';
import MagneticCursor from './components/MagneticCursor';
import MeshFlowCanvas from './components/MeshFlowCanvas';
import FocusRevealText from './components/FocusRevealText';
import { useReducedMotion } from './hooks/useReducedMotion';
import './Theme8.css';

/**
 * Editorial Studio Hero Section (inspired by Thinking Gods):
 * - Interactive Mesh Flow dot-matrix canvas + soft top-right coral glow
 * - Mono credibility strip with pink highlights
 * - Kinetic Outfit headline + Focus Reveal interactive capability frame
 * - Glow Ring primary button + Studio 3D sculpture stage + Stack marquee
 */
const HeroTheme8 = () => {
  const heroRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = heroRef.current;
    if (!container || reducedMotion) return undefined;

    const items = container.querySelectorAll('[data-hero-reveal]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
        }
      );
    }, container);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <MagneticCursor />

      <section
        id="ed-hero"
        ref={heroRef}
        aria-label="Introduction"
        className="tg-root relative overflow-hidden pt-24 sm:pt-28 pb-14 sm:pb-20 px-4 sm:px-8 lg:px-12 rounded-b-[28px] border-b border-[rgba(43,43,43,0.1)]"
      >
        {/* Interactive Dot-Mesh Background */}
        <MeshFlowCanvas variant="light" spacing={26} />

        {/* Signature Soft Top-Right Coral Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[8%] w-[440px] h-[440px] rounded-full opacity-55 blur-[95px]"
          style={{
            background:
              'radial-gradient(circle, rgba(252,71,120,0.42) 0%, rgba(229,72,77,0.18) 45%, transparent 75%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Top Availability Pill Row */}
          <div
            data-hero-reveal
            className="flex flex-wrap items-center justify-start sm:justify-end gap-4 pb-5"
          >
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[rgba(43,43,43,0.12)] shadow-xs">
              <span className="relative w-2 h-2 rounded-full bg-[#fc4778] tg-beacon" />
              <span className="tg-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#2b2b2b]">
                Open to Engineering Roles
              </span>
            </div>
          </div>

          {/* 12-Column Studio Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-2 sm:py-5">
            {/* Left Copy & Interactive Controls */}
            <div className="lg:col-span-7 space-y-5">
              <div data-hero-reveal className="space-y-3">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-[rgba(43,43,43,0.1)] text-[11px] tg-mono uppercase tracking-[0.16em] text-[#555555]">
                  {HERO_CONTENT.role}
                </span>

                <h1 className="tg-display text-4xl sm:text-5xl lg:text-[3.85rem] xl:text-[4.35rem] font-normal text-[#141414]">
                  {HERO_CONTENT.headlinePrefix}{' '}
                  <span className="text-[#2b2b2b]/75">{HERO_CONTENT.headlineAccent}</span>
                </h1>
              </div>

              {/* Interactive Focus Reveal Specialty Strip */}
              <div
                data-hero-reveal
                className="flex flex-wrap items-center gap-3 py-1"
              >
                <span className="tg-mono text-[11px] uppercase tracking-[0.14em] text-[#767676]">
                  Focus:
                </span>
                <FocusRevealText items={HERO_CONTENT.focusWords} />
              </div>

              <p
                data-hero-reveal
                className="text-base sm:text-lg text-[#4a4a4a] leading-relaxed max-w-xl"
              >
                {HERO_CONTENT.statement}
              </p>

              {/* CTA Buttons: Glow Ring Primary + Studio Pill Secondary */}
              <div data-hero-reveal className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  data-magnetic
                  onClick={() => scrollTo('ed-work')}
                  className="tg-glow-btn"
                >
                  <span className="tg-glow-disc">
                    <i className="tg-glow-ring" />
                    <ArrowRight size={15} className="relative z-10 tg-arrow" />
                  </span>
                  <span>Explore Selected Work</span>
                </button>

                <button
                  type="button"
                  data-magnetic
                  onClick={() => scrollTo('ed-contact')}
                  className="tg-btn-outline"
                >
                  <span>Start a Conversation</span>
                  <ArrowUpRight size={15} className="tg-arrow" />
                </button>
              </div>
            </div>

            {/* Right Interactive 3D Studio Stage Card */}
            <div data-hero-reveal className="lg:col-span-5">
              <div
                data-cursor="Move"
                className="relative rounded-[24px] bg-[#fafafa]/90 backdrop-blur-sm border border-[rgba(43,43,43,0.12)] shadow-[0_24px_60px_rgba(0,0,0,0.06)] overflow-hidden group"
              >
                {/* Top Card Chrome */}
                <div className="px-5 pt-4 flex items-center justify-between text-[10px] tg-mono uppercase tracking-[0.14em] text-[#666666]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#fc4778]" />
                    Interactive 3D Object
                  </span>
                  <span>WebGL · R3F</span>
                </div>

                <HeroSculpture />

                {/* Bottom Caption Pill */}
                <div className="px-5 pb-4 flex items-center justify-between text-[11px] tg-mono text-[#666666]">
                  <span>Bhagwan Gire &mdash; Studio</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#f1f1f1] border border-[rgba(43,43,43,0.1)] text-[#2b2b2b]">
                    Move Cursor
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Metrics Grid */}
          <div
            data-hero-reveal
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8"
          >
            {HERO_CONTENT.metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className="tg-card p-5 sm:p-6 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="tg-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#141414]">
                    {metric.value}
                  </p>
                  <p className="tg-mono text-[11px] uppercase tracking-[0.14em] text-[#666666] mt-1.5">
                    {metric.label}
                  </p>
                </div>
                <span className="tg-mono text-xs text-[#fc4778] font-bold">
                  0{idx + 1}
                </span>
              </div>
            ))}
          </div>

          {/* Trusted Core Stack Marquee */}
          <div
            data-hero-reveal
            className="mt-12 pt-8 border-t border-[rgba(43,43,43,0.1)]"
          >
            <p className="tg-mono text-[11px] uppercase tracking-[0.18em] text-[#767676] text-center mb-5">
              Core Engineering Stack &amp; Tools
            </p>
            <div className="tg-marquee-wrap relative overflow-hidden">
              <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#f1f1f1] to-transparent z-10" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#f1f1f1] to-transparent z-10" />
              <div className="tg-marquee-track items-center gap-3">
                {[...HERO_CONTENT.trustedStack, ...HERO_CONTENT.trustedStack].map(
                  (tech, i) => (
                    <span
                      key={`${tech}-${i}`}
                      className="px-4 py-1.5 rounded-full bg-white/80 border border-[rgba(43,43,43,0.1)] text-xs font-medium text-[#2b2b2b] whitespace-nowrap"
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HeroTheme8;
