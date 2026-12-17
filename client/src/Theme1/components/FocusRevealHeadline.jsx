/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_ROLES = ['Websites', 'Mobile Apps', 'REST APIs', 'Clean UIs'];

/**
 * Focus Reveal Word Switcher (Thinking Gods "Focus Reveal" reference):
 * Corner brackets pull active capability words from soft blur into crisp focus.
 */
const FocusRevealHeadline = ({ words = DEFAULT_ROLES, intervalMs = 2400 }) => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (!words.length) return undefined;
        const id = window.setInterval(() => {
            setIndex((prev) => (prev + 1) % words.length);
        }, intervalMs);
        return () => window.clearInterval(id);
    }, [words, intervalMs]);

    const current = words[index] || 'Websites';

    return (
        <span className="relative inline-flex items-center px-3 py-0.5 mx-1 rounded-lg align-baseline">
            {/* Corner Focus Frame */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 rounded-tl"
                style={{ borderColor: 'var(--a3-accent)' }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 rounded-tr"
                style={{ borderColor: 'var(--a3-accent)' }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 rounded-bl"
                style={{ borderColor: 'var(--a3-accent-2)' }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 rounded-br"
                style={{ borderColor: 'var(--a3-accent-2)' }}
            />

            <AnimatePresence mode="wait">
                <motion.span
                    key={current}
                    initial={{ opacity: 0, filter: 'blur(8px)', y: 8 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                    exit={{ opacity: 0, filter: 'blur(8px)', y: -8 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="a3-text-molten font-black"
                >
                    {current}
                </motion.span>
            </AnimatePresence>
        </span>
    );
};

export default FocusRevealHeadline;
