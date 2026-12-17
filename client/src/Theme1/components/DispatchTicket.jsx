/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlaneTakeoff, CheckCircle2 } from 'lucide-react';
import { A3_PROFILE } from '../data/portfolioData';

/**
 * Real-Time Perforated Project Dispatch Pass / Boarding Ticket.
 * Mirrors form input values live and stamps "[DISPATCHED]" on successful submit.
 */
const DispatchTicket = ({ senderName, senderEmail, messageText, isDispatched, isDark }) => {
    const senderDisplay = senderName?.trim() || 'Your Name';
    const emailDisplay = senderEmail?.trim() || 'your@email.com';
    const briefDisplay =
        messageText?.trim() ||
        'Start typing your message on the right to see a live preview here...';

    const seedLen = (senderName?.length || 4) + (messageText?.length || 6);

    return (
        <div className="a3-chassis rounded-[28px] p-6 sm:p-7 relative overflow-hidden space-y-5">
            {/* Top Card Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <PlaneTakeoff size={16} style={{ color: 'var(--a3-accent)' }} />
                    <span className="a3-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                        Live Message Preview
                    </span>
                </div>
                <span
                    className="a3-mono text-[10px] px-2.5 py-0.5 rounded-full border"
                    style={{
                        borderColor: isDispatched ? '#22c55e' : 'var(--a3-hair-hot)',
                        color: isDispatched ? '#22c55e' : 'var(--a3-accent)',
                    }}
                >
                    {isDispatched ? 'SENT' : 'PREVIEW'}
                </span>
            </div>

            {/* Route Banner */}
            <div className="flex items-center justify-between gap-4 py-2">
                <div>
                    <div className="a3-mono text-[10px] opacity-60">FROM</div>
                    <div className="a3-display text-xl sm:text-2xl font-extrabold truncate max-w-[165px]">
                        {senderDisplay}
                    </div>
                </div>

                <div className="flex-1 flex items-center gap-2 px-2">
                    <span className="h-[1px] flex-1 border-b border-dashed" style={{ borderColor: 'var(--a3-hair)' }} />
                    <span className="a3-mono text-xs" style={{ color: 'var(--a3-accent)' }}>
                        →
                    </span>
                    <span className="h-[1px] flex-1 border-b border-dashed" style={{ borderColor: 'var(--a3-hair)' }} />
                </div>

                <div className="text-right">
                    <div className="a3-mono text-[10px] opacity-60">TO</div>
                    <div className="a3-display text-xl sm:text-2xl font-extrabold">
                        Bhagwan
                    </div>
                </div>
            </div>

            {/* Live Message Readout */}
            <div
                className="rounded-2xl border p-4 space-y-2.5"
                style={{
                    borderColor: 'var(--a3-hair)',
                    background: isDark ? '#0c0c10' : '#f5f1e8',
                }}
            >
                <div className="flex flex-wrap justify-between gap-2 a3-mono text-[10px]">
                    <span className="opacity-60">REPLY EMAIL:</span>
                    <span className="font-semibold truncate max-w-[210px]" style={{ color: 'var(--a3-accent)' }}>
                        {emailDisplay}
                    </span>
                </div>

                <div className="text-xs sm:text-sm leading-relaxed line-clamp-3 min-h-[3.6rem]" style={{ color: 'var(--a3-ink-soft)' }}>
                    {briefDisplay}
                </div>
            </div>

            {/* Tear Perforation Line */}
            <div className="a3-ticket-tear pt-5 flex items-center justify-between gap-4">
                <div>
                    <div className="a3-mono text-[10px] opacity-60">MY EMAIL</div>
                    <div className="a3-mono text-xs font-semibold">{A3_PROFILE.email}</div>
                </div>

                {/* Procedural Barcode */}
                <div className="flex items-end gap-[2.5px] h-7 opacity-65" aria-hidden="true">
                    {Array.from({ length: 18 }).map((_, idx) => (
                        <span
                            key={idx}
                            className="h-full rounded-[1px]"
                            style={{
                                width: `${((idx * 7 + seedLen) % 4) + 1}px`,
                                background: 'var(--a3-ink)',
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Sent Confirmation Stamp Overlay */}
            <AnimatePresence>
                {isDispatched && (
                    <motion.div
                        initial={{ opacity: 0, scale: 1.4, rotate: -14 }}
                        animate={{ opacity: 1, scale: 1, rotate: -8 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                        className="pointer-events-none absolute top-14 right-6 border-2 border-emerald-500 text-emerald-500 px-3.5 py-1.5 rounded-xl backdrop-blur-sm bg-emerald-500/10 flex items-center gap-1.5"
                    >
                        <CheckCircle2 size={15} />
                        <span className="a3-mono text-xs font-bold tracking-widest uppercase">
                            Sent ✓
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DispatchTicket;
