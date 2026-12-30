/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Copy,
  FileText,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useResumeUrl } from '../../utils/useResumeUrl';
import { CONTACT_DETAILS, SELECTED_WORK } from '../assets/portfolioData';

const SECTION_COMMANDS = [
  { id: 'ed-hero', label: 'Hero & Overview', hint: 'Top' },
  { id: 'ed-process', label: 'How I Work — Process', hint: '01' },
  { id: 'ed-about', label: 'About & Craft', hint: '02' },
  { id: 'ed-experience', label: 'Experience & Education', hint: '03' },
  { id: 'ed-work', label: 'Selected Work & Projects', hint: '04' },
  { id: 'ed-testimonials', label: 'Testimonials & Delivery', hint: '05' },
  { id: 'ed-faq', label: 'FAQ — Questions, Answered', hint: '06' },
  { id: 'ed-contact', label: 'Contact & Send Hello', hint: '07' },
];

const THEME_COMMANDS = [
  { key: 'Layout1', label: 'Switch Theme: Professional' },
  { key: 'Layout6', label: 'Switch Theme: Obsidian Codex' },
  { key: 'Layout7', label: 'Switch Theme: Ink Portfolio' },
  { key: 'Layout8', label: 'Switch Theme: Editorial Studio' },
];

/**
 * Studio Command Palette (Ctrl+K / Cmd+K) inspired by Thinking Gods' global search pill.
 */
const CommandPalette = ({ open, onClose, onNavigate, LayoutChanage, currentLayout, enabledThemes }) => {
  const resumeUrl = useResumeUrl();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [
      ...SECTION_COMMANDS.map((sec) => ({
        id: `sec-${sec.id}`,
        group: 'Navigate',
        label: sec.label,
        badge: sec.hint,
        icon: ArrowRight,
        action: () => onNavigate(sec.id),
      })),
      ...SELECTED_WORK.map((proj) => ({
        id: `proj-${proj._id}`,
        group: 'Projects',
        label: proj.name,
        badge: proj.year,
        icon: Sparkles,
        action: () => onNavigate('ed-work'),
      })),
      {
        id: 'act-email',
        group: 'Quick Actions',
        label: `Copy Email (${CONTACT_DETAILS.email})`,
        badge: 'COPY',
        icon: Copy,
        action: () => {
          navigator.clipboard?.writeText(CONTACT_DETAILS.email);
          toast.success('Email copied to clipboard');
        },
      },
      {
        id: 'act-resume',
        group: 'Quick Actions',
        label: 'Open Resume PDF',
        badge: 'PDF',
        icon: FileText,
        action: () => window.open(resumeUrl, '_blank', 'noopener,noreferrer'),
      },
      ...(Array.isArray(enabledThemes) && enabledThemes.length <= 1
        ? []
        : THEME_COMMANDS.filter((t) => !Array.isArray(enabledThemes) || enabledThemes.includes(t.key)).map((t) => ({
            id: `theme-${t.key}`,
            group: 'Themes',
            label: t.label,
            badge: currentLayout === t.key ? 'ACTIVE' : 'SWITCH',
            icon: Layers,
            action: () => LayoutChanage?.(t.key),
          }))),
    ];

    if (!q) return list;
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
    );
  }, [query, onNavigate, LayoutChanage, currentLayout, enabledThemes, resumeUrl]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) =>
          items.length ? (prev - 1 + items.length) % items.length : 0
        );
      } else if (e.key === 'Enter' && items[activeIdx]) {
        e.preventDefault();
        items[activeIdx].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, activeIdx, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="tg-cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-black/35 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            key="tg-cmd-panel"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[22px] bg-[#fafafa] text-[#2b2b2b] border border-[rgba(43,43,43,0.14)] shadow-[0_28px_70px_rgba(0,0,0,0.2)] overflow-hidden"
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[rgba(43,43,43,0.1)] bg-white">
              <Search size={17} className="text-[#fc4778] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, project, action, or theme..."
                className="w-full bg-transparent text-sm text-[#141414] placeholder-[#767676] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 rounded-full hover:bg-black/5 text-[#555555] cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[360px] overflow-y-auto p-2.5 space-y-1">
              {items.length === 0 ? (
                <p className="py-10 text-center text-xs tg-mono uppercase tracking-[0.14em] text-[#767676]">
                  No matching commands
                </p>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2b2b2b] text-white'
                          : 'text-[#2b2b2b] hover:bg-black/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          size={15}
                          className={active ? 'text-[#fc4778]' : 'text-[#555555]'}
                        />
                        <div className="truncate">
                          <span className="text-sm font-medium block truncate">
                            {item.label}
                          </span>
                          <span
                            className={`text-[10px] tg-mono uppercase tracking-[0.12em] ${
                              active ? 'text-white/60' : 'text-[#767676]'
                            }`}
                          >
                            {item.group}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] tg-mono uppercase tracking-wider shrink-0 ${
                          active
                            ? 'bg-[#fc4778] text-white'
                            : 'bg-black/[0.06] text-[#555555]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-5 py-2.5 border-t border-[rgba(43,43,43,0.1)] bg-white/70 flex items-center justify-between text-[11px] tg-mono text-[#767676]">
              <span>↑↓ Navigate · Enter Select</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
