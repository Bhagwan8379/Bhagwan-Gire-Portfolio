// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Studio Cursor (inspired by Thinking Gods):
 * - Crisp #fc4778 coral dot that follows the pointer smoothly
 * - Expands into a subtle halo ring on `[data-magnetic]` buttons
 * - Morphs into a crisp studio label pill (e.g. "Explore") on `[data-cursor]` cards
 * Disabled on touch devices and when `prefers-reduced-motion` is enabled.
 */
const MagneticCursor = () => {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [isMagnetic, setIsMagnetic] = useState(false);
  const dotRef = useRef(null);
  const pillRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) {
      setEnabled(false);
      return undefined;
    }

    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!finePointer) {
      setEnabled(false);
      return undefined;
    }

    setEnabled(true);

    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let activeTarget = null;
    let currentLabel = '';
    let currentMag = false;
    let rafId = null;

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      const labelHost = e.target?.closest?.('[data-cursor]');
      const nextLabel = labelHost ? labelHost.getAttribute('data-cursor') || '' : '';
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        setCursorLabel(nextLabel);
      }

      const magHost = e.target?.closest?.('[data-magnetic]') || null;
      activeTarget = magHost;
      const nextMag = Boolean(magHost && !nextLabel);
      if (nextMag !== currentMag) {
        currentMag = nextMag;
        setIsMagnetic(nextMag);
      }
    };

    const onLeave = () => {
      mouse.x = -100;
      mouse.y = -100;
      activeTarget = null;
      currentLabel = '';
      currentMag = false;
      setCursorLabel('');
      setIsMagnetic(false);
    };

    const tick = () => {
      let tx = mouse.x;
      let ty = mouse.y;

      if (activeTarget && !currentLabel) {
        const rect = activeTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        tx = mouse.x + (cx - mouse.x) * 0.22;
        ty = mouse.y + (cy - mouse.y) * 0.22;
      }

      pos.x += (tx - pos.x) * 0.22;
      pos.y += (ty - pos.y) * 0.22;

      const visible = mouse.x >= 0;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
        dotRef.current.style.opacity = visible && !currentLabel ? '1' : '0';
      }

      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${currentLabel ? 1 : 0.75})`;
        pillRef.current.style.opacity = visible && currentLabel ? '1' : '0';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[95] pointer-events-none transition-[width,height,background-color,border-color,opacity] duration-200"
        style={{
          willChange: 'transform',
          width: isMagnetic ? '28px' : '9px',
          height: isMagnetic ? '28px' : '9px',
          borderRadius: '999px',
          backgroundColor: isMagnetic ? 'rgba(252, 71, 120, 0.14)' : '#fc4778',
          border: isMagnetic ? '1.5px solid #fc4778' : '0px solid transparent',
          boxShadow: isMagnetic ? 'none' : '0 0 12px rgba(252, 71, 120, 0.45)',
        }}
      />

      <div
        ref={pillRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[96] pointer-events-none px-3.5 py-1.5 rounded-full bg-[#141518] text-white text-[11px] font-medium uppercase tracking-[0.14em] shadow-[0_10px_28px_rgba(0,0,0,0.22)] border border-white/15 flex items-center gap-1.5 transition-opacity duration-200"
        style={{
          fontFamily: 'var(--tg-font-mono)',
          willChange: 'transform',
          opacity: 0,
        }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#fc4778]" />
        <span>{cursorLabel}</span>
      </div>
    </>
  );
};

export default MagneticCursor;
