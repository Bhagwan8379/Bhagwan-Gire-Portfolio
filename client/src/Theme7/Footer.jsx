// eslint-disable-next-line no-unused-vars
import React from 'react';
import { safeUrl } from '../utils/safeUrl';
import defaultResumePdf from '../assets/Bhagwan_Gire-Resume.pdf';
import { useInk } from './InkContext';

const FooterTheme7 = () => {
  const { portfolioData } = useInk();
  const { profile } = portfolioData;
  const year = new Date().getFullYear();
  const resumeHref = safeUrl(profile.resumeUrl) || defaultResumePdf;

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-[#16161a]/10 py-8 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-[13px] text-[#6c675d]">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
          <span>
            © {year} {profile.displayName} · written by hand
          </span>
          {resumeHref && (
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-[var(--ink-color)] transition-colors"
            >
              Resume ↗
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={scrollTop}
          className="ink-hand text-lg text-[#6c675d] hover:text-[var(--ink-color)] transition-colors bg-transparent border-none p-0 cursor-pointer"
        >
          scroll back up, the pen rewinds ↑
        </button>
      </div>
    </footer>
  );
};

export default FooterTheme7;
