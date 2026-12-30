/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Search,
    LayoutDashboard,
    FolderKanban,
    Cpu,
    Briefcase,
    GraduationCap,
    Award,
    FileCheck2,
    FileText,
    Quote,
    Inbox,
    Mail,
    MessageCircle,
    BarChart3,
    Settings,
    ShieldCheck,
    ExternalLink,
    Download,
    Sun,
    Moon,
    X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CommandPaletteModal = ({ open, onClose, isDark, toggleTheme, onExportBackup }) => {
    const [query, setQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (!open) setQuery('');
    }, [open]);

    const items = useMemo(
        () => [
            { label: 'Dashboard Overview', group: 'Navigation', icon: LayoutDashboard, action: () => navigate('/admin') },
            { label: 'Projects Manager (Add, Edit, Featured)', group: 'Content', icon: FolderKanban, action: () => navigate('/admin/projects') },
            { label: 'Skills & Tech Matrix', group: 'Content', icon: Cpu, action: () => navigate('/admin/skills') },
            { label: 'Experience & Milestones', group: 'Content', icon: Briefcase, action: () => navigate('/admin/experience') },
            { label: 'Education Timeline', group: 'Content', icon: GraduationCap, action: () => navigate('/admin/education') },
            { label: 'Certifications & Credentials', group: 'Content', icon: Award, action: () => navigate('/admin/certifications') },
            { label: 'Resume Manager (Update PDF)', group: 'Content', icon: FileCheck2, action: () => navigate('/admin/resume') },
            { label: 'Blog & Case Studies (Markdown)', group: 'Content', icon: FileText, action: () => navigate('/admin/blog') },
            { label: 'Testimonials & Reviews', group: 'Content', icon: Quote, action: () => navigate('/admin/testimonials') },
            { label: 'Contact Requests CRM & Reply', group: 'Communication', icon: Inbox, action: () => navigate('/admin/contact') },
            { label: 'Email Studio & Templates', group: 'Communication', icon: Mail, action: () => navigate('/admin/emails') },
            { label: 'WhatsApp Studio (whatsapp-web.js)', group: 'Communication', icon: MessageCircle, action: () => navigate('/admin/whatsapp') },
            { label: 'Visitor Analytics & Telemetry', group: 'Insights', icon: BarChart3, action: () => navigate('/admin/analytics') },
            { label: 'Site Settings, Feature Flags & SEO', group: 'System', icon: Settings, action: () => navigate('/admin/settings') },
            { label: 'Security, Voice Biometrics & Audit Logs', group: 'System', icon: ShieldCheck, action: () => navigate('/admin/security') },
            { label: isDark ? 'Switch to Light Studio Mode' : 'Switch to Dark Studio Mode', group: 'Quick Actions', icon: isDark ? Sun : Moon, action: toggleTheme },
            { label: 'Export Full Portfolio JSON Backup', group: 'Quick Actions', icon: Download, action: onExportBackup },
            { label: 'Open Live Portfolio Website', group: 'Quick Actions', icon: ExternalLink, action: () => window.open('/', '_blank') },
        ],
        [isDark, navigate, onExportBackup, toggleTheme]
    );

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();
        if (!q) return items;
        return items.filter(
            (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
        );
    }, [items, query]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[135] bg-black/65 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, y: -12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.97 }}
                        onClick={(e) => e.stopPropagation()}
                        className="adm-card-solid w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl"
                    >
                        <div className="flex items-center gap-3 px-4 py-3.5 border-b" style={{ borderColor: 'var(--adm-border)' }}>
                            <Search size={17} style={{ color: 'var(--adm-accent)' }} />
                            <input
                                autoFocus
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Jump to any page or action (Projects, Email, Backup, Security)..."
                                className="flex-1 bg-transparent text-sm outline-none"
                                style={{ color: 'var(--adm-ink)' }}
                            />
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-1 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="max-h-[56vh] overflow-y-auto p-2 space-y-1">
                            {filtered.length === 0 ? (
                                <p className="text-center py-8 text-sm" style={{ color: 'var(--adm-muted)' }}>
                                    No matching commands.
                                </p>
                            ) : (
                                filtered.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.label}
                                            type="button"
                                            onClick={() => {
                                                item.action();
                                                onClose();
                                            }}
                                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors hover:bg-white/5 cursor-pointer"
                                            style={{ color: 'var(--adm-ink)' }}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <span
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
                                                    style={{
                                                        background: 'var(--adm-surface-2)',
                                                        borderColor: 'var(--adm-border)',
                                                        color: 'var(--adm-accent)',
                                                    }}
                                                >
                                                    <Icon size={15} />
                                                </span>
                                                <span className="text-sm font-medium truncate">{item.label}</span>
                                            </div>
                                            <span
                                                className="adm-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0"
                                                style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-muted)' }}
                                            >
                                                {item.group}
                                            </span>
                                        </button>
                                    );
                                })
                            )}
                        </div>

                        <div
                            className="px-4 py-2 border-t flex items-center justify-between adm-mono text-[10px]"
                            style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-muted)' }}
                        >
                            <span>Studio Command Palette</span>
                            <span>ESC to close</span>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CommandPaletteModal;
