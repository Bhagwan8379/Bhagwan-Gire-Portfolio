// eslint-disable-next-line no-unused-vars
import React, { lazy, Suspense, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { changeLayout } from '../redux/slice/authSlice';
import { useGetPublicPortfolioQuery, useTrackAnalyticsEventMutation } from '../redux/api/adminExtendedApi';
import { getTheme } from '../themes/themeRegistry';
import { getEnabledThemeIds, resolveAllowedLayout } from '../themes/themeVisibility';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PortfolioIntro from '../components/PortfolioIntro';
import InkShell from '../Theme7/InkShell';

const PortfolioShowcase = lazy(() => import('../components/PortfolioShowcase'));

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
    const [isDark, setIsDark] = useState(true);
    const [showIntro, setShowIntro] = useState(true);
    const { layout } = useSelector(state => state.auth)
    const dispatch = useDispatch()
    const [trackEvent] = useTrackAnalyticsEventMutation();
    const { data: publicData } = useGetPublicPortfolioQuery(undefined, {
        refetchOnMountOrArgChange: true,
        refetchOnFocus: true,
        refetchOnReconnect: true,
    });
    const features = publicData?.settings?.features || {};
    const seo = publicData?.settings?.seo || {};
    const enabledThemes = getEnabledThemeIds(features);
    const activeLayout = publicData?.settings?.features
        ? resolveAllowedLayout(layout, features)
        : (layout || 'Layout1');
    const cachedIntroAudio = (() => {
        try {
            return localStorage.getItem('pf_intro_audio_enabled') !== 'false';
        } catch {
            return true;
        }
    })();
    const introAudioEnabled = publicData?.settings?.features
        ? features.enableIntroAudio !== false
        : cachedIntroAudio;

    // Get current theme components
    const Theme = getTheme(activeLayout);
    const { Navbar, Hero, About, Projects, Contact, Footer } = Theme;

    const LayoutChanage = (arg) => {
        if (!enabledThemes.includes(arg)) return;
        dispatch(changeLayout(arg))
        try {
            trackEvent({ type: 'theme_switch', path: '/', label: arg, theme: arg }).unwrap().catch(() => { });
        } catch {
            // silent telemetry failure
        }
    }

    // Automatically move visitors off hidden themes or apply default theme once settings load
    useEffect(() => {
        if (!publicData?.settings?.features) return;
        if (!layout && activeLayout !== 'Layout1') {
            dispatch(changeLayout(activeLayout));
            return;
        }
        if (layout && !enabledThemes.includes(layout)) {
            dispatch(changeLayout(activeLayout));
        }
    }, [publicData?.settings?.features, layout, activeLayout, enabledThemes, dispatch]);

    // Track real portfolio page view once per load
    useEffect(() => {
        try {
            let sid = sessionStorage.getItem('pf_sid');
            if (!sid) {
                sid = `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
                sessionStorage.setItem('pf_sid', sid);
            }
            trackEvent({
                type: 'page_view',
                path: window.location.pathname,
                theme: layout || 'Layout1',
                referrer: document.referrer ? new URL(document.referrer).hostname : 'Direct',
                sessionId: sid,
            }).unwrap().catch(() => { });
        } catch {
            // silent telemetry failure
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Lenis Smooth Scroll Initialization for Layout1, Layout6, and Layout8
    // (Disabled for Layout7 Ink Portfolio so native scroll tracks the pen and rewinds accurately)
    useEffect(() => {
        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if ((activeLayout === 'Layout1' || activeLayout === 'Layout6' || activeLayout === 'Layout8') && !prefersReducedMotion) {
            const lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                gestureOrientation: 'vertical',
                normalizeWheel: true,
                smoothWheel: true
            });

            lenis.on('scroll', ScrollTrigger.update);

            const tick = (time) => {
                lenis.raf(time * 1000);
            };

            gsap.ticker.add(tick);
            gsap.ticker.lagSmoothing(0);

            return () => {
                lenis.destroy();
                gsap.ticker.remove(tick);
            };
        }
    }, [activeLayout]);

    useEffect(() => {
        // Remove all theme-specific classes first
        document.body.classList.remove('theme-atelier3d', 'theme-precision', 'theme-obsidian', 'theme-aura', 'theme-ink', 'theme-living-universe');

        // Set base class and add layout-specific class
        document.body.className = activeLayout === 'Layout7' ? 'light' : (isDark ? 'dark' : 'light');

        if (activeLayout === 'Layout1') document.body.classList.add('theme-atelier3d');
        if (activeLayout === 'Layout6') document.body.classList.add('theme-obsidian');
        if (activeLayout === 'Layout7') document.body.classList.add('theme-ink');
        if (activeLayout === 'Layout8') document.body.classList.add('theme-living-universe');
    }, [isDark, activeLayout]);

    useEffect(() => {
        if (!publicData?.settings?.features) return;
        try {
            localStorage.setItem(
                'pf_intro_audio_enabled',
                String(publicData.settings.features.enableIntroAudio !== false)
            );
        } catch {
            // ignore storage errors
        }
    }, [publicData?.settings?.features]);

    useEffect(() => {
        if (seo.metaTitle) {
            document.title = seo.metaTitle;
        }
        const setMeta = (name, content) => {
            if (!content) return;
            let el = document.querySelector(`meta[name="${name}"]`);
            if (!el) {
                el = document.createElement('meta');
                el.setAttribute('name', name);
                document.head.appendChild(el);
            }
            el.setAttribute('content', content);
        };
        setMeta('description', seo.metaDescription);
        setMeta('keywords', seo.keywords);
    }, [seo.metaTitle, seo.metaDescription, seo.keywords]);

    useEffect(() => {
        window.scrollTo(0, 0);
        ScrollTrigger.refresh();
    }, [activeLayout]);

    useEffect(() => {
        if (!publicData) return undefined;
        const id = window.setTimeout(() => ScrollTrigger.refresh(), 180);
        return () => window.clearTimeout(id);
    }, [publicData]);

    const isInkTheme = activeLayout === 'Layout7';

    const wrapperClass = isInkTheme
        ? 'min-h-screen bg-[#f6f2e9] text-[#16161a]'
        : activeLayout === 'Layout8'
            ? 'min-h-screen bg-[#f1f1f1] text-[#2b2b2b]'
            : activeLayout === 'Layout1'
                ? `min-h-screen transition-colors duration-300 ${isDark ? 'bg-[#0a0c12] text-[#f4f4f6]' : 'bg-[#f6f4ef] text-[#17181c]'}`
                : `min-h-screen transition-colors duration-300 ${isDark ? 'bg-black text-white' : 'bg-white text-gray-900'}`;

    const maintenanceBanner = features.maintenanceMode ? (
        <div
            role="status"
            className="w-full px-4 py-2 text-center text-xs font-semibold tracking-wide bg-amber-500 text-black relative z-[200]"
        >
            {features.maintenanceMessage || 'Portfolio is currently receiving an upgrade. Back shortly!'}
        </div>
    ) : null;

    if (isInkTheme) {
        return (
            <div className={wrapperClass}>
                {maintenanceBanner}
                <InkShell>
                    <Navbar themelayout={activeLayout} layout={activeLayout} LayoutChanage={LayoutChanage} enabledThemes={enabledThemes} isDark={false} setIsDark={setIsDark} />
                    <Hero isDark={false} />
                    <About isDark={false} />
                    {features.showProjects !== false && <Projects isDark={false} />}
                    <Contact isDark={false} />
                    <Footer isDark={false} />
                </InkShell>
            </div>
        );
    }

    return (
        <div className={wrapperClass}>
            {showIntro && (
                <PortfolioIntro
                    layout={activeLayout}
                    audioEnabled={introAudioEnabled}
                    onComplete={() => setShowIntro(false)}
                />
            )}
            {maintenanceBanner}
            <Navbar themelayout={activeLayout} layout={activeLayout} LayoutChanage={LayoutChanage} enabledThemes={enabledThemes} isDark={isDark} setIsDark={setIsDark} />
            <Hero isDark={isDark} />
            <About isDark={isDark} />
            {features.showProjects !== false && <Projects isDark={isDark} />}
            <Suspense fallback={null}>
                <PortfolioShowcase layout={activeLayout} isDark={isDark} data={publicData} />
            </Suspense>
            {features.enableContactForm !== false && <Contact isDark={isDark} />}
            <Footer isDark={isDark} />
        </div>
    )
}

export default Home





