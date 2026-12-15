/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Focus Reveal Strip (inspired by Thinking Gods' Focus Reveal component):
 * Inactive items sit gently blurred until the animated #fc4778 focus frame
 * glides and stretches cleanly to enclose the active word.
 */
const FocusRevealText = ({ items = [] }) => {
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef(null);
  const itemRefs = useRef([]);
  const [frameBox, setFrameBox] = useState({ x: 0, y: 0, width: 0, height: 0, ready: false });

  useEffect(() => {
    if (reducedMotion || isPaused || items.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [items.length, isPaused, reducedMotion]);

  const measureFrame = useCallback(() => {
    const container = containerRef.current;
    const activeEl = itemRefs.current[activeIndex];
    if (!container || !activeEl) return;

    const cRect = container.getBoundingClientRect();
    const eRect = activeEl.getBoundingClientRect();
    setFrameBox({
      x: eRect.left - cRect.left,
      y: eRect.top - cRect.top,
      width: eRect.width,
      height: eRect.height,
      ready: true,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measureFrame();
    const container = containerRef.current;
    let ro;
    if (container && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measureFrame);
      ro.observe(container);
    }
    window.addEventListener('resize', measureFrame);
    document.fonts?.ready?.then(measureFrame);
    return () => {
      window.removeEventListener('resize', measureFrame);
      ro?.disconnect();
    };
  }, [measureFrame, items]);

  if (!items.length) return null;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative inline-flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 py-2 max-w-full"
    >
      {/* Traveling coral focus corner frame */}
      {frameBox.ready && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `translate3d(${frameBox.x - 8}px, ${frameBox.y - 4}px, 0)`,
            width: `${frameBox.width + 16}px`,
            height: `${frameBox.height + 8}px`,
          }}
        >
          <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-[#fc4778] rounded-tl-[3px]" />
          <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-[#fc4778] rounded-tr-[3px]" />
          <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-[#fc4778] rounded-bl-[3px]" />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-[#fc4778] rounded-br-[3px]" />
        </span>
      )}

      {items.map((word, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={word}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            onMouseEnter={() => setActiveIndex(idx)}
            onClick={() => setActiveIndex(idx)}
            className="relative px-1.5 py-0.5 text-sm sm:text-base font-medium transition-all duration-500 cursor-pointer"
            style={{
              fontFamily: 'var(--tg-font-display)',
              color: isActive ? '#141414' : 'rgba(43, 43, 43, 0.52)',
              filter: isActive || reducedMotion ? 'blur(0px)' : 'blur(2.4px)',
              transform: isActive ? 'scale(1.02)' : 'scale(0.98)',
            }}
          >
            {word}
          </button>
        );
      })}
    </div>
  );
};

export default FocusRevealText;
