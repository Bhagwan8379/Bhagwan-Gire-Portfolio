/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Palette } from 'lucide-react';
import { useInk } from './InkContext';

const THEME_OPTIONS = [
  { key: 'Layout1', label: 'Motion Studio', tag: 'Dark / Light' },
  { key: 'Layout6', label: 'Obsidian Codex', tag: 'Dark Gold' },
  { key: 'Layout7', label: 'Ink Portfolio ✦', tag: 'Paper & Nib' },
  { key: 'Layout8', label: 'Editorial Studio', tag: 'Clean Light' },
];

const NavbarTheme7 = ({ LayoutChanage, layout, enabledThemes }) => {
  const availableThemes = Array.isArray(enabledThemes) && enabledThemes.length > 0
    ? THEME_OPTIONS.filter((opt) => enabledThemes.includes(opt.key))
    : THEME_OPTIONS;
  const { introDone, portfolioData, inkHex } = useInk();
  const [scrolled, setScrolled] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [activeId, setActiveId] = useState('ink-hero');
  const dropRef = useRef(null);

  const { profile, projects, experience, education, certifications, blogs, testimonials, features } =
    portfolioData;

  const navItems = [
    { id: 'ink-about', label: 'About' },
    ...(experience.length > 0 ? [{ id: 'ink-experience', label: 'Experience' }] : []),
    ...(features.showProjects !== false ? [{ id: 'ink-work', label: 'Work' }] : []),
    ...(education.length > 0 || certifications.length > 0 || blogs.length > 0 || testimonials.length > 0
      ? [{ id: 'ink-more', label: 'More' }]
      : []),
    ...(features.enableContactForm !== false || profile.email
      ? [{ id: 'ink-contact', label: 'Contact' }]
      : []),
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      const triggerY = window.innerHeight * 0.38;
      for (let i = navItems.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(navItems[i].id);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          setActiveId(navItems[i].id);
          return;
        }
      }
      setActiveId('ink-hero');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects.length, experience.length, education.length, certifications.length, blogs.length, testimonials.length]);

  useEffect(() => {
    if (!themeOpen) return undefined;
    const onOutside = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setThemeOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [themeOpen]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        introDone ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
      }`}
      style={{
        backgroundColor: scrolled ? 'rgba(246, 242, 233, 0.88)' : 'transparent',
        backdropFilter: scrolled ? 'blur(14px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(14px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(22, 22, 26, 0.08)' : '1px solid transparent',
      }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Brand wordmark in Instrument Serif italic */}
        <button
          type="button"
          onClick={() => scrollTo('ink-hero')}
          className="ink-serif italic text-2xl sm:text-[27px] leading-none text-[#16161a] hover:opacity-75 transition-opacity cursor-pointer bg-transparent border-none p-0 truncate max-w-[180px] sm:max-w-none"
        >
          {profile.displayName}
        </button>

        {/* Center links with growing ink underline (hidden on phones) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className={`ink-nav-link ${activeId === item.id ? 'is-active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: compact Theme Switcher + Let's talk pill */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {availableThemes.length > 1 && (
          <div className="relative" ref={dropRef}>
            <button
              type="button"
              onClick={() => setThemeOpen((v) => !v)}
              aria-expanded={themeOpen}
              aria-label="Switch portfolio theme"
              className="h-9 px-3 rounded-full border border-[#16161a]/20 bg-[#fffdf8]/85 text-[#16161a] hover:border-[var(--ink-color)] transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            >
              <Palette size={13} style={{ color: inkHex }} />
              <span className="hidden sm:inline">Theme</span>
              <ChevronDown
                size={12}
                className={`transition-transform duration-200 ${themeOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {themeOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-52 rounded-2xl p-1.5 border border-[#16161a]/12 bg-[#fffdf8] shadow-[0_18px_42px_rgba(22,22,26,0.14)] z-[70]"
              >
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#6c675d]">
                  Themes
                </div>
                {availableThemes.map((opt) => {
                  const active = (layout || 'Layout7') === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        LayoutChanage?.(opt.key);
                        setThemeOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer border-none"
                      style={{
                        backgroundColor: active ? 'rgba(22, 22, 26, 0.06)' : 'transparent',
                        color: active ? inkHex : '#16161a',
                      }}
                    >
                      <div>
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[10px] text-[#6c675d]">{opt.tag}</div>
                      </div>
                      {active && <Check size={13} style={{ color: inkHex }} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          )}

          <button
            type="button"
            onClick={() => scrollTo('ink-contact')}
            className="ink-btn-primary !py-2 !px-4 !text-xs sm:!text-[13px]"
          >
            <span>Let&apos;s talk</span>
            <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default NavbarTheme7;
