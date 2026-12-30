/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCw, ArrowUpRight, ShieldCheck, Cpu } from 'lucide-react';
import { A3_PROFILE, A3_MAIN_TECH_TAGS } from '../data/portfolioData';
import { useResumeUrl } from '../../utils/useResumeUrl';

/**
 * 3D Interactive Holographic Developer Pass Card.
 * Tracks mouse pointer for 3D tilt + foil sheen and flips 180deg in 3D on click/tap.
 */
const HolographicPassCard = ({ isDark }) => {
    const resumeUrl = useResumeUrl();
    const [flipped, setFlipped] = useState(false);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
    const [imgSrc, setImgSrc] = useState(A3_PROFILE.portraitPrimary);

    const handlePointerMove = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        setTilt({
            rx: (0.5 - py) * 16,
            ry: (px - 0.5) * 18,
            gx: px * 100,
            gy: py * 100,
        });
    };

    const resetTilt = () => {
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
    };

    return (
        <div className="a3-perspective w-full max-w-[365px] mx-auto select-none">
            <motion.div
                onPointerMove={handlePointerMove}
                onPointerLeave={resetTilt}
                onClick={() => setFlipped((prev) => !prev)}
                animate={{
                    rotateX: tilt.rx,
                    rotateY: (flipped ? 180 : 0) + tilt.ry,
                }}
                transition={{ type: 'spring', stiffness: 210, damping: 20 }}
                className="a3-preserve-3d relative w-full h-[500px] sm:h-[515px] cursor-pointer"
            >
                {/* FRONT FACE */}
                <div
                    className="a3-backface-hidden a3-chassis absolute inset-0 rounded-[28px] p-5 flex flex-col justify-between overflow-hidden"
                    style={{
                        borderColor: isDark
                            ? 'rgba(255, 255, 255, 0.16)'
                            : 'rgba(20, 20, 22, 0.16)',
                    }}
                >
                    {/* Dynamic Pointer Foil Overlay */}
                    <div
                        aria-hidden="true"
                        className="a3-holo-foil absolute inset-0 transition-opacity duration-300"
                        style={{
                            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 77, 0, 0.25), rgba(255, 255, 255, 0.16) 28%, transparent 65%)`,
                        }}
                    />

                    {/* Card Top Serial */}
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span
                                className="w-2.5 h-2.5 rounded-full animate-pulse"
                                style={{ background: 'var(--a3-accent)' }}
                            />
                            <span className="a3-mono text-[10px] font-bold tracking-[0.2em] opacity-80">
                                {A3_PROFILE.serial}
                            </span>
                        </div>
                        <span
                            className="a3-mono text-[10px] px-2.5 py-1 rounded-full border flex items-center gap-1"
                            style={{
                                borderColor: 'var(--a3-hair-hot)',
                                color: 'var(--a3-accent)',
                            }}
                        >
                            <RotateCw size={10} />
                            Flip Card
                        </span>
                    </div>

                    {/* Portrait Viewport */}
                    <div className="relative z-10 my-2.5 rounded-2xl overflow-hidden border h-60" style={{ borderColor: 'var(--a3-hair)' }}>
                        <img
                            src={imgSrc}
                            onError={() => setImgSrc(A3_PROFILE.portraitFallback)}
                            alt={A3_PROFILE.name}
                            className="w-full h-full object-cover"
                        />
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(180deg, transparent 45%, rgba(9, 9, 11, 0.86) 100%)',
                            }}
                        />
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between text-white">
                            <div>
                                <div className="a3-mono text-[10px] uppercase tracking-[0.18em] text-orange-400">
                                    Full-Stack Developer
                                </div>
                                <div className="a3-display text-xl font-bold leading-tight">
                                    {A3_PROFILE.name}
                                </div>
                            </div>
                            <ShieldCheck size={18} className="text-orange-400 shrink-0" />
                        </div>
                    </div>

                    {/* Verified Metrics Readout */}
                    <div
                        className="relative z-10 grid grid-cols-2 gap-2.5 pt-2 border-t"
                        style={{ borderColor: 'var(--a3-hair)' }}
                    >
                        <div
                            className="rounded-xl p-2.5 border"
                            style={{
                                borderColor: 'var(--a3-hair)',
                                background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(20,20,22,0.03)',
                            }}
                        >
                            <div className="a3-display text-lg font-extrabold" style={{ color: 'var(--a3-accent)' }}>
                                {A3_PROFILE.experience}
                            </div>
                            <div className="a3-mono text-[10px] uppercase tracking-wider opacity-65">
                                Experience
                            </div>
                        </div>

                        <div
                            className="rounded-xl p-2.5 border"
                            style={{
                                borderColor: 'var(--a3-hair)',
                                background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(20,20,22,0.03)',
                            }}
                        >
                            <div className="a3-display text-lg font-extrabold">
                                {A3_PROFILE.builds}
                            </div>
                            <div className="a3-mono text-[10px] uppercase tracking-wider opacity-65">
                                Freelance Builds
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 pt-2 flex items-center justify-between gap-2 a3-mono text-[10px] opacity-65">
                        <span className="truncate">{A3_PROFILE.city}</span>
                        <span className="shrink-0">Click to flip →</span>
                    </div>
                </div>

                {/* BACK FACE (Rotated 180 deg) */}
                <div
                    className="a3-backface-hidden a3-chassis absolute inset-0 rounded-[28px] p-5 flex flex-col justify-between overflow-hidden"
                    style={{
                        transform: 'rotateY(180deg)',
                        borderColor: 'var(--a3-hair-hot)',
                    }}
                >
                    <div>
                        <div className="flex items-center justify-between mb-2.5">
                            <span className="a3-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--a3-accent)' }}>
                                Skills &amp; Info
                            </span>
                            <span className="a3-mono text-[10px] opacity-65 flex items-center gap-1">
                                <RotateCw size={10} />
                                Flip Back
                            </span>
                        </div>

                        <div
                            className="h-8 -mx-5 mb-3.5 flex items-center px-5 justify-between text-white a3-mono text-[10px] tracking-[0.18em]"
                            style={{
                                background: 'linear-gradient(90deg, #18181b, #ff4d00, #18181b)',
                            }}
                        >
                            <span>OPEN TO WORK</span>
                            <span>VERIFIED</span>
                        </div>

                        <div className="space-y-2.5">
                            <div className="flex items-center gap-2 a3-mono text-xs font-bold">
                                <Cpu size={14} style={{ color: 'var(--a3-accent)' }} />
                                <span>Main Technologies</span>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {A3_MAIN_TECH_TAGS.map((tech) => (
                                    <span
                                        key={tech}
                                        className="a3-mono text-[10px] px-2 py-0.5 rounded-md border"
                                        style={{
                                            borderColor: 'var(--a3-hair)',
                                            color: 'var(--a3-ink-soft)',
                                        }}
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>

                            <p className="text-[11px] leading-relaxed pt-1" style={{ color: 'var(--a3-ink-soft)' }}>
                                B.Sc. Computer Science (BAMU) · Former Full-Stack Intern at{' '}
                                <strong style={{ color: 'var(--a3-ink)' }}>Devata Tech Pvt. Ltd., Aurangabad</strong>{' '}
                                · Built 5 independent freelance websites, mobile apps, and REST APIs.
                            </p>
                        </div>
                    </div>

                    {/* Bottom Resume CTA */}
                    <div className="space-y-2.5 pt-3 border-t" style={{ borderColor: 'var(--a3-hair)' }}>
                        <a
                            href={resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="a3-hardware-btn w-full justify-center"
                        >
                            <span>Download Resume PDF</span>
                            <ArrowUpRight size={14} />
                        </a>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default HolographicPassCard;
