/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowUpRight, Copy, Check, Sun, Moon, X } from 'lucide-react';
import { A3_PROFILE } from '../data/portfolioData';
import { useResumeUrl } from '../../utils/useResumeUrl';

/**
 * Ctrl+K Quick Search & Navigation Menu (Thinking Gods Navigation Bar Search reference).
 */
const CommandPalette = ({ open, onClose, isDark, setIsDark, LayoutChanage, enabledThemes, jumpTo }) => {
    const resumeUrl = useResumeUrl();
    const [query, setQuery] = useState('');
    const [copied, setCopied] = useState(false);
    const themeOptions = [
        { id: 'Layout6', label: 'Theme: Obsidian Codex' },
        { id: 'Layout7', label: 'Theme: Ink Portfolio' },
        { id: 'Layout8', label: 'Theme: Editorial Studio' },
    ].filter((t) => !Array.isArray(enabledThemes) || enabledThemes.includes(t.id));

    useEffect(() => {
        if (!open) {
            setQuery('');
            return undefined;
        }
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    const actions = [
        { group: 'Go To', label: 'Home & Profile Card', run: () => { jumpTo('home'); onClose(); } },
        { group: 'Go To', label: 'About, Experience & Skills', run: () => { jumpTo('about'); onClose(); } },
        { group: 'Go To', label: 'Projects Showcase', run: () => { jumpTo('projects'); onClose(); } },
        { group: 'Go To', label: 'Contact Form & Email', run: () => { jumpTo('contact'); onClose(); } },
        {
            group: 'Display',
            label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
            icon: isDark ? <Sun size={14} /> : <Moon size={14} />,
            run: () => { setIsDark(!isDark); onClose(); },
        },
        {
            group: 'Action',
            label: copied ? 'Email Copied!' : `Copy Email (${A3_PROFILE.email})`,
            icon: copied ? <Check size={14} /> : <Copy size={14} />,
            run: () => {
                navigator.clipboard?.writeText(A3_PROFILE.email);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
            },
        },
        {
            group: 'Action',
            label: 'Open Resume PDF',
            run: () => {
                window.open(resumeUrl, '_blank', 'noopener,noreferrer');
                onClose();
            },
        },
        ...(Array.isArray(enabledThemes) && enabledThemes.length <= 1
            ? []
            : themeOptions.map((t) => ({
                group: 'Theme',
                label: t.label,
                run: () => { LayoutChanage?.(t.id); onClose(); },
            }))),
    ];

    const filtered = actions.filter(
        (a) =>
            a.label.toLowerCase().includes(query.toLowerCase()) ||
            a.group.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    onClick={onClose}
                    className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-md flex items-start justify-center pt-[12vh] px-4"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 14, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.97 }}
                        onClick={(e) => e.stopPropagation()}
                        className="a3-chassis w-full max-w-lg rounded-2xl overflow-hidden"
                        style={{
                            background: isDark ? '#121622' : '#ffffff',
                        }}
                    >
                        <div className="flex items-center gap-3 px-4 py-3.5 border-b" style={{ borderColor: 'var(--a3-hair)' }}>
                            <Search size={16} style={{ color: 'var(--a3-accent)' }} />
                            <input
                                autoFocus
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search section, resume, light/dark, or theme..."
                                className="flex-1 bg-transparent outline-none text-sm"
                                style={{ color: 'var(--a3-ink)' }}
                            />
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close search"
                                className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="max-h-[52vh] overflow-y-auto p-2 space-y-1">
                            {filtered.length > 0 ? (
                                filtered.map((item) => (
                                    <button
                                        key={item.label}
                                        type="button"
                                        onClick={item.run}
                                        className="w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left text-sm transition-colors cursor-pointer"
                                        style={{ color: 'var(--a3-ink)' }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = isDark
                                                ? 'rgba(255,77,0,0.12)'
                                                : 'rgba(230,68,0,0.08)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'transparent';
                                        }}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span
                                                className="a3-mono text-[10px] uppercase px-2 py-0.5 rounded border opacity-75 shrink-0"
                                                style={{ borderColor: 'var(--a3-hair)' }}
                                            >
                                                {item.group}
                                            </span>
                                            <span className="truncate font-medium">{item.label}</span>
                                        </div>
                                        {item.icon || <ArrowUpRight size={14} className="opacity-55 shrink-0" />}
                                    </button>
                                ))
                            ) : (
                                <p className="text-center text-sm py-8 opacity-60">Nothing matches your search.</p>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CommandPalette;
