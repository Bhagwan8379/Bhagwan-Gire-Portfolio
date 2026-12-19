/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ACCENT_MAP = {
    Layout1: {
        primary: '#ff4d00',
        secondary: '#ff8a3d',
        glow: 'rgba(255, 77, 0, 0.24)',
        seam: 'rgba(255, 77, 0, 0.55)',
    },
    Layout6: {
        primary: '#c9a84c',
        secondary: '#f3dfa2',
        glow: 'rgba(201, 168, 76, 0.24)',
        seam: 'rgba(201, 168, 76, 0.55)',
    },
    Layout7: {
        primary: '#a855f7',
        secondary: '#f59e0b',
        glow: 'rgba(168, 85, 247, 0.25)',
        seam: 'rgba(168, 85, 247, 0.55)',
    },
    Layout8: {
        primary: '#fc4778',
        secondary: '#ff85a7',
        glow: 'rgba(252, 71, 120, 0.22)',
        seam: 'rgba(252, 71, 120, 0.52)',
    },
};

const HEX_RADIUS = 46;
const HEX_CIRCUMFERENCE = 2 * Math.PI * HEX_RADIUS;
const TOTAL_MS = 2550;
const HOLD_MS = 180;
const EXIT_MS = 740;

const EASE_SHARP = [0.16, 1, 0.3, 1];
const EASE_DOOR = [0.78, 0, 0.2, 1];

const STATUS_STAGES = [
    { key: 's1', label: 'ENCRYPTED HANDSHAKE', code: 'SEC · 01', color: '#94a3b8' },
    { key: 's2', label: 'IDENTITY VERIFIED', code: 'BIO · OK', color: '#38bdf8' },
    { key: 's3', label: 'ACCESS GRANTED', code: 'LVL · 05', color: '#10b981' },
];

const createVaultNoiseBuffer = (ctx, seconds = 0.85) => {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
        const data = buffer.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < length; i += 1) {
            last = (last + 0.045 * (Math.random() * 2 - 1)) / 1.045;
            data[i] = last * 2.2;
        }
    }
    return buffer;
};

