/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const THEME_PALETTES = {
    Layout1: {
        bg: '#05060b',
        ink: '#f6f6f8',
        muted: 'rgba(246, 246, 248, 0.58)',
        accent: '#ff4d00',
        accent2: '#fc4778',
        accentSoft: 'rgba(255, 77, 0, 0.22)',
        accent2Soft: 'rgba(252, 71, 120, 0.14)',
        hair: 'rgba(255, 255, 255, 0.13)',
        bar: '#020306',
        fontDisplay: "'Outfit', 'Instrument Sans', sans-serif",
        fontSerif: "'Playfair Display', Georgia, serif",
        fontMono: "'Space Mono', monospace",
        beam: 'linear-gradient(90deg, transparent 0%, rgba(255,77,0,0.95) 36%, #ffffff 50%, rgba(252,71,120,0.9) 64%, transparent 100%)',
        divider: 'linear-gradient(90deg, transparent 0%, rgba(255,77,0,0.9) 35%, rgba(252,71,120,0.9) 68%, transparent 100%)',
        grid: 'linear-gradient(to right, rgba(255,255,255,0.024) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.024) 1px, transparent 1px)',
        gridSize: '60px 60px',
        sheen: 'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.18) 50%, transparent 100%)',
        barInk: 'rgba(246, 246, 248, 0.6)',
        barBtnInk: '#f6f6f8',
        barBtnBorder: 'rgba(255, 255, 255, 0.2)',
        trackBg: 'rgba(255, 255, 255, 0.15)',
        seamGlow: 'rgba(255, 77, 0, 0.55)',
    },
    Layout6: {
        bg: '#050505',
        ink: '#f6f2e9',
        muted: 'rgba(246, 242, 233, 0.56)',
        accent: '#c9a84c',
        accent2: '#f3dfa2',
        accentSoft: 'rgba(201, 168, 76, 0.22)',
        accent2Soft: 'rgba(243, 223, 162, 0.12)',
        hair: 'rgba(201, 168, 76, 0.24)',
        bar: '#010101',
        fontDisplay: "'Cormorant Garamond', Georgia, serif",
        fontSerif: "'Cormorant Garamond', Georgia, serif",
        fontMono: "'JetBrains Mono', monospace",
        beam: 'linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.9) 38%, #fff8e1 50%, rgba(201,168,76,0.9) 62%, transparent 100%)',
        divider: 'linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.95) 50%, transparent 100%)',
        grid: 'radial-gradient(rgba(201, 168, 76, 0.065) 1px, transparent 1px)',
        gridSize: '34px 34px',
        sheen: 'linear-gradient(105deg, transparent 0%, rgba(255,244,206,0.22) 50%, transparent 100%)',
        barInk: 'rgba(246, 242, 233, 0.58)',
        barBtnInk: '#f6f2e9',
        barBtnBorder: 'rgba(201, 168, 76, 0.34)',
        trackBg: 'rgba(201, 168, 76, 0.2)',
        seamGlow: 'rgba(201, 168, 76, 0.55)',
    },
    Layout7: {
        bg: '#040411',
        ink: '#ffffff',
        muted: 'rgba(255, 255, 255, 0.6)',
        accent: '#a855f7',
        accent2: '#f59e0b',
        accentSoft: 'rgba(168, 85, 247, 0.24)',
        accent2Soft: 'rgba(245, 158, 11, 0.14)',
        hair: 'rgba(255, 255, 255, 0.14)',
        bar: '#02020a',
        fontDisplay: "'Playfair Display', Georgia, serif",
        fontSerif: "'Playfair Display', Georgia, serif",
        fontMono: "'Space Mono', monospace",
        beam: 'linear-gradient(90deg, transparent 0%, rgba(168,85,247,0.95) 36%, #ffffff 50%, rgba(245,158,11,0.9) 64%, transparent 100%)',
        divider: 'linear-gradient(90deg, transparent 0%, rgba(168,85,247,0.92) 40%, rgba(245,158,11,0.92) 64%, transparent 100%)',
        grid: 'radial-gradient(rgba(168, 85, 247, 0.08) 1px, transparent 1px)',
        gridSize: '32px 32px',
        sheen: 'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.18) 50%, transparent 100%)',
        barInk: 'rgba(255, 255, 255, 0.6)',
        barBtnInk: '#ffffff',
        barBtnBorder: 'rgba(255, 255, 255, 0.22)',
        trackBg: 'rgba(255, 255, 255, 0.16)',
        seamGlow: 'rgba(168, 85, 247, 0.55)',
    },
    Layout8: {
        bg: '#efeee9',
        ink: '#121316',
        muted: 'rgba(18, 19, 22, 0.58)',
        accent: '#fc4778',
        accent2: '#141518',
        accentSoft: 'rgba(252, 71, 120, 0.16)',
        accent2Soft: 'rgba(20, 21, 24, 0.08)',
        hair: 'rgba(20, 21, 24, 0.14)',
        bar: '#141518',
        fontDisplay: "'Outfit', sans-serif",
        fontSerif: "'Instrument Serif', Georgia, serif",
        fontMono: "'Space Mono', monospace",
        beam: 'linear-gradient(90deg, transparent 0%, rgba(252,71,120,0.95) 38%, #141518 50%, rgba(252,71,120,0.95) 62%, transparent 100%)',
        divider: 'linear-gradient(90deg, transparent 0%, rgba(252,71,120,0.9) 50%, transparent 100%)',
        grid: 'radial-gradient(rgba(43, 43, 43, 0.1) 1px, transparent 1px)',
        gridSize: '26px 26px',
        sheen: 'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.36) 50%, transparent 100%)',
        barInk: 'rgba(255, 255, 255, 0.68)',
        barBtnInk: '#ffffff',
        barBtnBorder: 'rgba(255, 255, 255, 0.28)',
        trackBg: 'rgba(255, 255, 255, 0.2)',
        seamGlow: 'rgba(252, 71, 120, 0.45)',
    },
};

