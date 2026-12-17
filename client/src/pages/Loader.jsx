// eslint-disable-next-line no-unused-vars
import React from 'react';
import { useSelector } from 'react-redux';

function getInitialLayout(reduxLayout) {
  if (reduxLayout) return reduxLayout;
  try {
    const raw = localStorage.getItem('Layout');
    return raw ? JSON.parse(raw) : 'Layout1';
  } catch {
    return 'Layout1';
  }
}

/**
 * Theme-aware loading screen.
 * Matches the active theme (Layout1, Layout6, Layout7, Layout8) immediately on load.
 */
const Loader = () => {
  const reduxLayout = useSelector((state) => state?.auth?.layout);
  const layout = getInitialLayout(reduxLayout);

  // Layout8 — Editorial Studio (#f1f1f1 dot canvas, #2b2b2b ink, #fc4778 accent)
  if (layout === 'Layout8') {
    return (
      <>
        <style>{`
          @keyframes ed-line-sweep {
            0% { transform: translateX(-100%); }
            50% { transform: translateX(0%); }
            100% { transform: translateX(100%); }
          }
          .ed-loader-bar {
            animation: ed-line-sweep 1.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .ed-loader-bar { animation: none; transform: translateX(0); }
          }
        `}</style>
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center h-screen px-6 select-none"
          style={{
            backgroundColor: '#f1f1f1',
            color: '#2b2b2b',
            backgroundImage: 'radial-gradient(rgba(43, 43, 43, 0.13) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        >
          <div className="w-full max-w-xs space-y-5 text-center p-8 rounded-[24px] bg-[#fafafa] border border-[rgba(43,43,43,0.12)] shadow-[0_20px_50px_rgba(0,0,0,0.06)]">
            <svg className="w-11 h-11 mx-auto text-[#141414]" viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="20.4" fill="none" stroke="currentColor" strokeWidth="1.7" />
              <circle cx="24" cy="3.6" r="3.6" fill="#fc4778" />
              <text
                x="24"
                y="29.5"
                textAnchor="middle"
                fontSize="14.5"
                fontWeight="600"
                fill="currentColor"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                BG
              </text>
            </svg>
            <p
              className="text-2xl tracking-tight font-medium text-[#141414]"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Bhagwan Gire
            </p>
            <div
              className="w-full h-[3px] rounded-full overflow-hidden relative"
              style={{ backgroundColor: 'rgba(43, 43, 43, 0.12)' }}
            >
              <div
                className="ed-loader-bar w-1/2 h-full rounded-full"
                style={{ backgroundColor: '#fc4778' }}
              />
            </div>
            <p
              className="text-[11px] uppercase tracking-[0.2em] text-[#666666]"
              style={{ fontFamily: "'Space Mono', monospace" }}
            >
              Loading Studio
            </p>
          </div>
        </div>
      </>
    );
  }

  // Layout6 — Obsidian Codex (#090909 dark sanctuary, #c9a84c gold crest)
  if (layout === 'Layout6') {
    return (
      <>
        <style>{`
          @keyframes ob-diamond-rotate {
            0% { transform: rotate(45deg) scale(0.92); opacity: 0.7; }
            50% { transform: rotate(225deg) scale(1.06); opacity: 1; }
            100% { transform: rotate(405deg) scale(0.92); opacity: 0.7; }
          }
          @keyframes ob-pulse-ring {
            0%, 100% { transform: scale(0.9); opacity: 0.3; }
            50% { transform: scale(1.12); opacity: 0.75; }
          }
          .ob-diamond { animation: ob-diamond-rotate 3s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
          .ob-ring { animation: ob-pulse-ring 2.2s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) {
            .ob-diamond, .ob-ring { animation: none; }
          }
        `}</style>
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center h-screen px-6 select-none"
          style={{ backgroundColor: '#090909', color: '#c9a84c' }}
        >
          <div className="relative w-20 h-20 flex items-center justify-center mb-6">
            <div
              className="ob-ring absolute inset-0 rounded-full"
              style={{ border: '1px solid rgba(201, 168, 76, 0.35)' }}
            />
            <div
              className="ob-diamond w-9 h-9"
              style={{
                border: '1.5px solid #c9a84c',
                boxShadow: '0 0 22px rgba(201, 168, 76, 0.25)',
              }}
            />
          </div>
          <p
            className="text-xs uppercase tracking-[0.32em]"
            style={{ fontFamily: "'Space Mono', monospace", color: '#c9a84c' }}
          >
            Obsidian Codex
          </p>
        </div>
      </>
    );
  }

  // Layout7 — Aura Glassmorphism (#050512 deep navy, frosted prism + warm amber)
  if (layout === 'Layout7') {
    return (
      <>
        <style>{`
          @keyframes aura-breathe {
            0%, 100% { transform: scale(0.96); opacity: 0.75; }
            50% { transform: scale(1.06); opacity: 1; }
          }
          @keyframes aura-orbit {
            100% { transform: rotate(360deg); }
          }
          .aura-orb { animation: aura-breathe 2.6s ease-in-out infinite; }
          .aura-arc { animation: aura-orbit 1.8s linear infinite; }
          @media (prefers-reduced-motion: reduce) {
            .aura-orb, .aura-arc { animation: none; }
          }
        `}</style>
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center h-screen px-6 select-none"
          style={{
            background: 'radial-gradient(circle at 50% 45%, #11112b 0%, #050512 75%)',
            color: '#ffffff',
          }}
        >
          <div className="relative w-20 h-20 flex items-center justify-center mb-6">
            <div
              className="aura-orb absolute inset-1 rounded-2xl"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow: '0 0 32px rgba(245, 158, 11, 0.22)',
              }}
            />
            <div
              className="aura-arc absolute inset-0 rounded-full border-2 border-transparent"
              style={{ borderTopColor: '#f59e0b', borderRightColor: 'rgba(139, 92, 246, 0.6)' }}
            />
            <span className="relative text-sm font-semibold tracking-widest text-amber-300">
              BG
            </span>
          </div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/70">
            Entering Aura
          </p>
        </div>
      </>
    );
  }

  // Layout1 / Default — Professional
  return (
    <>
      <style>{`
        @keyframes pro-sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .pro-bar { animation: pro-sweep 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .pro-bar { animation: none; transform: translateX(0); }
        }
      `}</style>
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center h-screen bg-[#09090b] text-[#f4f4f5] px-6 select-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      >
        <div className="w-64 space-y-4 text-center">
          <p className="text-xs font-mono uppercase tracking-[0.26em] text-[#ff4d00]">
            Portfolio
          </p>
          <p className="text-base font-semibold tracking-tight text-zinc-100">
            Bhagwan Gire
          </p>
          <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden">
            <div className="pro-bar w-1/2 h-full bg-gradient-to-r from-[#ff4d00] via-amber-500 to-orange-400 rounded-full" />
          </div>
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-400">
            Loading...
          </p>
        </div>
      </div>
    </>
  );
};

export default Loader;
