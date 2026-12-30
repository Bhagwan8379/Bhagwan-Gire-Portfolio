/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Layers, Menu, Search, X } from 'lucide-react';
import { useResumeUrl } from '../utils/useResumeUrl';
import CommandPalette from './components/CommandPalette';
import './Theme8.css';

const THEMES = [
  { key: 'Layout1', label: 'Professional' },
  { key: 'Layout6', label: 'Obsidian Codex' },
  { key: 'Layout7', label: 'Ink Portfolio ✦' },
  { key: 'Layout8', label: 'Editorial Studio ✦' },
];

const NAV_LINKS = [
  { name: 'Home', id: 'ed-hero' },
  { name: 'Process', id: 'ed-process' },
  { name: 'About', id: 'ed-about' },
  { name: 'Work', id: 'ed-work', badge: 'New' },
  { name: 'Contact', id: 'ed-contact' },
];

/**
 * Floating Glass-Pill Studio Navbar (inspired by Thinking Gods).
 * Includes BG circular emblem, Ctrl+K Command Palette trigger,
 * animated active section pill, Resume CTA, and Theme Switcher.
 */
const NavbarTheme8 = ({ LayoutChanage, layout, enabledThemes }) => {
  const resumeUrl = useResumeUrl();
  const availableThemes = Array.isArray(enabledThemes) && enabledThemes.length > 0
    ? THEMES.filter((t) => enabledThemes.includes(t.key))
    : THEMES;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('ed-hero');
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track active section and scroll elevation
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const triggerY = window.innerHeight * 0.35;
      for (let i = NAV_LINKS.length - 1; i >= 0; i -= 1) {
        const sec = document.getElementById(NAV_LINKS[i].id);
        if (sec) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= triggerY) {
            setActiveSection(NAV_LINKS[i].id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      setMobileOpen(false);
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNavigate={scrollTo}
        LayoutChanage={LayoutChanage}
        currentLayout={layout}
        enabledThemes={enabledThemes}
      />

      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'py-3' : 'py-4 sm:py-5'
        }`}
      >
        <a
          href="#ed-hero"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#141518] focus:text-white focus:text-xs"
        >
          Skip to content
        </a>

        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-3">
          {/* Brand Crest + Wordmark (Frosted Pill so it stays crisp over dark footer too) */}
          <button
            type="button"
            data-magnetic
            onClick={() => scrollTo('ed-hero')}
            className="h-10 pl-1.5 pr-4 rounded-full bg-white/85 backdrop-blur-xl border border-[rgba(43,43,43,0.12)] shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex items-center gap-2.5 group cursor-pointer shrink-0 hover:border-[rgba(43,43,43,0.28)] transition-colors"
          >
            <svg
              className="w-7 h-7 text-[#141414] transition-transform duration-500 group-hover:rotate-12"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="20.4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="24" cy="3.6" r="3.8" fill="#fc4778" />
              <text
                x="24"
                y="29.5"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill="currentColor"
                style={{ fontFamily: 'var(--tg-font-display)', letterSpacing: '0.5px' }}
              >
                BG
              </text>
            </svg>
            <span
              className="text-xs font-bold tracking-[0.06em] uppercase text-[#141414]"
              style={{ fontFamily: 'var(--tg-font-display)' }}
            >
              Bhagwan Gire
            </span>
          </button>

          {/* Center-Right Floating Glass Pills (Desktop) */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Search Pill (Ctrl K) */}
            <button
              type="button"
              data-magnetic
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick search"
              className="h-10 px-3.5 rounded-full bg-white/85 backdrop-blur-xl border border-[rgba(43,43,43,0.12)] shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex items-center gap-2 text-xs text-[#555555] hover:text-[#141414] hover:border-[rgba(43,43,43,0.28)] transition-all cursor-pointer"
            >
              <Search size={14} className="text-[#2b2b2b]" />
              <span className="px-2 py-0.5 rounded-full bg-[#f1f1f1] text-[10px] tg-mono font-medium text-[#2b2b2b]">
                Ctrl K
              </span>
            </button>

            {/* Primary Nav Capsule */}
            <nav
              aria-label="Primary navigation"
              className="h-10 px-1.5 rounded-full bg-white/85 backdrop-blur-xl border border-[rgba(43,43,43,0.12)] shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex items-center gap-0.5"
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollTo(link.id)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isActive ? 'text-[#141414]' : 'text-[#555555] hover:text-[#141414]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="tg-nav-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-[#2b2b2b]/[0.08]"
                      />
                    )}
                    <span className="relative z-10">{link.name}</span>
                    {link.badge && (
                      <span className="relative z-10 px-1.5 py-0.2 rounded-full bg-[#141414] text-white text-[9px] font-semibold leading-tight">
                        {link.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Action Pills: Theme Switcher + Resume */}
            {availableThemes.length > 1 && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                data-magnetic
                onClick={() => setThemeOpen((prev) => !prev)}
                className="h-10 px-4 rounded-full bg-white/85 backdrop-blur-xl border border-[rgba(43,43,43,0.12)] shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex items-center gap-2 text-xs font-medium text-[#141414] hover:border-[#fc4778] transition-colors cursor-pointer"
              >
                <Layers size={14} className="text-[#fc4778]" />
                <span>Theme</span>
              </button>

              <AnimatePresence>
                {themeOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#fafafa] border border-[rgba(43,43,43,0.14)] p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.12)]"
                  >
                    {availableThemes.map((theme) => (
                      <button
                        key={theme.key}
                        type="button"
                        onClick={() => {
                          LayoutChanage(theme.key);
                          setThemeOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                          layout === theme.key
                            ? 'bg-[#141518] text-white'
                            : 'text-[#2b2b2b] hover:bg-black/[0.05]'
                        }`}
                      >
                        <span>{theme.label}</span>
                        {layout === theme.key && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#fc4778]" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            )}

            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              className="h-10 px-4 rounded-full bg-[#141518] text-white border border-[#141518] hover:bg-[#fc4778] hover:border-[#fc4778] transition-colors flex items-center gap-1.5 text-xs font-medium shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
            >
              <span>Resume</span>
              <ArrowUpRight size={13} />
            </a>
          </div>

          {/* Mobile Action Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Search"
              className="h-9 w-9 rounded-full bg-white/90 border border-[rgba(43,43,43,0.12)] flex items-center justify-center text-[#141414]"
            >
              <Search size={15} />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="h-9 px-3.5 rounded-full bg-white/90 border border-[rgba(43,43,43,0.12)] flex items-center gap-1.5 text-xs font-medium text-[#141414]"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={15} /> : <Menu size={15} />}
              <span>{mobileOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="md:hidden mx-4 mt-2.5 p-4 rounded-2xl bg-[#fafafa]/95 backdrop-blur-xl border border-[rgba(43,43,43,0.14)] shadow-[0_20px_50px_rgba(0,0,0,0.12)] space-y-3"
            >
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollTo(link.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between ${
                      activeSection === link.id
                        ? 'bg-[#141518] text-white'
                        : 'text-[#2b2b2b] hover:bg-black/5'
                    }`}
                  >
                    <span>{link.name}</span>
                    {link.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-[#fc4778] text-white text-[10px]">
                        {link.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {availableThemes.length > 1 && (
              <div className="pt-2 border-t border-[rgba(43,43,43,0.1)] space-y-2">
                <p className="px-2 text-[10px] tg-mono uppercase tracking-[0.16em] text-[#767676]">
                  Switch Theme
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {availableThemes.map((theme) => (
                    <button
                      key={theme.key}
                      type="button"
                      onClick={() => {
                        LayoutChanage(theme.key);
                        setMobileOpen(false);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-medium text-left ${
                        layout === theme.key
                          ? 'bg-[#141518] text-white'
                          : 'bg-white border border-[rgba(43,43,43,0.1)] text-[#2b2b2b]'
                      }`}
                    >
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>
              )}

              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-full bg-[#fc4778] text-white text-xs tg-mono uppercase tracking-wider font-bold flex items-center justify-center gap-1.5"
              >
                <span>Open Resume</span>
                <ArrowUpRight size={14} />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default NavbarTheme8;
