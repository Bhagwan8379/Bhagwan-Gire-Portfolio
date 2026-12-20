// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import { useInk } from './InkContext';
import { InkBottleProp, PenCapProp } from './InkProps';
import { INK_COLORS, drawNibDab, getFirstName, splitHeadlineItalic } from './inkData';

const HeroTheme7 = () => {
  const {
    heroSectionRef,
    heroGreetingRef,
    heroCanvasRef,
    doodleCanvasRef,
    bottleRef,
    heroPointerRef,
    doodleClearRef,
    heroDoodleHasInk,
    setHeroDoodleHasInk,
    clearHeroDoodle,
    currentInk,
    inkHex,
    introInkHex,
    inkIndex,
    triggerBottleDip,
    isDipping,
    introDone,
    reducedMotion,
    portfolioData,
  } = useInk();

  const { profile, features } = portfolioData;
  const firstName = getFirstName(profile.displayName);
  const greetingText = `hi, i'm ${firstName}`;
  const headlineParts = splitHeadlineItalic(profile.tagline);

  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const [revealStep, setRevealStep] = useState(reducedMotion ? 5 : 0);
  const doodleHistoryRef = useRef([]); // normalized strokes preserved across resize
  const activeStrokeRef = useRef(null);
  const lastDrawPtRef = useRef(null);
  const inkHexLiveRef = useRef(inkHex);

  useEffect(() => {
    inkHexLiveRef.current = inkHex;
  }, [inkHex]);

  useEffect(() => {
    const mq = window.matchMedia?.('(pointer: coarse)');
    if (mq) {
      setIsCoarsePointer(mq.matches);
      const onChange = (e) => setIsCoarsePointer(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }
    return undefined;
  }, []);

  // Staggered hero fade-in (140ms apart) once pen finishes writing
  useEffect(() => {
    if (!introDone) return undefined;
    if (reducedMotion) {
      setRevealStep(5);
      return undefined;
    }
    const timers = [1, 2, 3, 4].map((step) =>
      window.setTimeout(() => setRevealStep(step), (step - 1) * 140)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [introDone, reducedMotion]);

  // Repaint preserved doodle strokes after resize
  useEffect(() => {
    const repaint = () => {
      const canvas = doodleCanvasRef.current;
      const section = heroSectionRef.current;
      if (!canvas || !section) return;
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      doodleHistoryRef.current.forEach((stroke) => {
        for (let i = 1; i < stroke.pts.length; i += 1) {
          const a = { x: stroke.pts[i - 1].nx * rect.width, y: stroke.pts[i - 1].ny * rect.height };
          const b = { x: stroke.pts[i].nx * rect.width, y: stroke.pts[i].ny * rect.height };
          drawNibDab(ctx, a, b, stroke.color, 8);
        }
      });
    };

    doodleClearRef.current = () => {
      doodleHistoryRef.current = [];
      activeStrokeRef.current = null;
      lastDrawPtRef.current = null;
      repaint();
    };

    repaint();
    window.addEventListener('resize', repaint, { passive: true });
    return () => window.removeEventListener('resize', repaint);
  }, [doodleCanvasRef, doodleClearRef, heroSectionRef]);

  // Interactive mouse/stylus doodle handlers on hero background
  const isInteractiveTarget = (target) =>
    Boolean(target?.closest?.('a, button, input, textarea, select, [data-no-doodle]'));

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch' || reducedMotion) return;
    heroPointerRef.current.active = true;
    heroPointerRef.current.x = e.clientX;
    heroPointerRef.current.y = e.clientY;
  };

  const handlePointerLeave = () => {
    heroPointerRef.current.active = false;
    heroPointerRef.current.down = false;
    activeStrokeRef.current = null;
    lastDrawPtRef.current = null;
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0 || !introDone || reducedMotion) return;
    if (isInteractiveTarget(e.target)) return;
    const section = heroSectionRef.current;
    const canvas = doodleCanvasRef.current;
    if (!section || !canvas) return;
    const rect = section.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    heroPointerRef.current.active = true;
    heroPointerRef.current.down = true;
    heroPointerRef.current.x = e.clientX;
    heroPointerRef.current.y = e.clientY;

    const stroke = {
      color: inkHexLiveRef.current,
      pts: [{ nx: x / rect.width, ny: y / rect.height }],
    };
    doodleHistoryRef.current.push(stroke);
    activeStrokeRef.current = stroke;
    lastDrawPtRef.current = { x, y };

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawNibDab(ctx, { x, y }, { x: x + 0.6, y: y + 0.6 }, stroke.color, 8);
    }
    setHeroDoodleHasInk(true);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch' || reducedMotion) return;
    heroPointerRef.current.active = !isInteractiveTarget(e.target);
    heroPointerRef.current.x = e.clientX;
    heroPointerRef.current.y = e.clientY;

    if (!heroPointerRef.current.down || !activeStrokeRef.current) return;
    const section = heroSectionRef.current;
    const canvas = doodleCanvasRef.current;
    if (!section || !canvas) return;
    const rect = section.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const prev = lastDrawPtRef.current || { x, y };

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawNibDab(ctx, prev, { x, y }, activeStrokeRef.current.color, 8);
    }
    activeStrokeRef.current.pts.push({ nx: x / rect.width, ny: y / rect.height });
    lastDrawPtRef.current = { x, y };
  };

  const handlePointerUp = () => {
    heroPointerRef.current.down = false;
    activeStrokeRef.current = null;
    lastDrawPtRef.current = null;
  };

  const handleDipClick = () => {
    if (isDipping) return;
    const nextInk = INK_COLORS[(inkIndex + 1) % INK_COLORS.length];
    triggerBottleDip();
    toast.info(`Dipping in ${nextInk.name} ink...`, { duration: 1600 });
  };

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="ink-hero"
      ref={heroSectionRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center px-5 pt-20 pb-12 sm:pb-14 select-none overflow-hidden"
      style={{ cursor: isCoarsePointer ? 'default' : 'crosshair' }}
    >
      {/* Full-bleed doodle canvas behind hero copy */}
      <canvas
        ref={doodleCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
      />

      {/* Matching fountain pen cap resting subtly on top-right corner of the desk paper */}
      <div
        aria-hidden="true"
        className={`hidden lg:block absolute top-24 right-10 xl:right-16 w-10 pointer-events-none z-[3] transition-opacity duration-700 ${
          introDone ? 'opacity-85' : 'opacity-0'
        }`}
        style={{
          transform: 'rotate(28deg)',
          filter: 'drop-shadow(6px 10px 10px rgba(22, 22, 26, 0.16))',
        }}
      >
        <PenCapProp className="w-full h-auto" />
      </div>

      {/* Centered Hero Composition */}
      <div className="relative z-[5] w-full max-w-5xl mx-auto flex flex-col items-center text-center pointer-events-none">
        {/* Handwritten greeting written by the pen during intro */}
        <p
          ref={heroGreetingRef}
          aria-label={greetingText}
          className="ink-hand font-semibold mb-1 sm:mb-2 leading-none"
          style={{
            fontSize: 'clamp(28px, 4.2vw, 38px)',
            color: introInkHex,
            transform: 'rotate(-2deg)',
            minHeight: '1.15em',
          }}
        >
          <span className="ink-char-word" aria-hidden="true">
            {Array.from(greetingText).map((ch, idx) =>
              ch === ' ' ? (
                <span key={`sp-${idx}`} className="ink-char ink-char-space">
                  &nbsp;
                </span>
              ) : (
                <span
                  key={`g-${idx}`}
                  className={`ink-char ${reducedMotion || introDone ? 'is-inked' : ''}`}
                >
                  {ch}
                </span>
              )
            )}
          </span>
        </p>

        {/* Continuous italic-nib "portfolio" handwriting canvas */}
        <div
          className="relative mx-auto flex items-center justify-center my-0.5"
          style={{
            width: 'min(760px, 90vw)',
            aspectRatio: '760 / 300',
          }}
        >
          <canvas
            ref={heroCanvasRef}
            role="img"
            aria-label="portfolio, handwritten"
            className="w-full h-full block"
          />
        </div>

        {/* Hero Headline in Instrument Serif (from Admin Settings tagline) */}
        <h1
          className={`ink-serif text-[#16161a] leading-[1.1] tracking-[-0.015em] max-w-3xl mt-2 sm:mt-3 ink-intro-item ${
            revealStep >= 1 ? 'is-shown' : ''
          }`}
          style={{ fontSize: 'clamp(28px, 4.1vw, 46px)' }}
        >
          {headlineParts.before && `${headlineParts.before} `}
          <em className="italic" style={{ color: inkHex }}>
            {headlineParts.italic}
          </em>
        </h1>

        {/* Short line under headline (from Admin Settings roleTitle + city/availability) */}
        <p
          className={`ink-sans text-[#6c675d] text-[15.5px] sm:text-[17px] leading-relaxed max-w-xl mt-4 ink-intro-item ${
            revealStep >= 2 ? 'is-shown' : ''
          }`}
        >
          {profile.roleTitle}
          {profile.city ? ` · ${profile.city}` : ''}
          {profile.availabilityText ? ` — ${profile.availabilityText}` : ''}
        </p>

        {/* Two CTA pills */}
        <div
          className={`flex flex-wrap items-center justify-center gap-3 mt-5 sm:mt-6 pointer-events-auto ink-intro-item ${
            revealStep >= 3 ? 'is-shown' : ''
          }`}
          data-no-doodle="true"
        >
          {features.showProjects !== false && (
            <button
              type="button"
              onClick={() => scrollTo('ink-work')}
              className="ink-btn-primary"
            >
              See my work
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollTo('ink-contact')}
            className="ink-btn-ghost"
          >
            <span>Let&apos;s talk</span>
            <ArrowUpRight size={15} />
          </button>
        </div>

        {/* Quiet handwritten interaction hint */}
        <p
          className={`ink-hand text-lg sm:text-[21px] text-[#6c675d] mt-6 sm:mt-8 ink-intro-item ${
            revealStep >= 4 ? 'is-shown' : ''
          }`}
        >
          {isCoarsePointer
            ? 'scroll down. the pen keeps writing ✎'
            : 'psst… draw anywhere up here, then scroll. the pen keeps going ✎'}
        </p>
      </div>

      {/* Clear doodle button (only shown after visitor draws; opposite corner from bottle) */}
      {heroDoodleHasInk && !isCoarsePointer && (
        <button
          type="button"
          data-no-doodle="true"
          onClick={clearHeroDoodle}
          className="ink-hand text-lg text-[#6c675d] hover:text-[var(--ink-color)] transition-colors bg-[#fffdf8]/95 px-3.5 py-1.5 rounded-full border border-[#16161a]/18 shadow-sm cursor-pointer absolute bottom-7 left-5 sm:bottom-9 sm:left-9 z-30"
        >
          clear ✕
        </button>
      )}

      {/* Interactive Ink Bottle (dip to cycle ink colour) */}
      <div
        data-no-doodle="true"
        className={`absolute bottom-5 right-4 sm:bottom-8 sm:right-9 z-20 flex items-end gap-2 ink-intro-item ${
          revealStep >= 4 ? 'is-shown' : ''
        }`}
      >
        <div className="hidden sm:flex flex-col items-end mb-6 pointer-events-none">
          <span
            className="ink-hand text-xl leading-none"
            style={{ color: inkHex, transform: 'rotate(-6deg)' }}
          >
            dip me
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6c675d] mt-1">
            {currentInk.name}
          </span>
        </div>

        <button
          type="button"
          ref={bottleRef}
          onClick={handleDipClick}
          aria-label={`Dip pen in ink bottle to change ink colour (current: ${currentInk.name})`}
          title={`Dip pen in bottle (${currentInk.name})`}
          className="ink-bottle-btn w-[76px] sm:w-[94px] focus-visible:ring-2"
        >
          <InkBottleProp inkColor={currentInk} rippling={isDipping} className="w-full h-auto block" />
        </button>
      </div>
    </section>
  );
};

export default HeroTheme7;
