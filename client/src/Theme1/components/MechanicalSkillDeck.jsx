/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { Sliders, Zap } from 'lucide-react';
import { A3_MECH_KEYS } from '../data/portfolioData';

const SKILL_GROUPS = ['All', 'Frontend', 'Backend', 'Database', 'Mobile', 'Security'];

/**
 * Interactive Skills Keyboard + Live Canvas Waveform Monitor:
 * - 15 tactile mechanical keys covering JavaScript, React, Node.js, Bootstrap,
 *   Tailwind CSS, REST API, Authentication, Authorization, PostgreSQL, MySQL, MongoDB, etc.
 */
const MechanicalSkillDeck = ({ isDark }) => {
    const [activeKey, setActiveKey] = useState(A3_MECH_KEYS[0]);
    const [filterGroup, setFilterGroup] = useState('All');
    const [pulseBoost, setPulseBoost] = useState(1.2);
    const canvasRef = useRef(null);

    const handleKeyTrigger = (item) => {
        setActiveKey(item);
        setPulseBoost(2.4);
        window.setTimeout(() => setPulseBoost(1.0), 340);
    };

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

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            width = rect.width || 480;
            height = rect.height || 80;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const renderWave = (time) => {
            ctx.clearRect(0, 0, width, height);
            const t = prefersReduced ? 0 : time * 0.004;
            const mid = height * 0.5;
            const amp = height * 0.23 * pulseBoost;
            const freq = activeKey.freq || 1.5;

            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,20,22,0.08)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, mid);
            ctx.lineTo(width, mid);
            ctx.stroke();

            const grad = ctx.createLinearGradient(0, 0, width, 0);
            grad.addColorStop(0, '#ff4d00');
            grad.addColorStop(0.5, '#ff9500');
            grad.addColorStop(1, '#ff4d00');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let x = 0; x <= width; x += 3) {
                const norm = x / width;
                const envelope = Math.sin(norm * Math.PI);
                const y =
                    mid +
                    Math.sin(norm * Math.PI * 4 * freq + t) * amp * envelope +
                    Math.cos(norm * Math.PI * 7 * freq - t * 1.4) * (amp * 0.35) * envelope;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            if (!prefersReduced) {
                rafId = window.requestAnimationFrame(renderWave);
            }
        };

        resize();
        rafId = window.requestAnimationFrame(renderWave);
        window.addEventListener('resize', resize);
        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
        };
    }, [activeKey, isDark, pulseBoost]);

    return (
        <div className="a3-chassis rounded-[28px] p-5 sm:p-7 space-y-5">
            {/* Header + Category Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <Sliders size={15} style={{ color: 'var(--a3-accent)' }} />
                    <span className="a3-mono text-xs font-bold uppercase tracking-[0.16em]">
                        My Technical Skills
                    </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {SKILL_GROUPS.map((grp) => {
                        const active = filterGroup === grp;
                        return (
                            <button
                                key={grp}
                                type="button"
                                onClick={() => setFilterGroup(grp)}
                                className="a3-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full border cursor-pointer transition-colors"
                                style={{
                                    borderColor: active ? 'var(--a3-accent)' : 'var(--a3-hair)',
                                    background: active ? 'var(--a3-accent)' : 'transparent',
                                    color: active ? '#ffffff' : 'var(--a3-ink-soft)',
                                }}
                            >
                                {grp}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Active Skill Preview Screen */}
            <div
                className="rounded-2xl border p-4 sm:p-5 space-y-3"
                style={{
                    borderColor: 'var(--a3-hair)',
                    background: isDark ? '#0b0b0e' : '#f4f0e8',
                }}
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Zap size={13} style={{ color: 'var(--a3-accent)' }} />
                        <span className="a3-display text-lg sm:text-xl font-bold">
                            {activeKey.name}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 a3-mono text-[10px]">
                        <span
                            className="px-2 py-0.5 rounded border"
                            style={{
                                borderColor: 'var(--a3-hair)',
                                color: 'var(--a3-accent)',
                            }}
                        >
                            {activeKey.group}
                        </span>
                        <span className="opacity-65">{activeKey.level}</span>
                    </div>
                </div>

                <div className="h-16 sm:h-20 w-full rounded-xl overflow-hidden border" style={{ borderColor: 'var(--a3-hair)' }}>
                    <canvas ref={canvasRef} className="w-full h-full block" />
                </div>

                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--a3-ink-soft)' }}>
                    {activeKey.note}
                </p>
            </div>

            {/* 15 Responsive Tactile Skill Keys */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2.5">
                {A3_MECH_KEYS.map((item) => {
                    const isSelected = activeKey.code === item.code;
                    const dimmed = filterGroup !== 'All' && item.group !== filterGroup;
                    return (
                        <button
                            key={item.code}
                            type="button"
                            onClick={() => handleKeyTrigger(item)}
                            className={`a3-mech-key p-2.5 text-left flex flex-col justify-between min-h-[70px] ${
                                isSelected ? 'is-pressed' : ''
                            } ${dimmed ? 'opacity-35' : 'opacity-100'}`}
                        >
                            <div className="flex items-center justify-between w-full">
                                <span className="a3-mono text-[10px] opacity-55">
                                    {item.code}
                                </span>
                                <span
                                    className="w-2 h-2 rounded-full transition-colors"
                                    style={{
                                        background: isSelected
                                            ? 'var(--a3-accent)'
                                            : isDark
                                            ? 'rgba(255,255,255,0.16)'
                                            : 'rgba(20,20,22,0.16)',
                                        boxShadow: isSelected ? '0 0 8px var(--a3-accent)' : 'none',
                                    }}
                                />
                            </div>
                            <div>
                                <div className="a3-display text-xs sm:text-sm font-bold leading-tight truncate">
                                    {item.name}
                                </div>
                                <div className="a3-mono text-[9px] uppercase tracking-wider opacity-55 mt-0.5 truncate">
                                    {item.group}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default MechanicalSkillDeck;
