/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    ArrowUpRight,
    Monitor,
    Maximize2,
    X,
} from 'lucide-react';

/**
 * 3D Coverflow Project Showcase with reliable responsive spacing,
 * desktop side paddles, centered mobile/desktop Prev/Next control bar,
 * touch swipe navigation, filmstrip thumbnails, and fullscreen preview.
 */
const CoverflowStage = ({ projects = [], isDark }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [viewportW, setViewportW] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth : 1024
    );
    const touchStartX = useRef(null);

    useEffect(() => {
        const onResize = () => setViewportW(window.innerWidth);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    if (!projects.length) return null;

    const safeIdx = Math.min(activeIndex, projects.length - 1);
    const activeProject = projects[safeIdx];

    const step = (dir) => {
        setActiveIndex((prev) => (prev + dir + projects.length) % projects.length);
    };

    const getOffset = (index) => {
        let diff = index - safeIdx;
        if (diff > projects.length / 2) diff -= projects.length;
        if (diff < -projects.length / 2) diff += projects.length;
        return diff;
    };

    const isMobile = viewportW < 640;
    const isTablet = viewportW >= 640 && viewportW < 1024;
    const xStep = isMobile ? 120 : isTablet ? 190 : 250;

    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (delta > 45) step(-1);
        else if (delta < -45) step(1);
        touchStartX.current = null;
    };

    return (
        <div className="space-y-8">
            {/* 3D Revolving Carousel Stage */}
            <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative h-[285px] sm:h-[340px] md:h-[370px] a3-perspective flex items-center justify-center overflow-hidden select-none"
            >
                {projects.map((item, idx) => {
                    const offset = getOffset(idx);
                    const absOffset = Math.abs(offset);
                    if (absOffset > 2) return null;

                    const translateX = offset * xStep;
                    const scale = offset === 0 ? 1 : absOffset === 1 ? 0.78 : 0.6;
                    const rotateY = offset === 0 ? 0 : offset > 0 ? -24 : 24;
                    const zIndex = 30 - absOffset * 10;
                    const opacity = offset === 0 ? 1 : absOffset === 1 ? 0.62 : 0.22;

                    return (
                        <motion.div
                            key={item._id || `${item.name}-${idx}`}
                            onClick={() => setActiveIndex(idx)}
                            animate={{
                                x: translateX,
                                scale,
                                rotateY,
                                opacity,
                                zIndex,
                            }}
                            transition={{
                                type: 'spring',
                                stiffness: 220,
                                damping: 24,
                            }}
                            className="absolute w-[235px] sm:w-[330px] md:w-[420px] h-[230px] sm:h-[275px] md:h-[310px] rounded-[24px] overflow-hidden border cursor-pointer"
                            style={{
                                borderColor: offset === 0 ? 'var(--a3-accent)' : 'var(--a3-hair)',
                                boxShadow:
                                    offset === 0
                                        ? '0 26px 60px rgba(0,0,0,0.42)'
                                        : '0 12px 28px rgba(0,0,0,0.2)',
                            }}
                        >
                            <img
                                src={item.hero}
                                alt={item.name}
                                className="w-full h-full object-cover"
                            />
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        'linear-gradient(180deg, rgba(9,9,11,0.08) 0%, rgba(9,9,11,0.88) 100%)',
                                }}
                            />
                            <div className="absolute bottom-3.5 left-4 right-4 text-white flex items-end justify-between gap-2">
                                <div className="min-w-0">
                                    <span className="a3-mono text-[10px] uppercase tracking-[0.18em] text-orange-400 block">
                                        {String(idx + 1).padStart(2, '0')} · {item.category || 'Project'}
                                    </span>
                                    <h3 className="a3-display text-sm sm:text-lg md:text-xl font-bold leading-tight mt-0.5 truncate">
                                        {item.name}
                                    </h3>
                                </div>
                                {offset === 0 && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setLightboxOpen(true);
                                        }}
                                        aria-label="View larger preview"
                                        className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25 hover:bg-orange-600 transition-colors shrink-0"
                                    >
                                        <Maximize2 size={13} />
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    );
                })}

                {/* Side Navigation Arrows (Always anchored cleanly inside stage on md+) */}
                <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous project"
                    className="hidden md:flex a3-mech-key absolute left-3 lg:left-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full items-center justify-center"
                >
                    <ChevronLeft size={20} />
                </button>
                <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next project"
                    className="hidden md:flex a3-mech-key absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full items-center justify-center"
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            {/* Clean Centered Previous / Dots / Next Controls Bar (Works smoothly on Mobile & Desktop) */}
            <div className="flex items-center justify-center gap-3 sm:gap-5">
                <button
                    type="button"
                    onClick={() => step(-1)}
                    className="a3-chrome-btn !py-2 !px-4 !text-xs flex items-center gap-1.5"
                >
                    <ChevronLeft size={15} />
                    <span>Previous</span>
                </button>

                <div className="flex items-center gap-1.5">
                    {projects.map((p, idx) => (
                        <button
                            key={p._id || idx}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`Select project ${idx + 1}`}
                            className="h-2 rounded-full transition-all cursor-pointer"
                            style={{
                                width: idx === safeIdx ? '24px' : '8px',
                                background: idx === safeIdx ? 'var(--a3-accent)' : 'var(--a3-hair)',
                            }}
                        />
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => step(1)}
                    className="a3-chrome-btn !py-2 !px-4 !text-xs flex items-center gap-1.5"
                >
                    <span>Next</span>
                    <ChevronRight size={15} />
                </button>
            </div>

            {/* Active Project Details Panel & Thumbnail Switcher */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeProject._id || activeProject.name}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="a3-chassis rounded-[28px] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                    <div className="lg:col-span-7 space-y-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span
                                className="a3-mono text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border"
                                style={{
                                    borderColor: 'var(--a3-hair-hot)',
                                    color: 'var(--a3-accent)',
                                }}
                            >
                                Project {String(safeIdx + 1).padStart(2, '0')} of {String(projects.length).padStart(2, '0')}
                            </span>
                            <span className="a3-mono text-[11px] opacity-65 flex items-center gap-1">
                                <Monitor size={12} />
                                {activeProject.category || 'Project'}
                            </span>
                        </div>

                        <h3 className="a3-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                            {activeProject.name}
                        </h3>

                        <p
                            className="text-sm sm:text-base leading-relaxed"
                            style={{ color: 'var(--a3-ink-soft)' }}
                        >
                            {activeProject.desc}
                        </p>

                        {Array.isArray(activeProject.technology) && activeProject.technology.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {activeProject.technology.map((tech, tIdx) => (
                                    <span
                                        key={`${tech}-${tIdx}`}
                                        className="a3-mono text-[11px] px-3 py-1 rounded-full border"
                                        style={{
                                            borderColor: 'var(--a3-hair)',
                                            background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(20,20,22,0.04)',
                                        }}
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-between gap-5">
                        {/* Quick Thumbnail Switcher */}
                        <div className="flex flex-wrap gap-2">
                            {projects.map((p, idx) => (
                                <button
                                    key={p._id || idx}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    className="w-12 h-10 rounded-lg overflow-hidden border transition-all cursor-pointer"
                                    style={{
                                        borderColor:
                                            idx === safeIdx ? 'var(--a3-accent)' : 'var(--a3-hair)',
                                        opacity: idx === safeIdx ? 1 : 0.45,
                                        transform: idx === safeIdx ? 'scale(1.06)' : 'scale(1)',
                                    }}
                                    title={p.name}
                                >
                                    <img
                                        src={p.hero}
                                        alt={p.name}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={() => setLightboxOpen(true)}
                                className="a3-chrome-btn flex-1 sm:flex-initial justify-center"
                            >
                                <Maximize2 size={13} />
                                <span>View Larger</span>
                            </button>

                            {activeProject.onlineLink && (
                                <a
                                    href={activeProject.onlineLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="a3-hardware-btn flex-1 sm:flex-initial justify-center"
                                >
                                    <span>Visit Project</span>
                                    <ArrowUpRight size={14} />
                                </a>
                            )}
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Fullscreen Preview Lightbox */}
            <AnimatePresence>
                {lightboxOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightboxOpen(false)}
                        className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
                    >
                        <motion.div
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="a3-chassis max-w-4xl w-full rounded-3xl overflow-hidden relative"
                        >
                            <button
                                type="button"
                                onClick={() => setLightboxOpen(false)}
                                aria-label="Close preview"
                                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 text-white border border-white/20 flex items-center justify-center hover:bg-orange-600 transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                            <img
                                src={activeProject.hero}
                                alt={activeProject.name}
                                className="w-full max-h-[76vh] object-contain bg-black"
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CoverflowStage;
