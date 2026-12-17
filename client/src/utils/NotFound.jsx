// eslint-disable-next-line no-unused-vars
import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => {
    const reduxLayout = useSelector((state) => state?.auth?.layout);
    let activeLayout = reduxLayout;
    if (!activeLayout) {
        try {
            const raw = localStorage.getItem('Layout');
            activeLayout = raw ? JSON.parse(raw) : 'Layout1';
        } catch {
            activeLayout = 'Layout1';
        }
    }

    if (activeLayout === 'Layout8') {
        return (
            <div
                className="min-h-screen w-full bg-[#f1f1f1] text-[#2b2b2b] flex items-center justify-center p-6"
                style={{
                    backgroundImage: 'radial-gradient(rgba(43, 43, 43, 0.13) 1px, transparent 1px)',
                    backgroundSize: '22px 22px',
                    fontFamily: "'Instrument Sans', 'Inter', sans-serif",
                }}
            >
                <div className="max-w-lg w-full rounded-[26px] bg-[#fafafa] border border-[rgba(43,43,43,0.13)] p-10 sm:p-12 text-center space-y-6 shadow-[0_24px_60px_rgba(0,0,0,0.06)]">
                    <span
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[rgba(43,43,43,0.12)] text-[11px] uppercase tracking-[0.16em] text-[#666666]"
                        style={{ fontFamily: "'Space Mono', monospace" }}
                    >
                        <span className="w-2 h-2 rounded-full bg-[#fc4778]" />
                        Error 404
                    </span>

                    <h1
                        className="text-6xl sm:text-7xl font-normal text-[#141414] tracking-tight"
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                        Page not found.
                    </h1>

                    <p className="text-sm sm:text-base text-[#525252] leading-relaxed max-w-sm mx-auto">
                        The route you requested doesn&rsquo;t exist or has been moved. Let&rsquo;s take you back to the studio.
                    </p>

                    <div className="pt-2">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#141518] text-white hover:bg-[#fc4778] transition-colors text-xs uppercase tracking-[0.12em] font-bold"
                            style={{ fontFamily: "'Space Mono', monospace" }}
                        >
                            <ArrowLeft size={14} />
                            <span>Return to Home</span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className="min-h-screen w-full bg-[#09090b] text-[#f4f4f5] flex items-center justify-center p-6"
            style={{
                backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
                backgroundSize: '46px 46px',
                fontFamily: "'Instrument Sans', 'Inter', sans-serif",
            }}
        >
            <div className="max-w-lg w-full rounded-[28px] bg-[#141418]/92 backdrop-blur-xl border border-[#ff4d00]/30 p-10 sm:p-12 text-center space-y-6 shadow-2xl">
                <span
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] uppercase tracking-[0.2em] text-[#ff4d00]"
                    style={{ fontFamily: "'Space Mono', monospace" }}
                >
                    <span className="w-2 h-2 rounded-full bg-[#ff4d00] animate-pulse" />
                    Error 404
                </span>

                <h1
                    className="text-5xl sm:text-7xl font-black tracking-tight bg-gradient-to-r from-[#ff4d00] via-amber-400 to-white bg-clip-text text-transparent"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                    Not Found.
                </h1>

                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-sm mx-auto">
                    Sorry, the page you are looking for does not exist. Let&rsquo;s go back to the home page.
                </p>

                <div className="pt-2">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#ff4d00] text-white hover:brightness-110 transition-all text-xs uppercase tracking-[0.14em] font-bold shadow-lg"
                        style={{ fontFamily: "'Space Mono', monospace" }}
                    >
                        <ArrowLeft size={14} />
                        <span>Back to Home</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
