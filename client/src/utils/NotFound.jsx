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

    const styles = {
        page: {
            height: '100vh',
            width: '100%',
            background: 'radial-gradient(circle at top, #1a0033 0%, #0a001a 100%)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'hidden',
            position: 'relative',
            fontFamily: "'Poppins', sans-serif",
            color: '#fff',
        },
        shimmerText: {
            fontSize: '140px',
            fontWeight: 'bold',
            background: 'linear-gradient(90deg, #ff4ecd, #fff500, #ff77e9)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: 'shimmer 4s infinite linear',
            letterSpacing: '10px',
        },
        container: {
            padding: '50px',
            borderRadius: '30px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 0 40px rgba(255, 110, 220, 0.3)',
            textAlign: 'center',
            zIndex: 2,
            animation: 'fadeUp 1.2s ease-out forwards',
        },
        subtitle: {
            fontSize: '26px',
            marginTop: '10px',
            fontWeight: '600',
            color: '#ff77e9',
        },
        description: {
            fontSize: '16px',
            maxWidth: '400px',
            margin: '20px auto',
            color: '#fefefe',
            opacity: 0.85,
        },
        button: {
            marginTop: '30px',
            padding: '14px 36px',
            fontSize: '16px',
            borderRadius: '50px',
            border: 'none',
            background: 'linear-gradient(to right, #ff4ecd, #fff500)',
            color: '#000',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            boxShadow: '0 0 20px rgba(255, 118, 255, 0.4)',
        },
        particles: {
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 0,
            left: 0,
            backgroundImage:
                'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            zIndex: 0,
            animation: 'floatBg 60s linear infinite',
        },
        keyframes: `
      @keyframes shimmer {
        0% { background-position: -600px 0; }
        100% { background-position: 600px 0; }
      }
      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(40px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes floatBg {
        0% { background-position: 0 0; }
        100% { background-position: 100px 100px; }
      }
    `,
    };

    return (
        <div style={styles.page}>
            <style>{styles.keyframes}</style>
            <div style={styles.particles}></div>

            <div style={styles.container}>
                <h1 style={styles.shimmerText}>404</h1>
                <p style={styles.subtitle}>Page Not Found</p>
                <p style={styles.description}>
                    This page is off-limits. You’re outside the velvet ropes. Let’s get you back to the spotlight.
                </p>
                <Link
                    to="/"
                    style={styles.button}
                    onMouseEnter={(e) => {
                        e.target.style.transform = 'scale(1.05)';
                        e.target.style.boxShadow = '0 0 30px rgba(255, 255, 150, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'scale(1)';
                        e.target.style.boxShadow = '0 0 20px rgba(255, 118, 255, 0.4)';
                    }}
                >
                    Return to Home
                </Link>
            </div>
        </div>
    );
};

export default NotFound;
