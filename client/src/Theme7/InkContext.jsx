/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useGetPublicPortfolioQuery } from '../redux/api/adminExtendedApi';
import { INK_COLORS, loadSavedInkIndex, saveInkIndex } from './inkData';

const InkContext = createContext(null);

export const InkProvider = ({ children }) => {
  const { data: rawPublicData, isLoading } = useGetPublicPortfolioQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const [inkIndex, setInkIndex] = useState(() => loadSavedInkIndex());
  const [introInkHex] = useState(() => (INK_COLORS[loadSavedInkIndex()] || INK_COLORS[0]).hex);
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  });
  const [isDipping, setIsDipping] = useState(false);
  const [dipRequestCount, setDipRequestCount] = useState(0);
  const [heroDoodleHasInk, setHeroDoodleHasInk] = useState(false);
  const [sealStamped, setSealStamped] = useState(false);
  const [rebuildTick, setRebuildTick] = useState(0);

  // Shared DOM refs so the single InkEngine orchestrates everything with zero prop drilling
  const pageRef = useRef(null);
  const heroSectionRef = useRef(null);
  const heroGreetingRef = useRef(null);
  const heroCanvasRef = useRef(null);
  const doodleCanvasRef = useRef(null);
  const bottleRef = useRef(null);
  const sealRef = useRef(null);

  // Mutable live hover / doodle pointer state (no React re-renders per mousemove!)
  const heroPointerRef = useRef({ active: false, down: false, x: 0, y: 0 });
  const doodleClearRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const onChange = (e) => {
      setReducedMotion(e.matches);
      if (e.matches) setIntroDone(true);
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const currentInk = INK_COLORS[inkIndex] || INK_COLORS[0];

  // Push active ink colour to CSS variable for UI elements, links, pills, underlines
  useEffect(() => {
    document.documentElement.style.setProperty('--ink-color', currentInk.hex);
  }, [currentInk.hex]);

  const advanceInkColor = useCallback(() => {
    setInkIndex((prev) => {
      const next = (prev + 1) % INK_COLORS.length;
      saveInkIndex(next);
      return next;
    });
  }, []);

  const triggerBottleDip = useCallback(() => {
    if (isDipping) return;
    setDipRequestCount((c) => c + 1);
  }, [isDipping]);

  const finishIntro = useCallback(() => {
    setIntroDone(true);
  }, []);

  const clearHeroDoodle = useCallback(() => {
    doodleClearRef.current?.();
    setHeroDoodleHasInk(false);
  }, []);

  const requestRebuild = useCallback(() => {
    setRebuildTick((t) => t + 1);
  }, []);

  // Derive normalized admin-panel data ONLY (zero fake demo projects or invented handles)
  const portfolioData = useMemo(() => {
    const settings = rawPublicData?.settings || {};
    const profile = settings.profile || {};
    const socials = settings.socials || {};
    const features = settings.features || {};

    return {
      isLoading,
      profile: {
        displayName: profile.displayName || 'Bhagwan Gire',
        roleTitle: profile.roleTitle || 'Full-Stack & Mobile Developer',
        tagline:
          profile.tagline ||
          'Building Websites, Mobile Apps, REST APIs & Clean UIs That Feel Effortless.',
        bio:
          profile.bio ||
          'Full-Stack & Mobile Developer with internship experience and freelance projects built independently.',
        city: profile.city || '',
        email: profile.email || 'bhagwangire05@gmail.com',
        phone: profile.phone || '',
        availabilityStatus: profile.availabilityStatus || 'available',
        availabilityText: profile.availabilityText || '',
        resumeUrl: profile.resumeUrl || '',
        avatarUrl: profile.avatarUrl || '',
      },
      socials: {
        github: socials.github || '',
        linkedin: socials.linkedin || '',
        leetcode: socials.leetcode || '',
        twitter: socials.twitter || '',
        instagram: socials.instagram || '',
        website: socials.website || '',
      },
      features,
      projects:
        features.showProjects === false
          ? []
          : (rawPublicData?.projects || []).filter(
              (p) => p && p.status !== 'Draft' && p.status !== 'Archived'
            ),
      skills:
        features.showSkills === false
          ? []
          : (rawPublicData?.skills || []).filter((s) => s && s.visible !== false),
      experience:
        features.showExperience === false
          ? []
          : (rawPublicData?.experience || []).filter((e) => e && e.visible !== false),
      education:
        features.showEducation === false ? [] : rawPublicData?.education || [],
      certifications: (rawPublicData?.certifications || []).filter(
        (c) => c && c.visible !== false
      ),
      blogs:
        features.showBlog === false
          ? []
          : (rawPublicData?.blogs || []).filter((b) => b && b.status === 'Published'),
      testimonials:
        features.showTestimonials === false
          ? []
          : (rawPublicData?.testimonials || []).filter((t) => t && t.visible !== false),
    };
  }, [rawPublicData, isLoading]);

  const value = useMemo(
    () => ({
      inkIndex,
      currentInk,
      inkHex: currentInk.hex,
      introInkHex,
      advanceInkColor,
      isDipping,
      setIsDipping,
      dipRequestCount,
      triggerBottleDip,
      introDone,
      finishIntro,
      reducedMotion,
      heroDoodleHasInk,
      setHeroDoodleHasInk,
      clearHeroDoodle,
      doodleClearRef,
      sealStamped,
      setSealStamped,
      rebuildTick,
      requestRebuild,
      pageRef,
      heroSectionRef,
      heroGreetingRef,
      heroCanvasRef,
      doodleCanvasRef,
      bottleRef,
      sealRef,
      heroPointerRef,
      portfolioData,
    }),
    [
      inkIndex,
      currentInk,
      introInkHex,
      advanceInkColor,
      isDipping,
      dipRequestCount,
      triggerBottleDip,
      introDone,
      finishIntro,
      reducedMotion,
      heroDoodleHasInk,
      clearHeroDoodle,
      sealStamped,
      rebuildTick,
      requestRebuild,
      portfolioData,
    ]
  );

  return <InkContext.Provider value={value}>{children}</InkContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useInk = () => useContext(InkContext);
