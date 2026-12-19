/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TOTAL_MS = 2150;
const HOLD_MS = 280;

const EASE_SLAM = [0.76, 0, 0.24, 1];
const EASE_SHARP = [0.16, 1, 0.3, 1];

const LOGOUT_STAGES = [
    { key: 'l1', label: 'ACTIVE SESSION', code: 'SES · LIVE', color: '#f59e0b' },
    { key: 'l2', label: 'SECURING DATA', code: 'ENC · SYNC', color: '#fb7185' },
    { key: 'l3', label: 'VAULT LOCKED', code: 'SEC · SEALED', color: '#f43f5e' },
];

const createDoorNoiseBuffer = (ctx, seconds = 0.75) => {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
        const data = buffer.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < length; i += 1) {
            last = (last + 0.045 * (Math.random() * 2 - 1)) / 1.045;
            data[i] = last * 2.4;
        }
    }
    return buffer;
};

// Descending cinematic vault-lock Web Audio cue (mirror of AdminWelcomeIntro)
const createVaultLockAudio = () => {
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
    masterGain.gain.setValueAtTime(0.32, now + 1.9);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.42);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // 1. Armored blast-door slide-shut whoosh
    const doorSrc = ctx.createBufferSource();
    doorSrc.buffer = createDoorNoiseBuffer(ctx, 0.7);
    const doorFilter = ctx.createBiquadFilter();
    doorFilter.type = 'bandpass';
    doorFilter.Q.setValueAtTime(1.6, now);
    doorFilter.frequency.setValueAtTime(240, now);
    doorFilter.frequency.exponentialRampToValueAtTime(920, now + 0.36);
    doorFilter.frequency.exponentialRampToValueAtTime(180, now + 0.62);
    const doorGain = ctx.createGain();
    doorGain.gain.setValueAtTime(0.0001, now);
    doorGain.gain.exponentialRampToValueAtTime(0.22, now + 0.24);
    doorGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);
    doorSrc.connect(doorFilter);
    doorFilter.connect(doorGain);
    doorGain.connect(compressor);
    doorSrc.start(now);
    doorSrc.stop(now + 0.68);

    // 2. Heavy metallic seam-latch impact thud (~0.42s)
    const latchOsc = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latchOsc.type = 'sine';
    latchOsc.frequency.setValueAtTime(145, now + 0.41);
    latchOsc.frequency.exponentialRampToValueAtTime(42, now + 0.72);
    latchGain.gain.setValueAtTime(0.0001, now + 0.4);
    latchGain.gain.exponentialRampToValueAtTime(0.38, now + 0.425);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    latchOsc.connect(latchGain);
    latchGain.connect(compressor);
    latchOsc.start(now + 0.4);
    latchOsc.stop(now + 0.9);

    // 3. Descending dual confirmation chimes (lock-seal)
    [
        { freq: 659.25, delay: 0.92, amp: 0.08, dur: 0.42 }, // E5
        { freq: 493.88, delay: 1.04, amp: 0.082, dur: 0.48 }, // B4
        { freq: 329.63, delay: 1.18, amp: 0.088, dur: 0.85 }, // E4
    ].forEach((n) => {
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

    // 4. Warm descending power-down bass tail
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(82.41, now + 0.82); // E2
    subOsc.frequency.exponentialRampToValueAtTime(36.71, now + 2.25); // D1
    subGain.gain.setValueAtTime(0.0001, now + 0.8);
    subGain.gain.exponentialRampToValueAtTime(0.32, now + 1.02);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.34);
    subOsc.connect(subGain);
    subGain.connect(compressor);
    subOsc.start(now + 0.8);
    subOsc.stop(now + 2.38);

    // 5. Low-pass muted power-down pad
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(1150, now + 0.55);
    padFilter.frequency.exponentialRampToValueAtTime(180, now + 2.2);
    padFilter.connect(compressor);

    [246.94, 164.81, 123.47].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + 0.55);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, now + 0.55);
        g.gain.setValueAtTime(0.0001, now + 0.55);
        g.gain.exponentialRampToValueAtTime(0.06, now + 0.85);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.26);
        osc.connect(g);
        g.connect(padFilter);
        osc.start(now + 0.55);
        osc.stop(now + 2.32);
    });

    let stopped = false;
    const stop = (immediate = true) => {
        if (stopped) return;
        stopped = true;
        try {
            const t = ctx.currentTime;
            const fadeSec = immediate ? 0.14 : 0.42;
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

const AdminLogoutIntro = ({ adminName = 'Bhagwan Gire', onComplete }) => {
    const [stageIdx, setStageIdx] = useState(0);
    const [seamFlash, setSeamFlash] = useState(false);

    const finishedRef = useRef(false);
    const onCompleteRef = useRef(onComplete);
    const holdTimerRef = useRef(null);
    const seamTimerRef = useRef(null);
    const audioRef = useRef(null);

    // Direct DOM refs updated inside rAF (0 React re-renders per frame)
    const arcRef = useRef(null);
    const railRef = useRef(null);
    const codeRef = useRef(null);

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
    }, []);

    const finish = useCallback((natural = false) => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        stopAudio(!natural);
        document.body.style.overflow = '';
        onCompleteRef.current?.();
    }, [stopAudio]);

    useEffect(() => {
        let cue = null;
        try {
            cue = createVaultLockAudio();
            audioRef.current = cue;
            cue?.resume();
        } catch {
            // silent fallback if audio unavailable
        }
        return () => stopAudio(true);
    }, [stopAudio]);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        if (prefersReduced) {
            setStageIdx(2);
            const t = window.setTimeout(() => finish(false), 320);
            return () => {
                window.clearTimeout(t);
                document.body.style.overflow = prevOverflow;
            };
        }

        // Flash center seam right when blast doors collide (~420ms)
        seamTimerRef.current = window.setTimeout(() => setSeamFlash(true), 410);

        const start = performance.now();
        let rafId = 0;
        let lastStage = 0;

        const tick = (now) => {
            if (finishedRef.current) return;
            const elapsed = now - start;
            const t = Math.min(1, elapsed / TOTAL_MS);
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            const remaining = Math.max(0, 1 - eased);

            // Power-down drain effect (full -> 0 locked)
            if (arcRef.current) {
                arcRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * eased);
            }
            if (railRef.current) {
                railRef.current.style.transform = `scaleX(${remaining})`;
            }
            if (codeRef.current) {
                if (t < 0.96) {
                    const hex = Math.floor(remaining * 0xffff).toString(16).toUpperCase().padStart(4, '0');
                    codeRef.current.textContent = `KEY · 0x${hex}`;
                } else {
                    codeRef.current.textContent = 'KEY · REVOKED';
                }
            }

            if (elapsed > 1180 && lastStage < 2) {
                lastStage = 2;
                setStageIdx(2);
            } else if (elapsed > 560 && lastStage < 1) {
                lastStage = 1;
                setStageIdx(1);
            }

            if (t < 1) {
                rafId = window.requestAnimationFrame(tick);
            } else {
                holdTimerRef.current = window.setTimeout(() => finish(true), HOLD_MS);
            }
        };

        rafId = window.requestAnimationFrame(tick);

        const onKey = (e) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
                finish(false);
            }
        };
        window.addEventListener('keydown', onKey);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.clearTimeout(holdTimerRef.current);
            window.clearTimeout(seamTimerRef.current);
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [finish, prefersReduced]);

    const currentStage = LOGOUT_STAGES[stageIdx];
    const isLocked = stageIdx === 2;

    return (
        <>
            <style>{`
                @keyframes adm-out-scan {
                    0% { transform: translate3d(0, 42vh, 0); opacity: 0; }
                    20% { opacity: 0.9; }
                    80% { opacity: 0.85; }
                    100% { transform: translate3d(0, -42vh, 0); opacity: 0; }
                }
                @keyframes adm-out-spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(-360deg); }
                }
                @keyframes adm-out-sheen {
                    0% { transform: translate3d(-130%, 0, 0) skewX(-18deg); opacity: 0; }
                    22% { opacity: 1; }
                    78% { opacity: 1; }
                    100% { transform: translate3d(250%, 0, 0) skewX(-18deg); opacity: 0; }
                }
                .adm-out-scanline { animation: adm-out-scan 1.15s cubic-bezier(0.22, 1, 0.36, 1) 0.38s 1 both; }
                .adm-out-reticle { animation: adm-out-spin 12s linear infinite; }
                .adm-out-sheen { animation: adm-out-sheen 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.95s 1 both; }
                @media (prefers-reduced-motion: reduce) {
                    .adm-out-scanline, .adm-out-reticle, .adm-out-sheen { animation: none !important; }
                }
            `}</style>

            <div
                role="presentation"
                aria-label="Admin Sign Out Sequence"
                className="fixed inset-0 z-[9999] overflow-hidden select-none text-white"
            >
                {/* Armored Blast Doors Slamming Shut (x: ±100% -> 0%) */}
                <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '0%' }}
                    transition={{ duration: prefersReduced ? 0.16 : 0.44, ease: EASE_SLAM }}
                    className="absolute inset-y-0 left-0 w-1/2 will-change-transform"
                    style={{
                        backgroundColor: '#050508',
                        backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.024) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.024) 1px, transparent 1px)',
                        backgroundSize: '44px 44px',
                        borderRight: '2px solid rgba(244, 63, 94, 0.72)',
                        boxShadow: '12px 0 42px rgba(244, 63, 94, 0.35)',
                    }}
                />
                <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: '0%' }}
                    transition={{ duration: prefersReduced ? 0.16 : 0.44, ease: EASE_SLAM }}
                    className="absolute inset-y-0 right-0 w-1/2 will-change-transform"
                    style={{
                        backgroundColor: '#050508',
                        backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.024) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.024) 1px, transparent 1px)',
                        backgroundSize: '44px 44px',
                        borderLeft: '2px solid rgba(244, 63, 94, 0.72)',
                        boxShadow: '-12px 0 42px rgba(244, 63, 94, 0.35)',
                    }}
                />

                {/* Vertical Center Seam Impact Flash */}
                <AnimatePresence>
                    {seamFlash && (
                        <motion.div
                            aria-hidden="true"
                            initial={{ opacity: 1, scaleX: 3.5 }}
                            animate={{ opacity: 0, scaleX: 0.4 }}
                            transition={{ duration: 0.55, ease: EASE_SHARP }}
                            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] z-10 will-change-transform"
                            style={{
                                background: 'linear-gradient(180deg, transparent, #fb7185 20%, #ffffff 50%, #fb7185 80%, transparent)',
                            }}
                        />
                    )}
                </AnimatePresence>

                {/* Top Telemetry Rail */}
                <motion.div
                    initial={{ y: '-100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.2, ease: EASE_SLAM }}
                    className="absolute inset-x-0 top-0 z-20 px-6 sm:px-10 py-4 flex items-center justify-between border-b"
                    style={{
                        borderColor: 'rgba(255,255,255,0.08)',
                        fontFamily: "'Space Mono', 'JetBrains Mono', monospace",
                    }}
                >
                    <div className="flex items-center gap-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.22em]">
                        <span
                            className="w-2 h-2 rounded-full transition-colors duration-300"
                            style={{ backgroundColor: currentStage.color }}
                        />
                        <span className="text-white/65">Command Vault</span>
                    </div>

                    <span ref={codeRef} className="hidden sm:inline text-[10px] tracking-[0.26em] text-white/45 tabular-nums">
                        KEY · 0xFFFF
                    </span>

                    <button
                        type="button"
                        onClick={() => finish(false)}
                        className="px-3 py-1 rounded-full border border-white/20 text-[10px] uppercase tracking-[0.2em] text-white/80 hover:text-white hover:border-white/45 transition-colors cursor-pointer bg-transparent"
                    >
                        Skip ↵
                    </button>
                </motion.div>

                {/* Bottom Seal Drain Rail */}
                <motion.div
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.2, ease: EASE_SLAM }}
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
                                transform: 'scaleX(1)',
                                background: isLocked
                                    ? 'linear-gradient(90deg, #f43f5e, #fb7185)'
                                    : 'linear-gradient(90deg, #f59e0b, #f43f5e)',
                            }}
                        />
                    </div>

                    <span
                        className="text-[10px] uppercase tracking-[0.22em] font-bold transition-colors duration-300"
                        style={{ color: isLocked ? '#f43f5e' : '#f59e0b' }}
                    >
                        {isLocked ? 'SEALED' : 'CLOSING'}
                    </span>
                </motion.div>

                {/* Center Lock-Down Stage */}
                <motion.div
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.46, delay: 0.24, ease: EASE_SHARP }}
                    className="absolute inset-0 flex flex-col items-center justify-center px-6 py-20 will-change-transform"
                >
                    {/* Soft Crimson Core Backlight */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute w-[70vw] h-[70vw] max-w-[740px] max-h-[740px] rounded-full"
                        style={{
                            background: isLocked
                                ? 'radial-gradient(circle, rgba(244,63,94,0.19) 0%, rgba(244,63,94,0.04) 42%, transparent 72%)'
                                : 'radial-gradient(circle, rgba(245,158,11,0.14) 0%, transparent 66%)',
                        }}
                    />

                    {/* Reverse Upward Laser Sweep */}
                    <div
                        aria-hidden="true"
                        className="adm-out-scanline pointer-events-none absolute inset-x-0 h-[2px] z-10"
                        style={{
                            background: 'linear-gradient(90deg, transparent 0%, #f43f5e 30%, #ffffff 50%, #f43f5e 70%, transparent 100%)',
                            boxShadow: '0 0 22px #f43f5e',
                        }}
                    />

                    {/* Outer Lockdown Corner Brackets */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 sm:inset-x-16 inset-y-20 hidden sm:block">
                        <span className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 transition-colors duration-300" style={{ borderColor: currentStage.color }} />
                        <span className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 transition-colors duration-300" style={{ borderColor: currentStage.color }} />
                        <span className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 transition-colors duration-300" style={{ borderColor: currentStage.color }} />
                        <span className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 transition-colors duration-300" style={{ borderColor: currentStage.color }} />
                    </div>

                    {/* Central Lockup */}
                    <div className="relative z-10 flex flex-col items-center text-center gap-5 sm:gap-6 max-w-4xl w-full">
                        {/* Dynamic Status Pill */}
                        <div
                            className="h-7 px-4 rounded-full border inline-flex items-center justify-center gap-2 overflow-hidden transition-colors duration-300"
                            style={{
                                borderColor: isLocked ? 'rgba(244,63,94,0.5)' : 'rgba(245,158,11,0.4)',
                                backgroundColor: isLocked ? 'rgba(244,63,94,0.12)' : 'rgba(245,158,11,0.08)',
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
                                    transition={{ duration: 0.22, ease: EASE_SHARP }}
                                    className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.26em]"
                                    style={{ color: currentStage.color }}
                                >
                                    {currentStage.label}
                                </motion.span>
                            </AnimatePresence>
                        </div>

                        {/* Shield-Drain -> Heavy Locked Padlock Emblem */}
                        <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
                            <svg
                                viewBox="0 0 128 128"
                                className="adm-out-reticle absolute inset-0 w-full h-full will-change-transform"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="58"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.14)"
                                    strokeWidth="1"
                                    strokeDasharray="14 10"
                                />
                            </svg>

                            <svg viewBox="0 0 128 128" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
                                <circle
                                    cx="64"
                                    cy="64"
                                    r={RING_RADIUS}
                                    fill="none"
                                    stroke="rgba(255,255,255,0.1)"
                                    strokeWidth="1.5"
                                />
                                <circle
                                    ref={arcRef}
                                    cx="64"
                                    cy="64"
                                    r={RING_RADIUS}
                                    fill="none"
                                    stroke={isLocked ? '#f43f5e' : '#f59e0b'}
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                    strokeDasharray={RING_CIRCUMFERENCE}
                                    strokeDashoffset="0"
                                />
                            </svg>

                            {/* Crimson Seal Pulse */}
                            <AnimatePresence>
                                {isLocked && (
                                    <motion.span
                                        initial={{ scale: 0.72, opacity: 0.75 }}
                                        animate={{ scale: 1.95, opacity: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.85, ease: EASE_SHARP }}
                                        className="absolute inset-4 rounded-full border-2 border-rose-500 pointer-events-none"
                                    />
                                )}
                            </AnimatePresence>

                            <AnimatePresence mode="wait">
                                {isLocked ? (
                                    <motion.svg
                                        key="sealed-lock"
                                        viewBox="0 0 32 32"
                                        className="w-9 h-9 text-rose-400"
                                        initial={{ scale: 0.6, opacity: 0, y: -4 }}
                                        animate={{ scale: 1, opacity: 1, y: 0 }}
                                        transition={{ duration: 0.36, ease: EASE_SHARP }}
                                        aria-hidden="true"
                                    >
                                        <rect x="7" y="14" width="18" height="12" rx="3" fill="rgba(244,63,94,0.22)" stroke="currentColor" strokeWidth="2.4" />
                                        <path d="M11 14V10a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                                        <circle cx="16" cy="20" r="1.6" fill="currentColor" />
                                    </motion.svg>
                                ) : (
                                    <motion.svg
                                        key="open-lock"
                                        viewBox="0 0 32 32"
                                        className="w-9 h-9 text-amber-400"
                                        initial={{ scale: 0.85, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.7, opacity: 0 }}
                                        transition={{ duration: 0.25, ease: EASE_SHARP }}
                                        aria-hidden="true"
                                    >
                                        <rect x="7" y="14" width="18" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2.4" />
                                        <path d="M11 14V9.5a5 5 0 0 1 9.5-2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                                    </motion.svg>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Hero Headline: GOODBYE, BOSS */}
                        <div className="relative overflow-hidden px-3 py-1">
                            <motion.h1
                                initial={{ scale: 1.06 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.85, delay: 0.32, ease: EASE_SHARP }}
                                className="text-[2.45rem] sm:text-7xl lg:text-[5.25rem] font-black leading-[1.02] tracking-[0.06em] flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 will-change-transform"
                                style={{ fontFamily: "'Outfit', 'Instrument Sans', sans-serif" }}
                            >
                                <span className="overflow-hidden inline-block py-1">
                                    <motion.span
                                        initial={{ y: '110%', opacity: 0 }}
                                        animate={{ y: '0%', opacity: 1 }}
                                        transition={{ duration: 0.68, delay: 0.34, ease: EASE_SHARP }}
                                        className="inline-block text-white will-change-transform"
                                    >
                                        GOODBYE,
                                    </motion.span>
                                </span>
                                <span className="overflow-hidden inline-block py-1">
                                    <motion.span
                                        initial={{ y: '110%', opacity: 0 }}
                                        animate={{ y: '0%', opacity: 1 }}
                                        transition={{ duration: 0.68, delay: 0.48, ease: EASE_SHARP }}
                                        className="inline-block will-change-transform"
                                        style={{
                                            background: 'linear-gradient(108deg, #f43f5e 0%, #f59e0b 100%)',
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

                            <div
                                aria-hidden="true"
                                className="adm-out-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 will-change-transform"
                                style={{
                                    background: 'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
                                    mixBlendMode: 'screen',
                                }}
                            />
                        </div>

                        <motion.div
                            initial={{ scaleX: 0, opacity: 0 }}
                            animate={{ scaleX: 1, opacity: 1 }}
                            transition={{ duration: 0.72, delay: 0.62, ease: EASE_SHARP }}
                            className="w-44 sm:w-72 h-[1px] origin-center will-change-transform"
                            style={{
                                background: isLocked
                                    ? 'linear-gradient(90deg, transparent, #f43f5e, transparent)'
                                    : 'linear-gradient(90deg, transparent, #f59e0b, transparent)',
                            }}
                        />

                        <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.56, delay: 0.74, ease: EASE_SHARP }}
                            className="text-[11px] sm:text-xs uppercase tracking-[0.34em] text-white/65"
                            style={{ fontFamily: "'Space Mono', 'JetBrains Mono', monospace" }}
                        >
                            {displayName} · Session Secured
                        </motion.p>
                    </div>
                </motion.div>
            </div>
        </>
    );
};

export default AdminLogoutIntro;
