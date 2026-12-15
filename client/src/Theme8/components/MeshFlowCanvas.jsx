/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Interactive dot-mesh background (inspired by Thinking Gods' Mesh Flow).
 * Renders a subtle dot grid that gently warps toward the pointer in a
 * Gaussian singularity with a coral (#fc4778) highlight radius.
 */
const MeshFlowCanvas = ({
  variant = 'light',
  className = '',
  interactive = true,
  spacing = 26,
}) => {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const parent = canvas.parentElement;
    if (!parent) return undefined;

    const pointer = { x: -9999, y: -9999, active: false };
    const smoothPointer = { x: -9999, y: -9999, strength: 0 };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let points = [];
    let rafId = null;
    let isVisible = true;

    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: fine)').matches;
    const allowMotion = interactive && !reducedMotion && finePointer;

    const buildGrid = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / spacing) + 1;
      rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      points = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const ox = offsetX + c * spacing;
          const oy = offsetY + r * spacing;
          points.push({ ox, oy, x: ox, y: oy });
        }
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const baseColor =
        variant === 'dark' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(43, 43, 43, 0.16)';
      ctx.fillStyle = baseColor;
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        ctx.beginPath();
        ctx.arc(p.ox, p.oy, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderFrame = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const targetStrength = pointer.active ? 1 : 0;
      smoothPointer.strength += (targetStrength - smoothPointer.strength) * 0.08;

      if (pointer.active) {
        if (smoothPointer.x < -1000) {
          smoothPointer.x = pointer.x;
          smoothPointer.y = pointer.y;
        } else {
          smoothPointer.x += (pointer.x - smoothPointer.x) * 0.16;
          smoothPointer.y += (pointer.y - smoothPointer.y) * 0.16;
        }
      }

      const radius = 155;
      const radiusSq = radius * radius;
      const activeStrength = smoothPointer.strength;

      // Update positions using Gaussian pull
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        let tx = p.ox;
        let ty = p.oy;

        if (activeStrength > 0.01) {
          const dx = smoothPointer.x - p.ox;
          const dy = smoothPointer.y - p.oy;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq * 2.2) {
            const falloff = Math.exp(-distSq / (radiusSq * 0.55));
            const pull = falloff * 0.36 * activeStrength;
            tx = p.ox + dx * pull;
            ty = p.oy + dy * pull;
          }
        }

        p.x += (tx - p.x) * 0.22;
        p.y += (ty - p.y) * 0.22;
      }

      // Draw subtle mesh links inside pointer halo
      if (activeStrength > 0.04) {
        ctx.lineWidth = 0.7;
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            const idx = r * cols + c;
            const p = points[idx];
            const dx = smoothPointer.x - p.ox;
            const dy = smoothPointer.y - p.oy;
            const distSq = dx * dx + dy * dy;
            if (distSq > radiusSq * 1.1) continue;

            const alpha = Math.max(0, 1 - Math.sqrt(distSq) / (radius * 1.05)) * 0.28 * activeStrength;
            ctx.strokeStyle = `rgba(252, 71, 120, ${alpha.toFixed(3)})`;

            if (c + 1 < cols) {
              const right = points[idx + 1];
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(right.x, right.y);
              ctx.stroke();
            }
            if (r + 1 < rows) {
              const down = points[idx + cols];
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(down.x, down.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw dots
      const baseRgb = variant === 'dark' ? '255, 255, 255' : '43, 43, 43';
      const baseAlpha = variant === 'dark' ? 0.14 : 0.15;

      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        let dotSize = 1.05;
        let fill = `rgba(${baseRgb}, ${baseAlpha})`;

        if (activeStrength > 0.02) {
          const dx = smoothPointer.x - p.x;
          const dy = smoothPointer.y - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            const t = (1 - Math.sqrt(distSq) / radius) * activeStrength;
            dotSize = 1.05 + t * 1.45;
            const coralAlpha = baseAlpha + t * 0.65;
            fill =
              t > 0.12
                ? `rgba(252, 71, 120, ${Math.min(0.85, coralAlpha).toFixed(3)})`
                : `rgba(${baseRgb}, ${Math.min(0.4, coralAlpha).toFixed(3)})`;
          }
        }

        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const onPointerMove = (e) => {
      const rect = parent.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    buildGrid();

    if (!allowMotion) {
      drawStatic();
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    const resizeObserver = new ResizeObserver(() => {
      buildGrid();
      if (!allowMotion) drawStatic();
    });
    resizeObserver.observe(parent);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && allowMotion && !rafId) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(parent);

    if (allowMotion) {
      window.addEventListener('mousemove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (allowMotion) {
        window.removeEventListener('mousemove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [variant, interactive, spacing, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};

export default MeshFlowCanvas;
