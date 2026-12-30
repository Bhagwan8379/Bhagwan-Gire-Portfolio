/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sun,
    Moon,
    Menu,
    X,
    Palette,
    ArrowUpRight,
    Disc,
    Check,
    ChevronDown,
    Command,
} from 'lucide-react';
import '../Theme1/Theme1.css';
import CommandPalette from '../Theme1/components/CommandPalette';
import { useResumeUrl } from '../utils/useResumeUrl';

const A3_NAV_ITEMS = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
];

const EDITIONS = [
    { id: 'Layout1', label: 'Motion Studio ✦', tag: 'Light & Dark' },
    { id: 'Layout6', label: 'Obsidian Codex', tag: 'Dark Gold' },
    { id: 'Layout7', label: 'Ink Portfolio ✦', tag: 'Paper & Nib' },
    { id: 'Layout8', label: 'Editorial Studio', tag: 'Clean Light' },
];

const Navbar = ({ layout = 'Layout1', isDark, setIsDark, LayoutChanage, enabledThemes }) => {
    const availableEditions = Array.isArray(enabledThemes) && enabledThemes.length > 0
        ? EDITIONS.filter((ed) => enabledThemes.includes(ed.id))
        : EDITIONS;
    const [activeTab, setActiveTab] = useState('home');
    const [scrollProgress, setScrollProgress] = useState(0);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [themeOpen, setThemeOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const desktopThemeRef = useRef(null);
    const mobileThemeRef = useRef(null);
    const modeAttr = isDark ? 'dark' : 'light';
    const currentLayout = layout || 'Layout1';
    const resumeUrl = useResumeUrl();

    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY;
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(total > 0 ? Math.min(1, Math.max(0, y / total)) : 0);

            const distances = A3_NAV_ITEMS.map((item) => {
                const el = document.getElementById(item.id);
                if (!el) return { id: item.id, dist: Infinity };
                return { id: item.id, dist: Math.abs(el.getBoundingClientRect().top - 140) };
            });
            distances.sort((a, b) => a.dist - b.dist);
            if (distances[0]) setActiveTab(distances[0].id);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const onShortcut = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setPaletteOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', onShortcut);
        return () => window.removeEventListener('keydown', onShortcut);
    }, []);

    useEffect(() => {
        if (!themeOpen) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') setThemeOpen(false);
        };
        const onOutsideClick = (e) => {
            const inDesktop = desktopThemeRef.current?.contains(e.target);
            const inMobile = mobileThemeRef.current?.contains(e.target);
            if (!inDesktop && !inMobile) setThemeOpen(false);
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('pointerdown', onOutsideClick);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pointerdown', onOutsideClick);
        };
    }, [themeOpen]);

    const jumpTo = (id) => {
        setMobileOpen(false);
        setThemeOpen(false);
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleSelectTheme = (id) => {
        LayoutChanage?.(id);
        setThemeOpen(false);
        setMobileOpen(false);
    };

    const renderCompactThemeMenu = () => (
        <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full mt-2 w-52 rounded-2xl p-1.5 border shadow-2xl z-[90]"
            style={{
                background: isDark ? '#121622' : '#ffffff',
                borderColor: 'var(--a3-hair)',
                boxShadow: '0 18px 40px rgba(0, 0, 0, 0.28)',
            }}
        >
            <div className="px-2.5 py-1 a3-mono text-[9px] uppercase tracking-[0.18em] opacity-55">
                Themes
            </div>
            <div className="space-y-0.5">
                {availableEditions.map((ed) => {
                    const active = currentLayout === ed.id;
                    return (
                        <button
                            key={ed.id}
                            type="button"
                            onClick={() => handleSelectTheme(ed.id)}
                            className="w-full px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                            style={{
                                background: active
                                    ? isDark
                                        ? 'rgba(255,77,0,0.16)'
                                        : 'rgba(230,68,0,0.11)'
                                    : 'transparent',
                            }}
                        >
                            <div className="min-w-0">
                                <div
                                    className="a3-display text-xs font-bold truncate"
                                    style={{
                                        color: active ? 'var(--a3-accent)' : 'var(--a3-ink)',
                                    }}
                                >
                                    {ed.label}
                                </div>
                                <div
                                    className="a3-mono text-[9px] truncate"
                                    style={{ color: 'var(--a3-ink-soft)' }}
                                >
                                    {ed.tag}
                                </div>
                            </div>
                            {active && (
                                <Check
                                    size={13}
                                    className="shrink-0"
                                    style={{ color: 'var(--a3-accent)' }}
                                />
                            )}
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );

    return (
        <>
            <header
                data-a3-mode={modeAttr}
                className="a3-root fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none"
                style={{ backgroundColor: 'transparent' }}
            >
                <div className="max-w-7xl mx-auto pointer-events-auto">
                    <div className="relative a3-chassis rounded-full px-3 sm:px-5 min-h-[58px] py-1.5 flex items-center justify-between gap-2 sm:gap-3">
                        {/* Left Brand Logo */}
                        <button
                            type="button"
                            onClick={() => jumpTo('home')}
                            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group shrink-0"
                        >
                            <span
                                className="w-8 h-8 rounded-full flex items-center justify-center border shrink-0"
                                style={{
                                    borderColor: 'var(--a3-hair-hot)',
                                    color: 'var(--a3-accent)',
                                }}
                            >
                                <Disc
                                    size={16}
                                    className="group-hover:rotate-90 transition-transform duration-500"
                                />
                            </span>
                            <div className="text-left leading-none">
                                <div className="a3-display text-xs sm:text-sm font-extrabold tracking-tight">
                                    BHAGWAN<span style={{ color: 'var(--a3-accent)' }}>.DEV</span>
                                </div>
                                <div className="a3-mono text-[9px] uppercase tracking-[0.14em] opacity-60 hidden sm:block mt-0.5">
                                    Full-Stack Developer
                                </div>
                            </div>
                        </button>

                        {/* Center Navigation Pills */}
                        <nav
                            className="hidden lg:flex items-center gap-1 p-1 rounded-full border"
                            style={{ borderColor: 'var(--a3-hair)' }}
                        >
                            {A3_NAV_ITEMS.map((item) => {
                                const active = activeTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => jumpTo(item.id)}
                                        className="relative px-4 py-1.5 rounded-full a3-mono text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                                        style={{
                                            color: active ? '#ffffff' : 'var(--a3-ink-soft)',
                                        }}
                                    >
                                        {active && (
                                            <motion.span
                                                layoutId="a3NavCapsule"
                                                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                                                className="absolute inset-0 rounded-full -z-10"
                                                style={{ background: 'var(--a3-accent)' }}
                                            />
                                        )}
                                        {item.label}
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Desktop Right Actions */}
                        <div className="hidden md:flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => setPaletteOpen(true)}
                                title="Quick Search (Ctrl+K)"
                                className="a3-mech-key px-2.5 py-1.5 flex items-center gap-1 a3-mono text-[11px]"
                            >
                                <Command size={11} />
                                <span>K</span>
                            </button>

                            {availableEditions.length > 1 && (
                                <div ref={desktopThemeRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setThemeOpen((prev) => !prev)}
                                        aria-expanded={themeOpen}
                                        className="a3-chrome-btn !py-1.5 !px-3.5"
                                    >
                                        <Palette size={13} style={{ color: 'var(--a3-accent)' }} />
                                        <span>Themes</span>
                                        <ChevronDown
                                            size={12}
                                            className={`transition-transform duration-200 ${
                                                themeOpen ? 'rotate-180' : ''
                                            }`}
                                        />
                                    </button>

                                    <AnimatePresence>
                                        {themeOpen && renderCompactThemeMenu()}
                                    </AnimatePresence>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => setIsDark(!isDark)}
                                aria-label="Toggle dark or light mode"
                                className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
                                style={{
                                    borderColor: 'var(--a3-hair)',
                                    color: isDark ? '#fbbf24' : 'var(--a3-ink)',
                                }}
                            >
                                {isDark ? <Sun size={15} /> : <Moon size={15} />}
                            </button>

                            <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tg-glow-btn !py-1 !pr-3.5 !pl-1 !text-xs"
                            >
                                <span className="tg-glow-disc !w-7 !h-7">
                                    <span className="tg-glow-disc-inner">
                                        <ArrowUpRight size={13} />
                                    </span>
                                </span>
                                <span>Resume</span>
                            </a>
                        </div>

                        {/* Mobile Controls */}
                        <div className="flex md:hidden items-center gap-1.5 shrink-0">
                            {availableEditions.length > 1 && (
                                <div ref={mobileThemeRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setThemeOpen((prev) => !prev)}
                                        aria-label="Choose Portfolio Theme"
                                        aria-expanded={themeOpen}
                                        className="px-2.5 h-9 rounded-full border flex items-center gap-1 a3-mono text-[10px] uppercase font-semibold cursor-pointer"
                                        style={{
                                            borderColor: themeOpen
                                                ? 'var(--a3-accent)'
                                                : 'var(--a3-hair)',
                                            color: 'var(--a3-accent)',
                                        }}
                                    >
                                        <Palette size={13} />
                                        <span>Theme</span>
                                    </button>

                                    <AnimatePresence>
                                        {themeOpen && renderCompactThemeMenu()}
                                    </AnimatePresence>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => setIsDark(!isDark)}
                                aria-label="Toggle mode"
                                className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer"
                                style={{ borderColor: 'var(--a3-hair)' }}
                            >
                                {isDark ? <Sun size={15} /> : <Moon size={15} />}
                            </button>

                            <button
                                type="button"
                                onClick={() => setMobileOpen((p) => !p)}
                                aria-label="Toggle navigation"
                                className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer"
                                style={{ borderColor: 'var(--a3-hair)' }}
                            >
                                {mobileOpen ? <X size={17} /> : <Menu size={17} />}
                            </button>
                        </div>

                        {/* Subtle hairline scroll indicator along bottom of pill */}
                        <div
                            aria-hidden="true"
                            className="absolute bottom-0 left-6 right-6 h-[2px] rounded-full overflow-hidden pointer-events-none"
                        >
                            <div
                                className="h-full transition-[width] duration-150"
                                style={{
                                    width: `${scrollProgress * 100}%`,
                                    background:
                                        'linear-gradient(90deg, var(--a3-accent), var(--a3-accent-2), var(--a3-accent-3))',
                                }}
                            />
                        </div>
                    </div>

                    {/* Mobile Navigation Drawer */}
                    <AnimatePresence>
                        {mobileOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="md:hidden mt-2.5 a3-chassis rounded-3xl p-4 space-y-4"
                            >
                                <div className="grid grid-cols-2 gap-2">
                                    {A3_NAV_ITEMS.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => jumpTo(item.id)}
                                            className="px-3 py-2.5 rounded-xl border text-left a3-mono text-xs uppercase font-semibold cursor-pointer"
                                            style={{
                                                borderColor:
                                                    activeTab === item.id
                                                        ? 'var(--a3-accent)'
                                                        : 'var(--a3-hair)',
                                                color:
                                                    activeTab === item.id
                                                        ? 'var(--a3-accent)'
                                                        : 'var(--a3-ink)',
                                            }}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileOpen(false);
                                            setPaletteOpen(true);
                                        }}
                                        className="a3-chrome-btn flex-1 justify-center"
                                    >
                                        <Command size={13} />
                                        <span>Quick Jump</span>
                                    </button>
                                    <a
                                        href={resumeUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => setMobileOpen(false)}
                                        className="a3-hardware-btn flex-1 justify-center"
                                    >
                                        <span>Resume</span>
                                        <ArrowUpRight size={14} />
                                    </a>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </header>

            <CommandPalette
                open={paletteOpen}
                onClose={() => setPaletteOpen(false)}
                isDark={isDark}
                setIsDark={setIsDark}
                LayoutChanage={LayoutChanage}
                enabledThemes={enabledThemes}
                jumpTo={jumpTo}
            />
        </>
    );
};

export default Navbar;
