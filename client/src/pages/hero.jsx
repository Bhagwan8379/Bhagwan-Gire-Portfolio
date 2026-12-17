/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Code2, Sparkles } from 'lucide-react';
import '../Theme1/Theme1.css';
import MeshFlowCanvas from '../Theme1/components/MeshFlowCanvas';
import FocusRevealHeadline from '../Theme1/components/FocusRevealHeadline';
import HolographicPassCard from '../Theme1/components/HolographicPassCard';
import { A3_PROFILE } from '../Theme1/data/portfolioData';

const SOCIAL_ICONS = {
    GitHub: Github,
    LinkedIn: Linkedin,
    LeetCode: Code2,
};

const Hero = ({ isDark }) => {
    const modeAttr = isDark ? 'dark' : 'light';

    const scrollTo = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section
            id="home"
            data-a3-mode={modeAttr}
            className="a3-root a3-section-clip relative min-h-screen flex flex-col justify-center pt-24 sm:pt-28 pb-14 px-4 sm:px-6 lg:px-8"
        >
            {/* Interactive Thinking Gods Mesh Flow Background */}
            <MeshFlowCanvas isDark={isDark} />

            {/* Soft Drifting Noir/Studio Glow Orbs */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 w-[380px] h-[380px] rounded-full blur-[120px] opacity-35 a3-mesh-orb"
                style={{
                    background: 'radial-gradient(circle, rgba(255,77,0,0.42), transparent 70%)',
                }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-10 -right-24 w-[360px] h-[360px] rounded-full blur-[120px] opacity-25 a3-mesh-orb"
                style={{
                    background: 'radial-gradient(circle, rgba(56,189,248,0.38), transparent 70%)',
                }}
            />

            <div className="relative z-10 max-w-7xl mx-auto w-full">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                    {/* Left Column: Focus Reveal Typography + Glow Ring Actions + Metrics */}
                    <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border a3-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em]"
                            style={{
                                borderColor: 'var(--a3-hair)',
                                background: isDark ? 'rgba(18,22,34,0.8)' : 'rgba(255,255,255,0.88)',
                            }}
                        >
                            <Sparkles size={12} style={{ color: 'var(--a3-accent)' }} />
                            <span>Open for Opportunities · {A3_PROFILE.city}</span>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.06 }}
                        >
                            <h1 className="a3-display text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.1]">
                                Building{' '}
                                <FocusRevealHeadline words={['Websites', 'Mobile Apps', 'REST APIs', 'Clean UIs']} />{' '}
                                <span className="block mt-1">That Feel Effortless.</span>
                            </h1>
                        </motion.div>

                        <motion.p
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.14 }}
                            className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base leading-relaxed"
                            style={{ color: 'var(--a3-ink-soft)' }}
                        >
                            Hi, I&apos;m{' '}
                            <strong style={{ color: 'var(--a3-ink)' }}>{A3_PROFILE.name}</strong> — a
                            Full-Stack &amp; Mobile Developer with{' '}
                            <strong style={{ color: 'var(--a3-ink)' }}>5 Months</strong> of internship
                            experience at{' '}
                            <strong style={{ color: 'var(--a3-ink)' }}>
                                Devata Tech Pvt. Ltd., Aurangabad
                            </strong>
                            , plus{' '}
                            <strong style={{ color: 'var(--a3-ink)' }}>5 freelance projects</strong>{' '}
                            built independently.
                        </motion.p>

                        {/* Glow Ring Button + Chrome Contact + Social Keys */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, delay: 0.22 }}
                            className="flex flex-wrap items-center justify-center lg:justify-start gap-3"
                        >
                            <button
                                type="button"
                                onClick={() => scrollTo('projects')}
                                className="tg-glow-btn"
                            >
                                <span className="tg-glow-disc">
                                    <span className="tg-glow-disc-inner">
                                        <ArrowDown size={15} />
                                    </span>
                                </span>
                                <span>View My Projects</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => scrollTo('contact')}
                                className="a3-chrome-btn"
                            >
                                <span>Contact Me</span>
                                <ArrowUpRight size={14} />
                            </button>

                            <div className="flex items-center gap-2">
                                {A3_PROFILE.socials.map((soc) => {
                                    const Icon = SOCIAL_ICONS[soc.label] || Code2;
                                    return (
                                        <a
                                            key={soc.label}
                                            href={soc.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={soc.label}
                                            title={soc.label}
                                            className="a3-mech-key w-10 h-10 rounded-full flex items-center justify-center"
                                        >
                                            <Icon size={16} />
                                        </a>
                                    );
                                })}
                            </div>
                        </motion.div>

                        {/* Compact Mobile Preview Strip below CTA */}
                        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto lg:hidden pt-2">
                            <div className="a3-chassis rounded-2xl p-2 space-y-1">
                                <div className="rounded-xl overflow-hidden border h-24" style={{ borderColor: 'var(--a3-hair)' }}>
                                    <img src={A3_PROFILE.mockups.desktop} alt="Web Dashboard preview" className="w-full h-full object-cover" />
                                </div>
                                <div className="a3-mono text-[9px] text-center opacity-75">Web App</div>
                            </div>
                            <div className="a3-chassis rounded-2xl p-2 space-y-1">
                                <div className="rounded-xl overflow-hidden border h-24" style={{ borderColor: 'var(--a3-hair)' }}>
                                    <img src={A3_PROFILE.mockups.mobile} alt="Mobile App preview" className="w-full h-full object-cover" />
                                </div>
                                <div className="a3-mono text-[9px] text-center opacity-75">Mobile App</div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Interactive 3D Flippable Developer Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-5"
                    >
                        <HolographicPassCard isDark={isDark} />
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