// Sci-fi executive vault unlock audio cue (distinct from public portfolio score)
const createVaultUnlockAudio = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const now = ctx.currentTime + 0.02;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, now);
    compressor.ratio.setValueAtTime(4, now);
    compressor.attack.setValueAtTime(0.012, now);
    compressor.release.setValueAtTime(0.24, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.32, now + 0.08);
    masterGain.gain.setValueAtTime(0.32, now + 2.45);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.45);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // 1. Subtle biometric handshake ticks
    const tickTimes = [0.06, 0.22, 0.38, 0.56];
    tickTimes.forEach((dt, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(680 + i * 150, now + dt);
        g.gain.setValueAtTime(0.0001, now + dt);
        g.gain.exponentialRampToValueAtTime(0.05, now + dt + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.055);
        osc.connect(g);
        g.connect(compressor);
        osc.start(now + dt);
        osc.stop(now + dt + 0.065);
    });

    // 2. Crisp pneumatic lock-release confirmation chime (~0.92s)
    const confirmNotes = [
        { freq: 523.25, delay: 0.9, amp: 0.09, dur: 0.5 },   // C5
        { freq: 783.99, delay: 1.0, amp: 0.095, dur: 0.65 }, // G5
        { freq: 1046.5, delay: 1.12, amp: 0.075, dur: 0.9 }, // C6
    ];
    confirmNotes.forEach((n) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.delay);
        g.gain.setValueAtTime(0.0001, now + n.delay);
        g.gain.exponentialRampToValueAtTime(n.amp, now + n.delay + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
        osc.connect(g);
        g.connect(compressor);
        osc.start(now + n.delay);
        osc.stop(now + n.delay + n.dur + 0.05);
    });

    // 3. Deep command-center bass power-up & heroic C-major add9 synth swell
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(32.7, now + 0.72); // C1
    subOsc.frequency.exponentialRampToValueAtTime(65.41, now + 1.25); // C2
    subOsc.frequency.setValueAtTime(65.41, now + 2.45);
    subOsc.frequency.exponentialRampToValueAtTime(36.71, now + 3.3);
    subGain.gain.setValueAtTime(0.0001, now + 0.7);
    subGain.gain.exponentialRampToValueAtTime(0.38, now + 1.0);
    subGain.gain.exponentialRampToValueAtTime(0.14, now + 2.5);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.35);
    subOsc.connect(subGain);
    subGain.connect(compressor);
    subOsc.start(now + 0.7);
    subOsc.stop(now + 3.4);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(320, now + 0.85);
    padFilter.frequency.exponentialRampToValueAtTime(1900, now + 1.55);
    padFilter.frequency.exponentialRampToValueAtTime(480, now + 3.25);
    padFilter.connect(compressor);

    [130.81, 196.0, 293.66, 329.63].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + 0.85);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, now + 0.85);
        g.gain.setValueAtTime(0.0001, now + 0.85);
        g.gain.exponentialRampToValueAtTime(0.068, now + 1.3);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.25);
        osc.connect(g);
        g.connect(padFilter);
        osc.start(now + 0.85);
        osc.stop(now + 3.32);
    });

    // 4. Pneumatic blast-door horizontal slide whoosh (~2.52s)
    const doorSrc = ctx.createBufferSource();
    doorSrc.buffer = createVaultNoiseBuffer(ctx, 0.9);
    const doorFilter = ctx.createBiquadFilter();
    doorFilter.type = 'bandpass';
    doorFilter.Q.setValueAtTime(1.5, now + 2.5);
    doorFilter.frequency.setValueAtTime(880, now + 2.5);
    doorFilter.frequency.exponentialRampToValueAtTime(220, now + 3.25);
    const doorGain = ctx.createGain();
    doorGain.gain.setValueAtTime(0.0001, now + 2.5);
    doorGain.gain.exponentialRampToValueAtTime(0.22, now + 2.62);
    doorGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.32);
    doorSrc.connect(doorFilter);
    doorFilter.connect(doorGain);
    doorGain.connect(compressor);
    doorSrc.start(now + 2.5);
    doorSrc.stop(now + 3.36);

    let stopped = false;
    const stop = (immediate = true) => {
        if (stopped) return;
        stopped = true;
        try {
            const t = ctx.currentTime;
            const fadeSec = immediate ? 0.14 : 0.72;
            masterGain.gain.cancelScheduledValues(t);
            masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), t);
            masterGain.gain.exponentialRampToValueAtTime(0.0001, t + fadeSec);
            window.setTimeout(() => {
                ctx.close().catch(() => {});
            }, Math.round(fadeSec * 1000) + 80);
        } catch {
            // ignore teardown errors
        }
    };

    const resume = () => ctx.resume().then(() => ctx.state === 'running').catch(() => false);

    return { ctx, stop, resume };
};

