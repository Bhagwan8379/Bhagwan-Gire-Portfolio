/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';
import { motion } from 'framer-motion';

export const AdminPageHeader = ({ eyebrow, title, subtitle, actions }) => (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="space-y-1">
            {eyebrow && (
                <div
                    className="adm-mono text-[10.5px] uppercase tracking-[0.2em] font-bold"
                    style={{ color: 'var(--adm-accent)' }}
                >
                    {eyebrow}
                </div>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--adm-ink)' }}>
                {title}
            </h1>
            {subtitle && (
                <p className="text-sm max-w-2xl" style={{ color: 'var(--adm-muted)' }}>
                    {subtitle}
                </p>
            )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
);

export const StatCard = ({
    icon: Icon,
    label,
    value,
    subtext,
    badge,
    accentColor,
    onClick,
    delay = 0,
}) => {
    const color = accentColor || 'var(--adm-accent)';
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay }}
            onClick={onClick}
            className={`adm-card rounded-2xl p-4 sm:p-5 relative overflow-hidden transition-all duration-200 ${
                onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
            }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{
                        background: 'var(--adm-accent-soft)',
                        borderColor: 'var(--adm-border)',
                        color,
                    }}
                >
                    {Icon && <Icon size={19} />}
                </div>
                {badge && (
                    <span
                        className="adm-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border"
                        style={{
                            borderColor: 'var(--adm-border)',
                            background: 'var(--adm-surface-2)',
                            color,
                        }}
                    >
                        {badge}
                    </span>
                )}
            </div>
            <div className="mt-4">
                <div className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--adm-ink)' }}>
                    {value}
                </div>
                <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--adm-muted)' }}>
                    {label}
                </div>
                {subtext && (
                    <div className="adm-mono text-[10.5px] mt-2 opacity-80" style={{ color: 'var(--adm-muted)' }}>
                        {subtext}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
    <div className="adm-card rounded-2xl p-10 text-center flex flex-col items-center justify-center space-y-3">
        {Icon && (
            <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center border"
                style={{
                    background: 'var(--adm-accent-soft)',
                    borderColor: 'var(--adm-border)',
                    color: 'var(--adm-accent)',
                }}
            >
                <Icon size={22} />
            </div>
        )}
        <h3 className="text-lg font-bold" style={{ color: 'var(--adm-ink)' }}>
            {title}
        </h3>
        {description && (
            <p className="text-sm max-w-md" style={{ color: 'var(--adm-muted)' }}>
                {description}
            </p>
        )}
        {action && <div className="pt-2">{action}</div>}
    </div>
);

export const StatusBadge = ({ children, tone = 'neutral' }) => {
    const tones = {
        neutral: { bg: 'var(--adm-surface-2)', border: 'var(--adm-border)', color: 'var(--adm-muted)' },
        accent: { bg: 'var(--adm-accent-soft)', border: 'var(--adm-border-strong)', color: 'var(--adm-accent)' },
        success: { bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.35)', color: '#10b981' },
        warning: { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.35)', color: '#f59e0b' },
        danger: { bg: 'rgba(239, 68, 68, 0.14)', border: 'rgba(239, 68, 68, 0.35)', color: '#ef4444' },
        info: { bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.35)', color: '#38bdf8' },
    };
    const style = tones[tone] || tones.neutral;
    return (
        <span
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
            style={{ background: style.bg, borderColor: style.border, color: style.color }}
        >
            {children}
        </span>
    );
};
