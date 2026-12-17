/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import { Briefcase, GraduationCap, Layers, Code2 } from 'lucide-react';

/**
 * Expanded Cards Rail (Thinking Gods "Expanded Cards" reference):
 * Hovering or clicking a panel widens it into a detailed card while sliding neighbors smoothly,
 * with mobile accordion support so it stays crisp at every width.
 */
const ExpandedHighlightCards = ({ eduData = [], isDark }) => {
    const [activeIdx, setActiveIdx] = useState(0);

    const panels = useMemo(() => {
        const primaryEdu =
            Array.isArray(eduData) && eduData.length > 0
                ? eduData[0]
                : {
                      degree: 'B.Sc. Computer Science',
                      major: 'Computer Science',
                      institute: 'Dr. Babasaheb Ambedkar Marathwada University (BAMU)',
                      year: 'Graduate',
                  };

        return [
            {
                id: '01',
                label: 'Internship',
                title: '5 Months Internship',
                sub: 'Devata Tech Pvt. Ltd., Aurangabad',
                description:
                    'Worked as a Full-Stack Developer Intern building React & Bootstrap/Tailwind interfaces, REST APIs, and database integrations.',
                tags: ['JavaScript', 'React', 'Node.js', 'REST API'],
                icon: Briefcase,
                accent: '#ff4d00',
            },
            {
                id: '02',
                label: 'Freelance',
                title: '5 Freelance Projects',
                sub: 'Independent Client & Product Builds',
                description:
                    'Completed 5 independent freelance projects — full-stack websites, React Native mobile apps, admin dashboards, and login APIs.',
                tags: ['Full-Stack', 'React Native', 'Expo', 'MongoDB'],
                icon: Layers,
                accent: '#fc4778',
            },
            {
                id: '03',
                label: 'Education',
                title: primaryEdu.degree || 'B.Sc. Computer Science',
                sub: `${primaryEdu.institute || 'Dr. BAMU'} · ${primaryEdu.year || 'Graduate'}`,
                description:
                    'Strong foundation in programming, data structures, relational databases (PostgreSQL, MySQL), and software engineering.',
                tags: ['PostgreSQL', 'MySQL', 'Data Structures'],
                icon: GraduationCap,
                accent: '#38bdf8',
            },
            {
                id: '04',
                label: 'Security & APIs',
                title: 'Auth & Backend Systems',
                sub: 'Authentication · Authorization · Storage',
                description:
                    'Experienced with JWT tokens, cookie & Bearer login flows, password reset emails, role protection, and cloud deployments.',
                tags: ['Authentication', 'Authorization', 'Express.js'],
                icon: Code2,
                accent: '#10b981',
            },
        ];
    }, [eduData]);

    return (
        <div className="w-full space-y-4">
            {/* Desktop Expanded Sliver Rail */}
            <div className="hidden lg:flex gap-3 h-[280px]">
                {panels.map((panel, idx) => {
                    const isOpen = activeIdx === idx;
                    const Icon = panel.icon;
                    return (
                        <div
                            key={panel.id}
                            onMouseEnter={() => setActiveIdx(idx)}
                            onClick={() => setActiveIdx(idx)}
                            className="a3-chassis rounded-[24px] overflow-hidden cursor-pointer flex flex-col justify-between p-5 relative"
                            style={{
                                flex: isOpen ? '3.1 1 0%' : '1 1 0%',
                                transition: 'flex 0.48s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease',
                                borderColor: isOpen ? panel.accent : 'var(--a3-hair)',
                                background: isOpen
                                    ? isDark
                                        ? '#141928'
                                        : '#ffffff'
                                    : undefined,
                            }}
                        >
                            {/* Top Icon & Index */}
                            <div className="flex items-center justify-between gap-2">
                                <span
                                    className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0"
                                    style={{
                                        borderColor: isOpen ? panel.accent : 'var(--a3-hair)',
                                        color: panel.accent,
                                        background: `${panel.accent}14`,
                                    }}
                                >
                                    <Icon size={17} />
                                </span>
                                <span className="a3-mono text-[11px] opacity-55 shrink-0">
                                    {panel.id}
                                </span>
                            </div>

                            {/* Title & Fixed-Width Reveal Content (prevents jarring text rewrap) */}
                            <div className="space-y-2 mt-4">
                                <div
                                    className="a3-mono text-[10px] uppercase tracking-[0.18em]"
                                    style={{ color: panel.accent }}
                                >
                                    {panel.label}
                                </div>
                                <h3 className="a3-display text-lg xl:text-xl font-bold leading-snug">
                                    {panel.title}
                                </h3>

                                {isOpen && (
                                    <div className="w-[330px] max-w-full space-y-2.5 pt-1">
                                        <div className="a3-mono text-[11px] opacity-75 truncate">
                                            {panel.sub}
                                        </div>
                                        <p
                                            className="text-xs leading-relaxed"
                                            style={{ color: 'var(--a3-ink-soft)' }}
                                        >
                                            {panel.description}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {panel.tags.map((t) => (
                                                <span
                                                    key={t}
                                                    className="a3-mono text-[10px] px-2 py-0.5 rounded-full border"
                                                    style={{
                                                        borderColor: 'var(--a3-hair)',
                                                        color: 'var(--a3-ink-soft)',
                                                    }}
                                                >
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {!isOpen && (
                                <span className="a3-mono text-[10px] opacity-50">
                                    Hover to expand →
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Mobile & Tablet Clean Interactive Stack */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 lg:hidden">
                {panels.map((panel, idx) => {
                    const isOpen = activeIdx === idx;
                    const Icon = panel.icon;
                    return (
                        <button
                            key={panel.id}
                            type="button"
                            onClick={() => setActiveIdx(idx)}
                            className="a3-chassis rounded-2xl p-4 sm:p-5 text-left space-y-2.5 transition-all cursor-pointer"
                            style={{
                                borderColor: isOpen ? panel.accent : 'var(--a3-hair)',
                            }}
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className="inline-flex items-center gap-1.5 a3-mono text-[10px] uppercase tracking-wider"
                                    style={{ color: panel.accent }}
                                >
                                    <Icon size={13} />
                                    {panel.label}
                                </span>
                                <span className="a3-mono text-[10px] opacity-50">{panel.id}</span>
                            </div>

                            <h3 className="a3-display text-base sm:text-lg font-bold">
                                {panel.title}
                            </h3>
                            <div className="a3-mono text-[11px] opacity-70">{panel.sub}</div>
                            <p className="text-xs leading-relaxed" style={{ color: 'var(--a3-ink-soft)' }}>
                                {panel.description}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* Additional Live Education History Rows if backend returns multiple degrees */}
            {Array.isArray(eduData) && eduData.length > 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {eduData.slice(1).map((edu, i) => (
                        <div
                            key={edu._id || i}
                            className="a3-chassis rounded-2xl p-4 flex items-center justify-between gap-3"
                        >
                            <div>
                                <div className="a3-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--a3-accent-3)' }}>
                                    {edu.year}
                                </div>
                                <div className="a3-display text-sm font-bold">{edu.degree}</div>
                                <div className="text-xs opacity-70">{edu.institute}</div>
                            </div>
                            <GraduationCap size={18} className="opacity-45 shrink-0" />
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
};

export default ExpandedHighlightCards;