const AdminWelcomeIntro = ({ adminName = 'Bhagwan Gire', layout = 'Layout1', onComplete }) => {
    const accent = ACCENT_MAP[layout] || ACCENT_MAP.Layout1;
    const [stageIdx, setStageIdx] = useState(0);
    const [phase, setPhase] = useState('running'); // running | exit | done
    const [autoplayBlocked, setAutoplayBlocked] = useState(false);

    const finishedRef = useRef(false);
    const onCompleteRef = useRef(onComplete);
    const exitTimerRef = useRef(null);
    const doneTimerRef = useRef(null);
    const audioRef = useRef(null);

    // Direct DOM refs updated inside rAF (0 React re-renders per frame)
    const arcRef = useRef(null);
    const railRef = useRef(null);
    const hashRef = useRef(null);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    const prefersReduced = useMemo(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }, []);

    const displayName = useMemo(() => {
        const clean = String(adminName || '').trim();
        return clean ? clean.toUpperCase() : 'BHAGWAN GIRE';
    }, [adminName]);

    const stopAudio = useCallback((immediate = true) => {
        if (audioRef.current) {
            audioRef.current.stop(immediate);
            audioRef.current = null;
        }
        setAutoplayBlocked(false);
    }, []);

    const unlockAudio = useCallback(() => {
        const cue = audioRef.current;
        if (!cue || finishedRef.current) return;
        cue.resume().then((ok) => {
            if (ok) setAutoplayBlocked(false);
        });
    }, []);

    useEffect(() => {
        if (phase !== 'running' || audioRef.current) return undefined;

        let active = true;
        let cue = null;
        try {
            cue = createVaultUnlockAudio();
            audioRef.current = cue;
        } catch {
            return undefined;
        }
        if (!cue) return undefined;

        const detach = () => {
            window.removeEventListener('pointerdown', onGesture);
            window.removeEventListener('touchstart', onGesture);
            window.removeEventListener('keydown', onGesture);
        };

        const onGesture = (e) => {
            if (!active || finishedRef.current) {
                detach();
                return;
            }
            if (e?.target?.closest?.('[data-skip-admin-intro]')) return;
            if (e?.type === 'keydown' && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) return;
            cue.resume().then((ok) => {
                if (!active) return;
                if (ok) {
                    setAutoplayBlocked(false);
                    detach();
                }
            });
        };

        cue.resume().then((ok) => {
            if (!active || finishedRef.current) return;
            if (!ok) {
                setAutoplayBlocked(true);
                window.addEventListener('pointerdown', onGesture, { passive: true });
                window.addEventListener('touchstart', onGesture, { passive: true });
                window.addEventListener('keydown', onGesture);
            }
        });

        return () => {
            active = false;
            detach();
        };
    }, [phase]);

    useEffect(() => () => stopAudio(true), [stopAudio]);

    const applyProgress = useCallback((ratio) => {
        const c = Math.max(0, Math.min(1, ratio));
        if (arcRef.current) {
            arcRef.current.style.strokeDashoffset = String(HEX_CIRCUMFERENCE * (1 - c));
        }
        if (railRef.current) {
            railRef.current.style.transform = `scaleX(${c})`;
        }
        if (hashRef.current) {
            if (c < 0.99) {
                const hex = Math.floor(c * 0xffffff).toString(16).toUpperCase().padStart(6, '0');
                hashRef.current.textContent = `AUTH · 0x${hex}`;
            } else {
                hashRef.current.textContent = 'AUTH · VERIFIED';
            }
        }
    }, []);

    const triggerExit = useCallback((natural = false) => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        stopAudio(!natural);
        applyProgress(1);
        setStageIdx(2);
        setPhase('exit');
        document.body.style.overflow = '';
        doneTimerRef.current = window.setTimeout(() => {
            setPhase('done');
            onCompleteRef.current?.();
        }, prefersReduced ? 180 : EXIT_MS);
    }, [applyProgress, prefersReduced, stopAudio]);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        if (prefersReduced) {
            applyProgress(1);
            setStageIdx(2);
            const t = window.setTimeout(() => triggerExit(false), 320);
            return () => {
                window.clearTimeout(t);
                document.body.style.overflow = prevOverflow;
            };
        }

        const start = performance.now();
        let rafId = 0;
        let lastStage = 0;

        const tick = (now) => {
            if (finishedRef.current) return;
            const elapsed = now - start;
            const t = Math.min(1, elapsed / TOTAL_MS);
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            applyProgress(eased);

            if (elapsed > 1050 && lastStage < 2) {
                lastStage = 2;
                setStageIdx(2);
            } else if (elapsed > 520 && lastStage < 1) {
                lastStage = 1;
                setStageIdx(1);
            }

            if (t < 1) {
                rafId = window.requestAnimationFrame(tick);
            } else {
                applyProgress(1);
                exitTimerRef.current = window.setTimeout(() => triggerExit(true), HOLD_MS);
            }
        };

        rafId = window.requestAnimationFrame(tick);

        const onKey = (e) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
                triggerExit(false);
            }
        };
        window.addEventListener('keydown', onKey);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.clearTimeout(exitTimerRef.current);
            window.clearTimeout(doneTimerRef.current);
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [applyProgress, prefersReduced, triggerExit]);

    if (phase === 'done') return null;

    const currentStage = STATUS_STAGES[stageIdx];
    const isGranted = stageIdx === 2;

    return (
        <>
            <style>{`
                @keyframes adm-intro-scan {
                    0% { transform: translate3d(0, -42vh, 0); opacity: 0; }
                    18% { opacity: 0.92; }
                    82% { opacity: 0.88; }
                    100% { transform: translate3d(0, 42vh, 0); opacity: 0; }
                }
                @keyframes adm-intro-reticle-cw {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes adm-intro-reticle-ccw {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(-360deg); }
                }
                @keyframes adm-intro-sheen {
                    0% { transform: translate3d(-130%, 0, 0) skewX(-18deg); opacity: 0; }
                    22% { opacity: 1; }
                    78% { opacity: 1; }
                    100% { transform: translate3d(250%, 0, 0) skewX(-18deg); opacity: 0; }
                }
                .adm-scanline { animation: adm-intro-scan 1.35s cubic-bezier(0.22, 1, 0.36, 1) 0.1s 1 both; }
                .adm-spin-cw { animation: adm-intro-reticle-cw 14s linear infinite; }
                .adm-spin-ccw { animation: adm-intro-reticle-ccw 8s linear infinite; }
                .adm-boss-sheen { animation: adm-intro-sheen 1.15s cubic-bezier(0.22, 1, 0.36, 1) 1.12s 1 both; }
                @media (prefers-reduced-motion: reduce) {
                    .adm-scanline, .adm-spin-cw, .adm-spin-ccw, .adm-boss-sheen { animation: none !important; }
                }
            `}</style>

            <div
                role="presentation"
                aria-label="Admin Welcome Introduction"
                className="fixed inset-0 z-[9999] overflow-hidden select-none text-white"
                style={{ pointerEvents: phase === 'exit' ? 'none' : 'auto' }}
            >
                {/* Horizontal Left & Right Armored Blast Doors */}
                <motion.div
                    initial={{ x: '0%' }}
                    animate={{ x: phase === 'exit' ? '-100%' : '0%' }}
                    transition={{ duration: prefersReduced ? 0.18 : 0.72, ease: EASE_DOOR }}
                    className="absolute inset-y-0 left-0 w-1/2 will-change-transform"
                    style={{
                        backgroundColor: '#05070c',
                        backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)',
                        backgroundSize: '44px 44px',
                        borderRight: phase === 'exit' ? `2px solid ${accent.primary}` : '1px solid rgba(255,255,255,0.05)',
                        boxShadow: phase === 'exit' ? `12px 0 42px ${accent.seam}` : 'none',
                    }}
                />
                <motion.div
                    initial={{ x: '0%' }}
                    animate={{ x: phase === 'exit' ? '100%' : '0%' }}
                    transition={{ duration: prefersReduced ? 0.18 : 0.72, ease: EASE_DOOR }}
                    className="absolute inset-y-0 right-0 w-1/2 will-change-transform"
                    style={{
                        backgroundColor: '#05070c',
                        backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)',
                        backgroundSize: '44px 44px',
                        borderLeft: phase === 'exit' ? `2px solid ${accent.primary}` : '1px solid rgba(255,255,255,0.05)',
                        boxShadow: phase === 'exit' ? `-12px 0 42px ${accent.seam}` : 'none',
                    }}
                />

                {/* Top Telemetry Header Rail */}
                <motion.div
                    initial={{ y: '-100%', opacity: 0 }}
                    animate={{ y: phase === 'exit' ? '-100%' : '0%', opacity: phase === 'exit' ? 0 : 1 }}
                    transition={{ duration: 0.45, ease: EASE_DOOR }}
                    className="absolute inset-x-0 top-0 z-20 px-6 sm:px-10 py-4 flex items-center justify-between border-b"
                    style={{
                        borderColor: 'rgba(255,255,255,0.08)',
                        fontFamily: "'Space Mono', 'JetBrains Mono', monospace",
                    }}
                >
                    <div className="flex items-center gap-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.22em]">
                        <span
                            className="w-2 h-2 rounded-full transition-colors duration-300"
                            style={{ backgroundColor: isGranted ? '#10b981' : accent.primary }}
                        />
                        <span className="text-white/65">Command Vault</span>
                    </div>

                    <span ref={hashRef} className="hidden sm:inline text-[10px] tracking-[0.26em] text-white/45 tabular-nums">
                        AUTH · 0x000000
                    </span>

                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
                        {autoplayBlocked && (
                            <button
                                type="button"
                                onClick={unlockAudio}
                                className="px-3 py-1 rounded-full border cursor-pointer hover:opacity-100 opacity-90 transition-opacity"
                                style={{ borderColor: accent.primary, color: accent.primary, background: 'transparent' }}
                            >
                                ♪ Sound
                            </button>
                        )}
                        <button
                            type="button"
                            data-skip-admin-intro="true"
                            onClick={() => triggerExit(false)}
                            className="px-3 py-1 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white/45 transition-colors cursor-pointer bg-transparent"
                        >
                            Skip ↵
                        </button>
                    </div>
                </motion.div>

                {/* Bottom Security Status Rail */}
                <motion.div
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: phase === 'exit' ? '100%' : '0%', opacity: phase === 'exit' ? 0 : 1 }}
                    transition={{ duration: 0.45, ease: EASE_DOOR }}
                    className="absolute inset-x-0 bottom-0 z-20 px-6 sm:px-10 py-4 flex items-center justify-between gap-4 border-t"
                    style={{
                        borderColor: 'rgba(255,255,255,0.08)',
                        fontFamily: "'Space Mono', 'JetBrains Mono', monospace",
                    }}
                >
                    <span className="text-[10px] uppercase tracking-[0.22em] text-white/50">
                        {currentStage.code}
                    </span>

                    <div className="flex-1 max-w-md h-[2px] rounded-full overflow-hidden bg-white/10">
                        <div
                            ref={railRef}
                            className="h-full w-full origin-left will-change-transform"
                            style={{
                                transform: 'scaleX(0)',
                                background: isGranted
                                    ? 'linear-gradient(90deg, #10b981, #34d399)'
                                    : `linear-gradient(90deg, ${accent.primary}, ${accent.secondary})`,
                            }}
                        />
                    </div>

                    <span
                        className="text-[10px] uppercase tracking-[0.22em] font-bold transition-colors duration-300"
                        style={{ color: isGranted ? '#10b981' : accent.primary }}
                    >
                        {isGranted ? 'UNLOCKED' : 'SYNCING'}
                    </span>
                </motion.div>

                {/* Center Vault Stage */}
                <motion.div
                    initial={{ opacity: 1, scale: 1 }}
                    animate={{
                        opacity: phase === 'exit' ? 0 : 1,
                        scale: phase === 'exit' ? 1.08 : 1,
                    }}
                    transition={{ duration: 0.36, ease: EASE_SHARP }}
                    className="absolute inset-0 flex flex-col items-center justify-center px-6 py-20 will-change-transform"
                >
                    {/* Soft Ambient Vault Core Backlight */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute w-[70vw] h-[70vw] max-w-[760px] max-h-[760px] rounded-full transition-opacity duration-500"
                        style={{
                            background: isGranted
                                ? 'radial-gradient(circle, rgba(16,185,129,0.16) 0%, rgba(16,185,129,0.04) 40%, transparent 70%)'
                                : `radial-gradient(circle, ${accent.glow} 0%, transparent 66%)`,
                        }}
                    />

                    {/* Vertical Laser Biometric Scan Sweep */}
                    <div
                        aria-hidden="true"
                        className="adm-scanline pointer-events-none absolute inset-x-0 h-[2px] z-10"
                        style={{
                            background: `linear-gradient(90deg, transparent 0%, ${accent.primary} 30%, #ffffff 50%, ${accent.primary} 70%, transparent 100%)`,
                            boxShadow: `0 0 22px ${accent.primary}`,
                        }}
                    />

                    {/* Outer Targeting Frame Brackets (Desktop) */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 sm:inset-x-16 inset-y-20 hidden sm:block">
                        <span className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 transition-colors duration-300" style={{ borderColor: isGranted ? '#10b981' : accent.primary }} />
                        <span className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 transition-colors duration-300" style={{ borderColor: isGranted ? '#10b981' : accent.primary }} />
                        <span className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 transition-colors duration-300" style={{ borderColor: isGranted ? '#10b981' : accent.primary }} />
                        <span className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 transition-colors duration-300" style={{ borderColor: isGranted ? '#10b981' : accent.primary }} />
                    </div>

                    {/* Central Lockup */}
                    <div className="relative z-10 flex flex-col items-center text-center gap-5 sm:gap-6 max-w-4xl w-full">
                        {/* Dynamic Status Clearance Pill */}
                        <div
                            className="h-7 px-4 rounded-full border inline-flex items-center justify-center gap-2 overflow-hidden transition-colors duration-300"
                            style={{
                                borderColor: isGranted ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.16)',
                                backgroundColor: isGranted ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.04)',
                                fontFamily: "'Space Mono', 'JetBrains Mono', monospace",
                            }}
                        >
                            <span
                                className="w-1.5 h-1.5 rounded-full transition-colors duration-300"
                                style={{ backgroundColor: currentStage.color }}
                            />
                            <AnimatePresence mode="wait">
                                <motion.span
                                    key={currentStage.key}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ duration: 0.24, ease: EASE_SHARP }}
                                    className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.26em]"
                                    style={{ color: currentStage.color }}
                                >
                                    {currentStage.label}
                                </motion.span>
                            </AnimatePresence>
                        </div>

                        {/* Sculptural Vault Reticle & Lock-to-Granted Emblem */}
                        <motion.div
                            initial={{ scale: 0.72, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.72, ease: EASE_SHARP }}
                            className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center will-change-transform"
                        >
                            {/* Outer Segmented Reticle */}
                            <svg
                                viewBox="0 0 128 128"
                                className="adm-spin-cw absolute inset-0 w-full h-full will-change-transform"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="58"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.14)"
                                    strokeWidth="1"
                                    strokeDasharray="16 10 4 10"
                                />
                            </svg>

                            {/* Inner Counter-Rotating Precision Hex */}
                            <svg
                                viewBox="0 0 128 128"
                                className="adm-spin-ccw absolute inset-0 w-full h-full will-change-transform"
                                aria-hidden="true"
                            >
                                <polygon
                                    points="64,14 107,39 107,89 64,114 21,89 21,39"
                                    fill="none"
                                    stroke={isGranted ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.18)'}
                                    strokeWidth="1.2"
                                />
                            </svg>

                            {/* Live Unlock Progress Ring */}
                            <svg viewBox="0 0 128 128" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
                                <circle
                                    cx="64"
                                    cy="64"
                                    r={HEX_RADIUS}
                                    fill="none"
                                    stroke="rgba(255,255,255,0.1)"
                                    strokeWidth="1.5"
                                />
                                <circle
                                    ref={arcRef}
                                    cx="64"
                                    cy="64"
                                    r={HEX_RADIUS}
                                    fill="none"
                                    stroke={isGranted ? '#10b981' : accent.primary}
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                    strokeDasharray={HEX_CIRCUMFERENCE}
                                    strokeDashoffset={HEX_CIRCUMFERENCE}
                                />
                            </svg>

                            {/* Expanding Pulse Burst When Granted */}
                            <AnimatePresence>
                                {isGranted && (
                                    <motion.span
                                        initial={{ scale: 0.7, opacity: 0.7 }}
                                        animate={{ scale: 1.9, opacity: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.9, ease: EASE_SHARP }}
                                        className="absolute inset-4 rounded-full border-2 border-emerald-400 pointer-events-none"
                                    />
                                )}
                            </AnimatePresence>

                            {/* Center Emblem Morph: Lock -> Shield Check */}
                            <AnimatePresence mode="wait">
                                {isGranted ? (
                                    <motion.svg
                                        key="check"
                                        viewBox="0 0 32 32"
                                        className="w-10 h-10 text-emerald-400"
                                        initial={{ scale: 0.5, opacity: 0, rotate: -18 }}
                                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                                        transition={{ duration: 0.42, ease: EASE_SHARP }}
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M7 16.5L13 22.5L25 10"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="3.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </motion.svg>
                                ) : (
                                    <motion.svg
                                        key="lock"
                                        viewBox="0 0 32 32"
                                        className="w-8 h-8"
                                        style={{ color: accent.primary }}
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.65, opacity: 0 }}
                                        transition={{ duration: 0.28, ease: EASE_SHARP }}
                                        aria-hidden="true"
                                    >
                                        <rect x="7" y="14" width="18" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2.4" />
                                        <path d="M11 14V10a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                                    </motion.svg>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Hero Headline: WELCOME, BOSS */}
                        <div className="relative overflow-hidden px-3 py-1">
                            <motion.h1
                                initial={{ scale: 1.07 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.95, delay: 0.55, ease: EASE_SHARP }}
                                className="text-[2.45rem] sm:text-7xl lg:text-[5.25rem] font-black leading-[1.02] tracking-[0.06em] flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 will-change-transform"
                                style={{ fontFamily: "'Outfit', 'Instrument Sans', sans-serif" }}
                            >
                                <span className="overflow-hidden inline-block py-1">
                                    <motion.span
                                        initial={{ y: '110%', opacity: 0 }}
                                        animate={{ y: '0%', opacity: 1 }}
                                        transition={{ duration: 0.72, delay: 0.42, ease: EASE_SHARP }}
                                        className="inline-block text-white will-change-transform"
                                    >
                                        WELCOME,
                                    </motion.span>
                                </span>
                                <span className="overflow-hidden inline-block py-1">
                                    <motion.span
                                        initial={{ y: '110%', opacity: 0 }}
                                        animate={{ y: '0%', opacity: 1 }}
                                        transition={{ duration: 0.72, delay: 0.58, ease: EASE_SHARP }}
                                        className="inline-block will-change-transform"
                                        style={{
                                            background: `linear-gradient(108deg, ${accent.primary} 0%, ${accent.secondary} 100%)`,
                                            WebkitBackgroundClip: 'text',
                                            backgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            color: 'transparent',
                                        }}
                                    >
                                        BOSS
                                    </motion.span>
                                </span>
                            </motion.h1>

                            {/* Optical Specular Sheen Across Title */}
                            <div
                                aria-hidden="true"
                                className="adm-boss-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 will-change-transform"
                                style={{
                                    background: 'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%)',
                                    mixBlendMode: 'screen',
                                }}
                            />
                        </div>

                        {/* Precision Divider */}
                        <motion.div
                            initial={{ scaleX: 0, opacity: 0 }}
                            animate={{ scaleX: 1, opacity: 1 }}
                            transition={{ duration: 0.75, delay: 0.78, ease: EASE_SHARP }}
                            className="w-44 sm:w-72 h-[1px] origin-center will-change-transform"
                            style={{
                                background: isGranted
                                    ? 'linear-gradient(90deg, transparent, #10b981, transparent)'
                                    : `linear-gradient(90deg, transparent, ${accent.primary}, transparent)`,
                            }}
                        />

                        {/* Admin Identity Subline */}
                        <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.62, delay: 0.9, ease: EASE_SHARP }}
                            className="text-[11px] sm:text-xs uppercase tracking-[0.34em] text-white/65"
                            style={{ fontFamily: "'Space Mono', 'JetBrains Mono', monospace" }}
                        >
                            {displayName} · Admin Console
                        </motion.p>
                    </div>
                </motion.div>
            </div>
        </>
    );
};

export default AdminWelcomeIntro;