const INTRO_CHAPTERS = [
    { key: 'c1', label: 'Full-Stack Developer' },
    { key: 'c2', label: 'Crafting Digital Experiences' },
];

const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const OUTER_RADIUS = 50;
const OUTER_CIRCUMFERENCE = 2 * Math.PI * OUTER_RADIUS;

const TOTAL_INTRO_MS = 2600;
const HOLD_BEFORE_EXIT_MS = 180;
const EXIT_DURATION_MS = 780;
const EASE_HERO = [0.16, 1, 0.3, 1];
const EASE_CURTAIN = [0.76, 0, 0.24, 1];

const createImpulseBuffer = (ctx, seconds = 2.4, decay = 2.7) => {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i += 1) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
    }
    return impulse;
};

const createAirBuffer = (ctx, seconds = 1.9) => {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
        const data = buffer.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < length; i += 1) {
            last = (last + 0.032 * (Math.random() * 2 - 1)) / 1.032;
            data[i] = last * 2.3;
        }
    }
    return buffer;
};

// Signature studio-opening Web Audio score (D major add9 bloom, synced to 2.6s + 0.78s arc)
const createSignatureIntroAudio = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const now = ctx.currentTime + 0.02;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-15, now);
    compressor.knee.setValueAtTime(18, now);
    compressor.ratio.setValueAtTime(3.6, now);
    compressor.attack.setValueAtTime(0.018, now);
    compressor.release.setValueAtTime(0.28, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.38, now + 0.28);
    masterGain.gain.setValueAtTime(0.38, now + 2.55);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

    const reverb = ctx.createConvolver();
    reverb.buffer = createImpulseBuffer(ctx, 2.3, 2.8);
    const reverbGain = ctx.createGain();
    reverbGain.gain.setValueAtTime(0.34, now);

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(0.86, now);

    dryGain.connect(compressor);
    reverb.connect(reverbGain);
    reverbGain.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Beat 0: Deep velvety opening sub-ignition
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(36.71, now); // D1
    subOsc.frequency.exponentialRampToValueAtTime(73.42, now + 0.72); // D2
    subOsc.frequency.setValueAtTime(73.42, now + 2.4);
    subOsc.frequency.exponentialRampToValueAtTime(36.71, now + 3.45);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.42, now + 0.36);
    subGain.gain.exponentialRampToValueAtTime(0.18, now + 2.5);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
    subOsc.connect(subGain);
    subGain.connect(dryGain);
    subOsc.start(now);
    subOsc.stop(now + 3.55);

    // Beat 0b: Silky light-beam sweep whoosh
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = createAirBuffer(ctx, 1.8);
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.Q.setValueAtTime(1.9, now);
    airFilter.frequency.setValueAtTime(190, now);
    airFilter.frequency.exponentialRampToValueAtTime(1500, now + 0.44);
    airFilter.frequency.exponentialRampToValueAtTime(310, now + 1.55);
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, now);
    airGain.gain.exponentialRampToValueAtTime(0.18, now + 0.38);
    airGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    airSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(dryGain);
    airGain.connect(reverb);
    airSrc.start(now);
    airSrc.stop(now + 1.72);

    // Beat 1 & 2: Grounded fifth opening into uplifting D major-add9 studio chord
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.Q.setValueAtTime(1.2, now + 0.16);
    padFilter.frequency.setValueAtTime(260, now + 0.16);
    padFilter.frequency.exponentialRampToValueAtTime(2200, now + 1.28);
    padFilter.frequency.exponentialRampToValueAtTime(620, now + 3.35);
    padFilter.connect(dryGain);
    padFilter.connect(reverb);

    const chordVoices = [
        // Warm base fifth (starts early)
        { freq: 146.83, detune: -6, pan: -0.65, start: 0.18, peak: 0.092, end: 3.45 }, // D3
        { freq: 146.83, detune: 6, pan: 0.65, start: 0.18, peak: 0.092, end: 3.45 },   // D3
        { freq: 220.0, detune: -4, pan: -0.4, start: 0.24, peak: 0.075, end: 3.45 },   // A3
        { freq: 220.0, detune: 4, pan: 0.4, start: 0.24, peak: 0.075, end: 3.45 },     // A3
        // Heroic add9 + major 3rd bloom as title lands
        { freq: 329.63, detune: -3, pan: -0.25, start: 0.65, peak: 0.068, end: 3.45 }, // E4
        { freq: 369.99, detune: 3, pan: 0.25, start: 0.85, peak: 0.062, end: 3.45 },   // F#4
        { freq: 440.0, detune: 2, pan: 0.0, start: 0.95, peak: 0.052, end: 3.45 },     // A4
    ];

    chordVoices.forEach((v) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(v.freq, now + v.start);
        osc.detune.setValueAtTime(v.detune, now + v.start);
        g.gain.setValueAtTime(0.0001, now + v.start);
        g.gain.exponentialRampToValueAtTime(v.peak, now + v.start + 0.65);
        g.gain.setValueAtTime(v.peak * 0.86, now + 2.25);
        g.gain.exponentialRampToValueAtTime(0.0001, now + v.end);

        osc.connect(g);
        if (typeof ctx.createStereoPanner === 'function') {
            const panner = ctx.createStereoPanner();
            panner.pan.setValueAtTime(v.pan, now + v.start);
            g.connect(panner);
            panner.connect(padFilter);
        } else {
            g.connect(padFilter);
        }
        osc.start(now + v.start);
        osc.stop(now + v.end + 0.06);
    });

    // Beat 2b: Metallic title-sheen glint arpeggio (~1.05s)
    const glints = [
        { freq: 587.33, delay: 1.02, amp: 0.055, dur: 1.5 },   // D5
        { freq: 739.99, delay: 1.12, amp: 0.048, dur: 1.55 },  // F#5
        { freq: 880.0, delay: 1.22, amp: 0.044, dur: 1.65 },   // A5
        { freq: 1174.66, delay: 1.34, amp: 0.032, dur: 1.75 }, // D6
    ];
    glints.forEach((c) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(c.freq, now + c.delay);
        g.gain.setValueAtTime(0.0001, now + c.delay);
        g.gain.exponentialRampToValueAtTime(c.amp, now + c.delay + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + c.delay + c.dur);
        osc.connect(g);
        g.connect(reverb);
        g.connect(dryGain);
        osc.start(now + c.delay);
        osc.stop(now + c.delay + c.dur + 0.06);
    });

    // Beat 5: Confident curtain-part resolve pulse (~2.6s)
    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'sine';
    dropOsc.frequency.setValueAtTime(112, now + 2.58);
    dropOsc.frequency.exponentialRampToValueAtTime(40, now + 3.12);
    dropGain.gain.setValueAtTime(0.0001, now + 2.56);
    dropGain.gain.exponentialRampToValueAtTime(0.28, now + 2.6);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.45);
    dropOsc.connect(dropGain);
    dropGain.connect(dryGain);
    dropOsc.start(now + 2.56);
    dropOsc.stop(now + 3.5);

    let stopped = false;
    const stop = (immediate = true) => {
        if (stopped) return;
        stopped = true;
        try {
            const t = ctx.currentTime;
            const fadeSec = immediate ? 0.14 : 0.78;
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

const PortfolioIntro = ({ layout = 'Layout1', audioEnabled = true, onComplete }) => {
    const palette = THEME_PALETTES[layout] || THEME_PALETTES.Layout1;
    const [chapterIdx, setChapterIdx] = useState(0);
    const [phase, setPhase] = useState('running'); // running | exit | done
    const [autoplayBlocked, setAutoplayBlocked] = useState(false);

    const finishedRef = useRef(false);
    const onCompleteRef = useRef(onComplete);
    const exitTimerRef = useRef(null);
    const completeTimerRef = useRef(null);
    const audioRef = useRef(null);
    const audioEnabledRef = useRef(audioEnabled);

    // Direct DOM refs updated inside rAF -> 0 React re-renders per frame
    const barRef = useRef(null);
    const ringRef = useRef(null);
    const timeRef = useRef(null);

    const currentYear = useMemo(() => new Date().getFullYear(), []);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        audioEnabledRef.current = audioEnabled;
    }, [audioEnabled]);

    const prefersReduced = useMemo(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }, []);

    const stopAudio = useCallback((immediate = true) => {
        if (audioRef.current) {
            audioRef.current.stop(immediate);
            audioRef.current = null;
        }
        setAutoplayBlocked(false);
    }, []);

    const unlockAudio = useCallback(() => {
        if (!audioEnabledRef.current || finishedRef.current) return;
        const score = audioRef.current;
        if (!score) return;
        score.resume().then((running) => {
            if (running) setAutoplayBlocked(false);
        });
    }, []);

    useEffect(() => {
        if (!audioEnabled || phase !== 'running') {
            if (!audioEnabled) stopAudio(true);
            return undefined;
        }

        if (audioRef.current) return undefined;

        let active = true;
        let score = null;
        try {
            score = createSignatureIntroAudio();
            audioRef.current = score;
        } catch {
            return undefined;
        }

        if (!score) return undefined;

        const detachUnlock = () => {
            window.removeEventListener('pointerdown', onFirstGesture);
            window.removeEventListener('touchstart', onFirstGesture);
            window.removeEventListener('keydown', onFirstGesture);
        };

        const onFirstGesture = (e) => {
            if (!active || finishedRef.current || !audioEnabledRef.current) {
                detachUnlock();
                return;
            }
            if (e?.target?.closest?.('[data-skip-intro]')) return;
            if (e?.type === 'keydown' && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) return;
            score.resume().then((running) => {
                if (!active) return;
                if (running) {
                    setAutoplayBlocked(false);
                    detachUnlock();
                }
            });
        };

        score.resume().then((running) => {
            if (!active || finishedRef.current) return;
            if (!running) {
                setAutoplayBlocked(true);
                window.addEventListener('pointerdown', onFirstGesture, { passive: true });
                window.addEventListener('touchstart', onFirstGesture, { passive: true });
                window.addEventListener('keydown', onFirstGesture);
            } else {
                setAutoplayBlocked(false);
            }
        });

        return () => {
            active = false;
            detachUnlock();
        };
    }, [audioEnabled, phase, stopAudio]);

    useEffect(() => () => stopAudio(true), [stopAudio]);

    const applyVisualProgress = useCallback((ratio) => {
        const clamped = Math.max(0, Math.min(1, ratio));
        if (barRef.current) {
            barRef.current.style.transform = `scaleX(${clamped})`;
        }
        if (ringRef.current) {
            ringRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - clamped));
        }
        if (timeRef.current) {
            const totalSec = clamped * 3;
            const sec = Math.floor(totalSec);
            const frames = Math.floor((totalSec % 1) * 24);
            timeRef.current.textContent = `00:0${Math.min(3, sec)}:${String(frames).padStart(2, '0')}`;
        }
    }, []);

    const triggerExit = useCallback((natural = false) => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        stopAudio(!natural);
        applyVisualProgress(1);
        setPhase('exit');
        document.body.style.overflow = '';
        completeTimerRef.current = window.setTimeout(() => {
            setPhase('done');
            onCompleteRef.current?.();
        }, prefersReduced ? 200 : EXIT_DURATION_MS);
    }, [applyVisualProgress, prefersReduced, stopAudio]);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        if (prefersReduced) {
            applyVisualProgress(1);
            const t = window.setTimeout(() => triggerExit(false), 320);
            return () => {
                window.clearTimeout(t);
                document.body.style.overflow = prevOverflow;
            };
        }

        const start = performance.now();
        let rafId = 0;
        let lastChapter = 0;

        const tick = (now) => {
            if (finishedRef.current) return;
            const elapsed = now - start;
            const t = Math.min(1, elapsed / TOTAL_INTRO_MS);
            const eased = t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;
            applyVisualProgress(eased);

            if (elapsed > 1250 && lastChapter === 0) {
                lastChapter = 1;
                setChapterIdx(1);
            }

            if (t < 1) {
                rafId = window.requestAnimationFrame(tick);
            } else {
                applyVisualProgress(1);
                exitTimerRef.current = window.setTimeout(() => triggerExit(true), HOLD_BEFORE_EXIT_MS);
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
            window.clearTimeout(completeTimerRef.current);
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [applyVisualProgress, prefersReduced, triggerExit]);

    if (phase === 'done') return null;

    return (
        <>
            <style>{`
                @keyframes pi-sheen-pass {
                    0% { transform: translate3d(-125%, 0, 0) skewX(-18deg); opacity: 0; }
                    20% { opacity: 1; }
                    80% { opacity: 1; }
                    100% { transform: translate3d(245%, 0, 0) skewX(-18deg); opacity: 0; }
                }
                @keyframes pi-orbit-spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes pi-orbit-rev {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(-360deg); }
                }
                @keyframes pi-orb-drift-a {
                    0% { transform: translate3d(-6%, -4%, 0) scale(0.95); }
                    100% { transform: translate3d(6%, 4%, 0) scale(1.08); }
                }
                @keyframes pi-orb-drift-b {
                    0% { transform: translate3d(7%, 5%, 0) scale(1.05); }
                    100% { transform: translate3d(-5%, -4%, 0) scale(0.94); }
                }
                .pi-sheen-pass { animation: pi-sheen-pass 1.15s cubic-bezier(0.22, 1, 0.36, 1) 1.02s 1 both; }
                .pi-orbit-spin { animation: pi-orbit-spin 18s linear infinite; }
                .pi-orbit-rev { animation: pi-orbit-rev 5.4s linear infinite; }
                .pi-orb-a { animation: pi-orb-drift-a 3.4s ease-in-out infinite alternate; }
                .pi-orb-b { animation: pi-orb-drift-b 3.8s ease-in-out infinite alternate; }
                @media (prefers-reduced-motion: reduce) {
                    .pi-sheen-pass, .pi-orbit-spin, .pi-orbit-rev, .pi-orb-a, .pi-orb-b { animation: none !important; }
                }
            `}</style>

            <div
                role="presentation"
                aria-label="Portfolio Introduction"
                className="fixed inset-0 z-[9999] overflow-hidden select-none"
                style={{ pointerEvents: phase === 'exit' ? 'none' : 'auto' }}
            >
                {/* Dual Split-Curtain Exit Panels */}
                <motion.div
                    initial={{ y: '0%' }}
                    animate={{ y: phase === 'exit' ? '-100%' : '0%' }}
                    transition={{ duration: prefersReduced ? 0.2 : 0.78, ease: EASE_CURTAIN }}
                    className="absolute inset-x-0 top-0 h-1/2 will-change-transform"
                    style={{
                        backgroundColor: palette.bg,
                        backgroundImage: palette.grid,
                        backgroundSize: palette.gridSize,
                        borderBottom: phase === 'exit' ? `1px solid ${palette.accent}` : 'none',
                        boxShadow: phase === 'exit' ? `0 6px 28px ${palette.seamGlow}` : 'none',
                    }}
                />
                <motion.div
                    initial={{ y: '0%' }}
                    animate={{ y: phase === 'exit' ? '100%' : '0%' }}
                    transition={{ duration: prefersReduced ? 0.2 : 0.78, ease: EASE_CURTAIN }}
                    className="absolute inset-x-0 bottom-0 h-1/2 will-change-transform"
                    style={{
                        backgroundColor: palette.bg,
                        backgroundImage: palette.grid,
                        backgroundSize: palette.gridSize,
                        borderTop: phase === 'exit' ? `1px solid ${palette.accent}` : 'none',
                        boxShadow: phase === 'exit' ? `0 -6px 28px ${palette.seamGlow}` : 'none',
                    }}
                />

                {/* Top Widescreen Studio Matte Bar */}
                <motion.div
                    initial={{ y: '-100%' }}
                    animate={{ y: phase === 'exit' ? '-100%' : '0%' }}
                    transition={{ duration: prefersReduced ? 0.2 : 0.56, ease: EASE_CURTAIN }}
                    className="absolute inset-x-0 top-0 h-[5.5vh] sm:h-[6.5vh] z-20 flex items-center px-5 sm:px-10 will-change-transform"
                    style={{ backgroundColor: palette.bar, borderBottom: `1px solid ${palette.hair}` }}
                >
                    <div
                        className="w-full flex items-center justify-between text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.24em]"
                        style={{ fontFamily: palette.fontMono, color: palette.barInk }}
                    >
                        <div className="flex items-center gap-2.5">
                            <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: palette.accent }}
                            />
                            <span>Portfolio · {currentYear}</span>
                        </div>

                        <span className="hidden sm:inline opacity-80">Bhagwan Gire</span>

                        <div className="flex items-center gap-2">
                            {audioEnabled && autoplayBlocked && (
                                <button
                                    type="button"
                                    onClick={unlockAudio}
                                    className="px-3 py-1 rounded-full border cursor-pointer transition-opacity hover:opacity-100 opacity-95"
                                    style={{
                                        borderColor: palette.accent,
                                        color: palette.accent,
                                        background: 'transparent',
                                    }}
                                >
                                    ♪ Enable Sound
                                </button>
                            )}
                            <button
                                type="button"
                                data-skip-intro="true"
                                onClick={() => triggerExit(false)}
                                className="px-3 py-1 rounded-full border cursor-pointer transition-opacity hover:opacity-100 opacity-75"
                                style={{
                                    borderColor: palette.barBtnBorder,
                                    color: palette.barBtnInk,
                                    background: 'transparent',
                                }}
                            >
                                Skip ↵
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Bottom Widescreen Studio Matte Bar */}
                <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: phase === 'exit' ? '100%' : '0%' }}
                    transition={{ duration: prefersReduced ? 0.2 : 0.56, ease: EASE_CURTAIN }}
                    className="absolute inset-x-0 bottom-0 h-[5.5vh] sm:h-[6.5vh] z-20 flex items-center px-5 sm:px-10 will-change-transform"
                    style={{ backgroundColor: palette.bar, borderTop: `1px solid ${palette.hair}` }}
                >
                    <div
                        className="w-full flex items-center justify-between gap-4 text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.22em]"
                        style={{ fontFamily: palette.fontMono, color: palette.barInk }}
                    >
                        <span ref={timeRef} className="tabular-nums w-16">00:00:00</span>

                        <div
                            className="flex-1 max-w-md h-[1.5px] rounded-full overflow-hidden"
                            style={{ backgroundColor: palette.trackBg }}
                        >
                            <div
                                ref={barRef}
                                className="h-full w-full origin-left will-change-transform"
                                style={{
                                    transform: 'scaleX(0)',
                                    background: `linear-gradient(90deg, ${palette.accent}, ${palette.accent2})`,
                                }}
                            />
                        </div>

                        <span className="font-semibold tracking-[0.2em] text-right" style={{ color: palette.accent }}>
                            {audioEnabled && !autoplayBlocked ? 'ATMOS · 2.39:1' : '2.39:1'}
                        </span>
                    </div>
                </motion.div>

                {/* Main Broadcast Stage (zero blur filters, 100% GPU composited) */}
                <motion.div
                    initial={{ opacity: 1, scale: 1 }}
                    animate={{
                        opacity: phase === 'exit' ? 0 : 1,
                        scale: phase === 'exit' ? 1.09 : 1,
                    }}
                    transition={{ duration: 0.42, ease: EASE_HERO }}
                    className="absolute inset-0 flex flex-col items-center justify-center px-6 py-[8vh] will-change-transform"
                >
                    {/* Soft Dual Atmospheric Gradient Orbs (zero CSS blur pass) */}
                    <div
                        aria-hidden="true"
                        className="pi-orb-a pointer-events-none absolute w-[76vw] h-[76vw] max-w-[820px] max-h-[820px] rounded-full will-change-transform"
                        style={{
                            background: `radial-gradient(circle at 42% 45%, ${palette.accentSoft} 0%, transparent 62%)`,
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="pi-orb-b pointer-events-none absolute w-[68vw] h-[68vw] max-w-[720px] max-h-[720px] rounded-full will-change-transform"
                        style={{
                            background: `radial-gradient(circle at 58% 55%, ${palette.accent2Soft} 0%, transparent 62%)`,
                        }}
                    />

                    {/* Subtle Concentric Opening Pulse Rings */}
                    <motion.div
                        aria-hidden="true"
                        initial={{ scale: 0.25, opacity: 0.5 }}
                        animate={{ scale: 2.35, opacity: 0 }}
                        transition={{ duration: 1.55, delay: 0.08, ease: EASE_HERO }}
                        className="pointer-events-none absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border will-change-transform"
                        style={{ borderColor: palette.accent }}
                    />
                    <motion.div
                        aria-hidden="true"
                        initial={{ scale: 0.25, opacity: 0.32 }}
                        animate={{ scale: 2.9, opacity: 0 }}
                        transition={{ duration: 1.85, delay: 0.22, ease: EASE_HERO }}
                        className="pointer-events-none absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border will-change-transform"
                        style={{ borderColor: palette.hair }}
                    />

                    {/* Aperture Horizon Ignition Beam */}
                    <motion.div
                        aria-hidden="true"
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: [0, 1, 1], opacity: [0, 0.95, 0] }}
                        transition={{ duration: 0.95, times: [0, 0.36, 1], ease: EASE_HERO }}
                        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] origin-center will-change-transform"
                        style={{ background: palette.beam }}
                    />

                    {/* Corner Registration Ticks */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 sm:inset-x-12 inset-y-[9.5vh] hidden sm:block opacity-80">
                        <span className="absolute top-0 left-0 w-5 h-5 border-t border-l" style={{ borderColor: palette.hair }} />
                        <span className="absolute top-0 right-0 w-5 h-5 border-t border-r" style={{ borderColor: palette.hair }} />
                        <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l" style={{ borderColor: palette.hair }} />
                        <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r" style={{ borderColor: palette.hair }} />
                    </div>

                    {/* Centerpiece Hero Reveal */}
                    <div className="relative z-10 flex flex-col items-center text-center gap-4 sm:gap-6 max-w-5xl w-full">
                        {/* Spaced Studio Eyebrow */}
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.16, ease: EASE_HERO }}
                            className="flex items-center gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.4em] font-medium"
                            style={{ fontFamily: palette.fontMono, color: palette.accent }}
                        >
                            <span className="w-6 h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
                            <span>Presenting</span>
                            <span className="w-6 h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
                        </motion.div>

                        {/* Sculptural Animated Emblem Crest */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.72 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.78, delay: 0.1, ease: EASE_HERO }}
                            className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center will-change-transform"
                        >
                            {/* Outer Reticle Ring (slow CSS GPU spin) */}
                            <svg
                                viewBox="0 0 112 112"
                                className="pi-orbit-spin absolute inset-0 w-full h-full will-change-transform"
                                aria-hidden="true"
                            >
                                <motion.circle
                                    cx="56"
                                    cy="56"
                                    r={OUTER_RADIUS}
                                    fill="none"
                                    stroke={palette.hair}
                                    strokeWidth="1"
                                    strokeDasharray="10 8"
                                    initial={{ strokeDashoffset: OUTER_CIRCUMFERENCE * 0.4, opacity: 0 }}
                                    animate={{ strokeDashoffset: 0, opacity: 1 }}
                                    transition={{ duration: 1.0, delay: 0.08, ease: EASE_HERO }}
                                />
                            </svg>

                            {/* Active Progress Ring (rAF DOM ref driven) */}
                            <svg viewBox="0 0 112 112" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
                                <circle
                                    cx="56"
                                    cy="56"
                                    r={RING_RADIUS}
                                    fill="none"
                                    stroke={palette.hair}
                                    strokeWidth="1.2"
                                />
                                <circle
                                    ref={ringRef}
                                    cx="56"
                                    cy="56"
                                    r={RING_RADIUS}
                                    fill="none"
                                    stroke={palette.accent}
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeDasharray={RING_CIRCUMFERENCE}
                                    strokeDashoffset={RING_CIRCUMFERENCE}
                                />
                            </svg>

                            {/* Inner Subtle Diamond Frame */}
                            <motion.span
                                aria-hidden="true"
                                initial={{ scale: 0.5, rotate: 45, opacity: 0 }}
                                animate={{ scale: 1, rotate: 45, opacity: 1 }}
                                transition={{ duration: 0.72, delay: 0.22, ease: EASE_HERO }}
                                className="w-12 h-12 sm:w-14 sm:h-14 border will-change-transform"
                                style={{ borderColor: palette.hair }}
                            />

                            {/* Orbiting Accent Spark */}
                            <div aria-hidden="true" className="pi-orbit-rev absolute inset-1.5 will-change-transform">
                                <span
                                    className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
                                    style={{
                                        background: `radial-gradient(circle, #ffffff 0%, ${palette.accent2} 55%, transparent 100%)`,
                                    }}
                                />
                            </div>

                            {/* Center Monogram */}
                            <span
                                className="absolute text-xl sm:text-2xl font-extrabold tracking-[0.14em]"
                                style={{ fontFamily: palette.fontDisplay, color: palette.ink }}
                            >
                                BG
                            </span>
                        </motion.div>

                        {/* Oversized Title Card + Metallic Sheen Glint */}
                        <div className="relative overflow-hidden py-1 px-3">
                            <motion.h1
                                initial={{ scale: 1.08 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 1.05, delay: 0.24, ease: EASE_HERO }}
                                className="text-[2.6rem] sm:text-7xl lg:text-[5.6rem] font-black leading-[1.02] tracking-[0.07em] flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-7 will-change-transform"
                                style={{ fontFamily: palette.fontDisplay, color: palette.ink }}
                            >
                                <span className="overflow-hidden inline-block py-1">
                                    <motion.span
                                        initial={{ y: '110%', opacity: 0 }}
                                        animate={{ y: '0%', opacity: 1 }}
                                        transition={{ duration: 0.82, delay: 0.28, ease: EASE_HERO }}
                                        className="inline-block will-change-transform"
                                    >
                                        BHAGWAN
                                    </motion.span>
                                </span>
                                <span className="overflow-hidden inline-block py-1">
                                    <motion.span
                                        initial={{ y: '110%', opacity: 0 }}
                                        animate={{ y: '0%', opacity: 1 }}
                                        transition={{ duration: 0.82, delay: 0.42, ease: EASE_HERO }}
                                        className="inline-block will-change-transform"
                                        style={{
                                            background: `linear-gradient(108deg, ${palette.accent} 0%, ${palette.accent2} 100%)`,
                                            WebkitBackgroundClip: 'text',
                                            backgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            color: 'transparent',
                                        }}
                                    >
                                        GIRE
                                    </motion.span>
                                </span>
                            </motion.h1>

                            {/* GPU-Pure Specular Sheen Sweep */}
                            <div
                                aria-hidden="true"
                                className="pi-sheen-pass pointer-events-none absolute inset-y-0 left-0 w-1/3 will-change-transform"
                                style={{ background: palette.sheen, mixBlendMode: layout === 'Layout8' ? 'normal' : 'screen' }}
                            />
                        </div>

                        {/* Precision Energy Rule with Diamond End-Caps */}
                        <div className="flex items-center justify-center gap-2 w-48 sm:w-80">
                            <motion.span
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.45, delay: 0.68, ease: EASE_HERO }}
                                className="w-1.5 h-1.5 rotate-45 shrink-0"
                                style={{ backgroundColor: palette.accent }}
                            />
                            <motion.div
                                initial={{ scaleX: 0, opacity: 0 }}
                                animate={{ scaleX: 1, opacity: 1 }}
                                transition={{ duration: 0.85, delay: 0.56, ease: EASE_HERO }}
                                className="flex-1 h-[1px] origin-center will-change-transform"
                                style={{ background: palette.divider }}
                            />
                            <motion.span
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.45, delay: 0.68, ease: EASE_HERO }}
                                className="w-1.5 h-1.5 rotate-45 shrink-0"
                                style={{ backgroundColor: palette.accent2 }}
                            />
                        </div>

                        {/* Two-Beat Subtitle Crossfade */}
                        <div className="h-7 overflow-hidden flex items-center justify-center">
                            <AnimatePresence mode="wait">
                                <motion.p
                                    key={INTRO_CHAPTERS[chapterIdx].key}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -12 }}
                                    transition={{ duration: 0.34, ease: EASE_HERO }}
                                    className="text-sm sm:text-lg italic tracking-[0.06em]"
                                    style={{ fontFamily: palette.fontSerif, color: palette.muted }}
                                >
                                    {INTRO_CHAPTERS[chapterIdx].label}
                                </motion.p>
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.div>
            </div>
        </>
    );
};

export default PortfolioIntro;
