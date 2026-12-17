// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

/**
 * Theme-aware global cursor:
 * - Layout8 (Editorial Studio): disabled here (Theme8 renders its own minimal #111111 magnetic ring)
 * - Layout6 (Obsidian Codex): crisp gold hairline diamond + subtle gold dust
 * - Layout7 (Aura Glassmorphism): soft violet & warm amber aura sparks
 * - Layout1 (Atelier 3D): molten vermilion-amber hardware sparks
 */
const ParticleCursor = () => {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const pointer = useRef({ x: -100, y: -100 });
  const { layout } = useSelector((state) => state.auth);
  const effectiveLayout = layout || 'Layout1';

  useEffect(() => {
    // Editorial Studio uses its own minimal magnetic ring cursor
    if (effectiveLayout === 'Layout8') return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: fine)').matches;

    if (prefersReduced || !finePointer) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const getPalette = () => {
      switch (effectiveLayout) {
        case 'Layout6':
          return { hues: [42, 46], size: 2.6, count: 2, shape: 'diamond' };
        case 'Layout7':
          return { hues: [262, 38], size: 4.0, count: 2, shape: 'circle' };
        default:
          return { hues: [14, 34], size: 2.9, count: 2, shape: 'circle' };
      }
    };

    const handleMouseMove = (e) => {
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;

      const cfg = getPalette();
      for (let i = 0; i < cfg.count; i += 1) {
        const hue = cfg.hues[i % cfg.hues.length] + (Math.random() - 0.5) * 10;
        particles.current.push({
          x: e.clientX,
          y: e.clientY,
          size: Math.random() * cfg.size + 1.2,
          speedX: (Math.random() - 0.5) * 1.4,
          speedY: (Math.random() - 0.5) * 1.4,
          alpha: 0.85,
          hue,
          shape: cfg.shape,
        });
      }
      if (particles.current.length > 90) {
        particles.current.splice(0, particles.current.length - 90);
      }
    };

    let rafId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.current.length - 1; i >= 0; i -= 1) {
        const p = particles.current[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.alpha -= 0.025;
        p.size *= 0.975;

        if (p.alpha <= 0.02 || p.size <= 0.3) {
          particles.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.fillStyle = `hsla(${p.hue}, 82%, 64%, ${p.alpha})`;
        if (p.shape === 'diamond') {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.cancelAnimationFrame(rafId);
      particles.current = [];
    };
  }, [effectiveLayout]);

  if (effectiveLayout === 'Layout8') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-[9999]"
    />
  );
};

export default ParticleCursor;
