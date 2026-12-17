/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef } from 'react';

/**
 * Interactive Mesh Flow Dot Grid (Thinking Gods "Mesh Flow" reference):
 * Canvas dot matrix gently pulls toward the pointer like a smooth Gaussian lens.
 */
const MeshFlowCanvas = ({ isDark }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const ctx = canvas.getContext('2d');
        if (!ctx) return undefined;

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = null;
        let dots = [];
        const pointer = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, active: false };

        const buildMesh = () => {
            const rect = canvas.getBoundingClientRect();
            width = rect.width || window.innerWidth;
            height = rect.height || window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const spacing = width < 640 ? 40 : 34;
            dots = [];
            for (let x = spacing * 0.5; x < width; x += spacing) {
                for (let y = spacing * 0.5; y < height; y += spacing) {
                    dots.push({ bx: x, by: y });
                }
            }
        };

        const drawFrame = () => {
            ctx.clearRect(0, 0, width, height);
            pointer.x += (pointer.targetX - pointer.x) * 0.14;
            pointer.y += (pointer.targetY - pointer.y) * 0.14;

            const influenceRadius = 175;

            for (let i = 0; i < dots.length; i += 1) {
                const d = dots[i];
                let x = d.bx;
                let y = d.by;
                let factor = 0;

                if (pointer.active && !prefersReduced) {
                    const dx = pointer.x - d.bx;
                    const dy = pointer.y - d.by;
                    const dist = Math.hypot(dx, dy);
                    if (dist < influenceRadius && dist > 0.1) {
                        factor = Math.exp(-(dist * dist) / (2 * 64 * 64));
                        x += dx * factor * 0.28;
                        y += dy * factor * 0.28;
                    }
                }

                const radius = 1.2 + factor * 1.65;
                if (factor > 0.08) {
                    ctx.fillStyle = isDark
                        ? `rgba(255, 77, 0, ${0.28 + factor * 0.65})`
                        : `rgba(230, 68, 0, ${0.22 + factor * 0.58})`;
                } else {
                    ctx.fillStyle = isDark
                        ? 'rgba(255, 255, 255, 0.13)'
                        : 'rgba(23, 24, 28, 0.11)';
                }

                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }

            if (!prefersReduced) {
                rafId = window.requestAnimationFrame(drawFrame);
            }
        };

        const onPointerMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            const inside =
                e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom;
            if (inside) {
                pointer.targetX = e.clientX - rect.left;
                pointer.targetY = e.clientY - rect.top;
                pointer.active = true;
            } else {
                pointer.active = false;
            }
        };

        const onPointerLeave = () => {
            pointer.active = false;
        };

        buildMesh();
        if (prefersReduced) {
            drawFrame();
        } else {
            rafId = window.requestAnimationFrame(drawFrame);
        }

        window.addEventListener('resize', buildMesh);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerleave', onPointerLeave);

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', buildMesh);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerleave', onPointerLeave);
        };
    }, [isDark]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
        />
    );
};

export default MeshFlowCanvas;
