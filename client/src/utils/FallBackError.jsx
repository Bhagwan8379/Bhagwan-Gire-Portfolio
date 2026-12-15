/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';
const FallBackError = ({ error, resetErrorBoundary }) => {
    console.warn(error)

    return (
        <div
            className="min-h-screen w-full bg-[#f1f1f1] text-[#2b2b2b] flex items-center justify-center p-6"
            style={{
                backgroundImage: 'radial-gradient(rgba(43, 43, 43, 0.13) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
                fontFamily: "'Instrument Sans', 'Inter', sans-serif",
            }}
        >
            <div className="max-w-md w-full rounded-[24px] bg-[#fafafa] border border-[rgba(43,43,43,0.14)] p-9 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#666666]" style={{ fontFamily: "'Space Mono', monospace" }}>
                    <span className="w-2 h-2 rounded-full bg-[#e5484d]" />
                    <span>Render Recovery</span>
                </div>
                <h2
                    className="text-3xl font-normal text-[#141414]"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                    Something went wrong.
                </h2>
                <p className="text-sm text-[#525252] leading-relaxed">
                    {error?.message || 'An unexpected rendering issue occurred.'}
                </p>
                <button
                    type="button"
                    onClick={resetErrorBoundary}
                    className="px-6 py-3 rounded-full bg-[#141518] text-white text-xs uppercase tracking-[0.12em] hover:bg-[#fc4778] transition-colors cursor-pointer"
                    style={{ fontFamily: "'Space Mono', monospace" }}
                >
                    Try again
                </button>
            </div>
        </div>
    )
}

export default FallBackError
