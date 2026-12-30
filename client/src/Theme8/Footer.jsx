// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useResumeUrl } from '../utils/useResumeUrl';
import { CONTACT_DETAILS } from './assets/portfolioData';
import MeshFlowCanvas from './components/MeshFlowCanvas';

/**
 * Signature Dark Studio Footer (inspired by Thinking Gods):
 * - Deep #141518 charcoal stage with interactive dark MeshFlowCanvas
 * - BG monogram crest + oversized Outfit headline
 * - Dual pill CTAs + 4-column structured links + live IST local clock
 */
const FooterTheme8 = () => {
  const resumeUrl = useResumeUrl();
  const [localTime, setLocalTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setLocalTime(`${formatted} IST`);
      } catch {
        setLocalTime('IST');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      id="ed-footer"
      className="relative overflow-hidden bg-[#141518] text-white border-t border-white/10"
    >
      <MeshFlowCanvas variant="dark" spacing={28} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-16 sm:pt-24 pb-10 space-y-16">
        {/* Top Monogram & Oversized Display Statement */}
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => scrollTo('ed-hero')}
            className="inline-flex items-center gap-3 group cursor-pointer"
          >
            <svg
              className="w-10 h-10 text-white transition-transform duration-500 group-hover:rotate-12"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="20.4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <circle cx="24" cy="3.6" r="3.6" fill="#fc4778" />
              <text
                x="24"
                y="29.5"
                textAnchor="middle"
                fontSize="14.5"
                fontWeight="600"
                fill="currentColor"
                style={{ fontFamily: 'var(--tg-font-display)', letterSpacing: '0.5px' }}
              >
                BG
              </text>
            </svg>
            <span className="tg-display text-sm font-bold uppercase tracking-[0.08em] text-white/90">
              Bhagwan Gire
            </span>
          </button>

          <h2 className="tg-display text-4xl sm:text-6xl lg:text-7xl font-normal text-white max-w-3xl leading-[1.02]">
            Build your next product with{' '}
            <span className="text-[#fc4778]">clarity &amp; craft.</span>
          </h2>

          <div className="flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              data-magnetic
              onClick={() => scrollTo('ed-contact')}
              className="px-6 py-3.5 rounded-full bg-white text-[#141518] hover:bg-[#fc4778] hover:text-white transition-colors tg-mono text-xs font-bold uppercase tracking-[0.08em] cursor-pointer shadow-sm"
            >
              Start a conversation
            </button>
            <a
              href={`mailto:${CONTACT_DETAILS.email}`}
              data-magnetic
              className="px-5 sm:px-6 py-3.5 rounded-full bg-white/5 text-white border border-white/20 hover:border-[#fc4778] hover:text-[#fc4778] transition-colors tg-mono text-[11px] sm:text-xs font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] max-w-full break-all text-center"
            >
              {CONTACT_DETAILS.email}
            </a>
          </div>
        </div>

        {/* 4-Column Navigation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 py-12 border-t border-b border-white/10">
          <div className="space-y-3">
            <p className="tg-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
              Elsewhere
            </p>
            <div className="flex flex-col gap-2">
              {CONTACT_DETAILS.socials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-[#fc4778] transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="tg-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
              Portfolio
            </p>
            <div className="flex flex-col gap-2 items-start">
              {[
                { label: 'Process', id: 'ed-process' },
                { label: 'About', id: 'ed-about' },
                { label: 'Work', id: 'ed-work' },
                { label: 'FAQ', id: 'ed-faq' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollTo(link.id)}
                  className="text-sm text-white/80 hover:text-[#fc4778] transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="tg-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
              Based in
            </p>
            <div className="space-y-1 text-sm text-white/85">
              <p>Chhatrapati Sambhajinagar, India</p>
              <p className="tg-mono text-xs text-white/50">{localTime} local</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="tg-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
              Start here
            </p>
            <div className="flex flex-col gap-2 items-start">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-[#fc4778] transition-colors"
              >
                <span>View Resume</span>
                <ArrowUpRight size={13} />
              </a>
              <button
                type="button"
                onClick={() => scrollTo('ed-contact')}
                className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-[#fc4778] transition-colors cursor-pointer"
              >
                <span>Direct Note</span>
                <ArrowUpRight size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back to Top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] tg-mono uppercase tracking-[0.14em] text-white/50">
          <p>&copy; {new Date().getFullYear()} Crafted by Bhagwan Babasaheb Gire</p>
          <button
            type="button"
            data-magnetic
            onClick={() => scrollTo('ed-hero')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white hover:bg-[#fc4778] hover:border-[#fc4778] transition-colors cursor-pointer"
          >
            <ArrowUp size={13} />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default FooterTheme8;
