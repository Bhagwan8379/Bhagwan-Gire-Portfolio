/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { logoutAdmin } from "../redux/slice/authSlice";

const Protected = ({ compo }) => {
  const { admin, layout } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const activeLayout = layout || "Layout1";

  useEffect(() => {
    const handleAuthExpired = () => {
      dispatch(logoutAdmin());
      toast.error("Session expired. Please sign in again.", {
        id: "admin-auth-expired",
      });
    };
    window.addEventListener("admin-auth-expired", handleAuthExpired);
    return () => window.removeEventListener("admin-auth-expired", handleAuthExpired);
  }, [dispatch]);

  if (admin) return <>{compo}</>;

  // Theme-matched Access Gate
  if (activeLayout === "Layout8") {
    return (
      <div
        className="min-h-screen w-full bg-[#f1f1f1] text-[#2b2b2b] flex items-center justify-center p-6"
        style={{
          backgroundImage: 'radial-gradient(rgba(43, 43, 43, 0.13) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          fontFamily: "'Instrument Sans', 'Inter', sans-serif",
        }}
      >
        <div className="max-w-md w-full rounded-[24px] border border-[rgba(43,43,43,0.14)] bg-[#fafafa] p-9 sm:p-10 space-y-6 shadow-[0_24px_60px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#666666]" style={{ fontFamily: "'Space Mono', monospace" }}>
            <span className="w-2 h-2 rounded-full bg-[#fc4778]" />
            <span>Restricted Area</span>
          </div>
          <h1
            className="text-4xl font-normal text-[#141414]"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Admin Sign-In Required
          </h1>
          <p className="text-sm text-[#525252] leading-relaxed">
            Please authenticate from the main portfolio to access the admin
            dashboard.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-full bg-[#141518] text-white text-xs uppercase tracking-[0.12em] hover:bg-[#fc4778] transition-colors cursor-pointer"
            style={{ fontFamily: "'Space Mono', monospace" }}
          >
            Return to Portfolio
          </button>
        </div>
      </div>
    );
  }

  if (activeLayout === "Layout6") {
    return (
      <div className="min-h-screen w-full bg-[#090909] text-[#e5e5e5] flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[#c9a84c]/30 bg-[#111111] p-10 text-center space-y-5">
          <h1 className="text-3xl font-semibold text-[#c9a84c] tracking-wide">
            Access Restricted
          </h1>
          <p className="text-sm text-neutral-400">
            Admin credentials are required to enter the Obsidian Codex console.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-6 py-2.5 border border-[#c9a84c] text-[#c9a84c] text-xs uppercase tracking-widest hover:bg-[#c9a84c] hover:text-black transition-colors cursor-pointer"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  if (activeLayout === "Layout7") {
    return (
      <div
        className="min-h-screen w-full flex items-center justify-center p-6 text-[#16161a]"
        style={{
          backgroundColor: "#f6f2e9",
          backgroundImage: "radial-gradient(#d8d0bf 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      >
        <div className="max-w-md w-full p-10 rounded-2xl text-center space-y-5 border border-[#16161a]/12 bg-[#fffdf8] shadow-[0_18px_42px_rgba(22,22,26,0.08)]">
          <h1
            className="text-5xl font-bold text-[#1b2560]"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            Access Denied
          </h1>
          <p className="text-sm text-[#6c675d]">
            Please log in as an administrator to continue.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-full bg-[#16161a] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#1b2560] transition-colors cursor-pointer"
          >
            Go Back Home
          </button>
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
        backgroundSize: '44px 44px',
      }}
    >
      <div className="max-w-md w-full rounded-3xl border border-[#ff4d00]/30 bg-[#141418]/90 backdrop-blur-xl p-10 text-center space-y-5 shadow-2xl">
        <span className="inline-block text-[11px] font-mono uppercase tracking-[0.22em] text-[#ff4d00]">
          Admin Only
        </span>
        <h1 className="text-3xl font-bold text-zinc-100">Access Denied</h1>
        <p className="text-sm text-zinc-400">
          Please log in via Admin Login in the footer to open this page.
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="px-7 py-3 rounded-full bg-[#ff4d00] text-white text-xs font-semibold uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default Protected;
