/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    LayoutDashboard,
    FolderKanban,
    Cpu,
    Briefcase,
    GraduationCap,
    Award,
    FileCheck2,
    FileText,
    Quote,
    Inbox,
    Mail,
    MessageCircle,
    BarChart3,
    Settings,
    ShieldCheck,
    Bell,
    Search,
    Sun,
    Moon,
    Menu,
    X,
    ExternalLink,
    LogOut,
    Palette,
    Check,
    Download,
    ChevronDown,
    PanelLeftClose,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAdminLogoutMutation } from '../../redux/api/authApi';
import { useGetAllMessagesQuery, useMarkAllMessagesReadMutation } from '../../redux/api/contactApi';
import { useGetAllProjectsQuery } from '../../redux/api/projectsApi';
import { useGetAllBlogsQuery, useGetAllCertificationsQuery, useGetSiteSettingsQuery, useLazyExportBackupQuery } from '../../redux/api/adminExtendedApi';
import { changeLayout } from '../../redux/slice/authSlice';
import { ThemeContext } from './ThemeContext';
import CommandPaletteModal from './components/CommandPaletteModal';
import AdminWelcomeIntro from './components/AdminWelcomeIntro';
import AdminLogoutIntro from './components/AdminLogoutIntro';
import './adminTheme.css';

const NAV_GROUPS = [
    {
        title: 'Overview',
        items: [
            { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
        ],
    },
    {
        title: 'Content Studio',
        items: [
            { to: '/admin/projects', label: 'Projects', icon: FolderKanban, countKey: 'projects' },
            { to: '/admin/skills', label: 'Skills & Stack', icon: Cpu },
            { to: '/admin/experience', label: 'Experience', icon: Briefcase },
            { to: '/admin/education', label: 'Education', icon: GraduationCap },
            { to: '/admin/certifications', label: 'Certifications', icon: Award, countKey: 'certifications' },
            { to: '/admin/resume', label: 'Resume', icon: FileCheck2 },
            { to: '/admin/blog', label: 'Blog & Notes', icon: FileText, countKey: 'drafts' },
            { to: '/admin/testimonials', label: 'Testimonials', icon: Quote },
        ],
    },
    {
        title: 'Communication',
        items: [
            { to: '/admin/contact', label: 'Contact Inbox', icon: Inbox, countKey: 'unread', badgeTone: 'accent' },
            { to: '/admin/emails', label: 'Email Studio', icon: Mail },
            { to: '/admin/whatsapp', label: 'WhatsApp Studio', icon: MessageCircle },
        ],
    },
    {
        title: 'Insights & System',
        items: [
            { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
            { to: '/admin/settings', label: 'Site Settings', icon: Settings },
            { to: '/admin/security', label: 'Security & Logs', icon: ShieldCheck },
        ],
    },
];

const THEMES = [
    { id: 'Layout1', label: 'Motion Studio', tag: 'Vermilion' },
    { id: 'Layout6', label: 'Obsidian Codex', tag: 'Royal Gold' },
    { id: 'Layout7', label: 'Ink Portfolio', tag: 'Blue-Black' },
    { id: 'Layout8', label: 'Editorial Studio', tag: 'Coral Ink' },
];

const Layout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { admin, layout } = useSelector((state) => state.auth);
    const activeLayout = layout || 'Layout1';

    const [isDesktop, setIsDesktop] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
    );
    const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
    );
    const [isDark, setIsDark] = useState(activeLayout !== 'Layout8');
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [showLogoutIntro, setShowLogoutIntro] = useState(false);
    const [Logout, { isLoading: isLoggingOut }] = useAdminLogoutMutation();

    const handleFinalizeLogout = async () => {
        try {
            await Logout().unwrap();
            toast.success('Signed out of Admin Studio');
            navigate('/', { replace: true });
        } catch {
            setShowLogoutIntro(false);
            toast.error('Logout failed. Please try again.');
        }
    };
    const [showWelcomeIntro, setShowWelcomeIntro] = useState(() => {
        try {
            return sessionStorage.getItem('adm_welcome_intro') === '1';
        } catch {
            return false;
        }
    });

    const { data: messages = [] } = useGetAllMessagesQuery();
    const { data: projects = [] } = useGetAllProjectsQuery();
    const { data: blogs = [] } = useGetAllBlogsQuery();
    const { data: certifications = [] } = useGetAllCertificationsQuery();
    const { data: siteSettings } = useGetSiteSettingsQuery();
    const [triggerExportBackup] = useLazyExportBackupQuery();

    const unreadMessages = messages.filter((m) => (m.status || 'unread') === 'unread');
    const draftBlogs = blogs.filter((b) => b.status === 'Draft');

    const counts = {
        unread: unreadMessages.length,
        projects: projects.length,
        drafts: draftBlogs.length,
        certifications: certifications.length,
    };

    useEffect(() => {
        const handleResize = () => {
            const desktop = window.innerWidth >= 1024;
            setIsDesktop(desktop);
            if (!desktop) setIsSidebarOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (!isDesktop) {
            setIsSidebarOpen(false);
        }
    }, [location.pathname, isDesktop]);

    useEffect(() => {
        if (activeLayout === 'Layout8' || activeLayout === 'Layout7') {
            setIsDark(false);
        } else if (activeLayout === 'Layout6') {
            setIsDark(true);
        }
    }, [activeLayout]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setPaletteOpen((prev) => !prev);
            }
            if (e.key === 'Escape') {
                setPaletteOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
    const toggleTheme = () => setIsDark((prev) => !prev);

    const handleExportBackup = async () => {
        try {
            toast.info('Preparing full portfolio backup...');
            const data = await triggerExportBackup().unwrap();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Full portfolio JSON backup downloaded!');
        } catch {
            toast.error('Could not export backup.');
        }
    };

    const currentPageLabel = (() => {
        for (const group of NAV_GROUPS) {
            for (const item of group.items) {
                if (item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to)) {
                    return item.label;
                }
            }
        }
        return 'Admin Console';
    })();

    const availability = siteSettings?.profile?.availabilityStatus || 'available';
    const availabilityLabel = siteSettings?.profile?.availabilityText || 'Available for Work';

    return (
        <div
            data-adm-theme={activeLayout}
            data-adm-mode={isDark ? 'dark' : 'light'}
            className="admin-shell flex min-h-screen transition-colors duration-300"
        >
            {/* Mobile Backdrop */}
            {!isDesktop && isSidebarOpen && (
                <div
                    onClick={() => setIsSidebarOpen(false)}
                    className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 h-full z-40 w-[264px] transition-transform duration-300 ease-out border-r flex flex-col adm-card-solid ${
                    isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
                style={{ borderColor: 'var(--adm-border)' }}
            >
                <Sidebar
                    admin={admin}
                    counts={counts}
                    currentPath={location.pathname}
                    onCloseMobile={() => !isDesktop && setIsSidebarOpen(false)}
                    availability={availability}
                    availabilityLabel={availabilityLabel}
                    onRequestLogout={() => setShowLogoutIntro(true)}
                    isLoggingOut={isLoggingOut || showLogoutIntro}
                />
            </aside>

            {/* Main Content */}
            <div
                className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
                    isDesktop && isSidebarOpen ? 'lg:ml-[264px]' : 'ml-0'
                }`}
            >
                <AdminNavbar
                    isDark={isDark}
                    toggleTheme={toggleTheme}
                    toggleSidebar={toggleSidebar}
                    isSidebarOpen={isSidebarOpen}
                    currentPageLabel={currentPageLabel}
                    activeLayout={activeLayout}
                    onChangeLayout={(id) => {
                        dispatch(changeLayout(id));
                        toast.success(`Switched theme to ${THEMES.find((t) => t.id === id)?.label || id}`);
                    }}
                    onOpenPalette={() => setPaletteOpen(true)}
                    unreadMessages={unreadMessages}
                    onExportBackup={handleExportBackup}
                    navigate={navigate}
                />

                <ThemeContext.Provider value={{ isDark, toggleTheme, activeLayout }}>
                    <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
                        <Outlet />
                    </main>
                </ThemeContext.Provider>
            </div>

            <CommandPaletteModal
                open={paletteOpen}
                onClose={() => setPaletteOpen(false)}
                isDark={isDark}
                toggleTheme={toggleTheme}
                onExportBackup={handleExportBackup}
            />

            {showWelcomeIntro && (
                <AdminWelcomeIntro
                    adminName={admin?.name || 'Bhagwan Gire'}
                    layout={activeLayout}
                    onComplete={() => {
                        try {
                            sessionStorage.removeItem('adm_welcome_intro');
                        } catch {
                            // ignore storage errors
                        }
                        setShowWelcomeIntro(false);
                    }}
                />
            )}
            {showLogoutIntro && (
                <AdminLogoutIntro
                    adminName={admin?.name || 'Bhagwan Gire'}
                    onComplete={handleFinalizeLogout}
                />
            )}
        </div>
    );
};

const Sidebar = ({ admin, counts, currentPath, onCloseMobile, availability, availabilityLabel, onRequestLogout, isLoggingOut }) => {

    const statusDotColor =
        availability === 'available' ? '#10b981' : availability === 'freelance' ? '#f59e0b' : '#ef4444';

    return (
        <div className="flex flex-col h-full">
            {/* Brand Header */}
            <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                <Link to="/admin" className="flex items-center gap-3 min-w-0">
                    <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0"
                        style={{
                            background: 'var(--adm-accent)',
                            color: 'var(--adm-accent-fg)',
                            boxShadow: '0 8px 20px var(--adm-accent-soft)',
                        }}
                    >
                        BG
                    </div>
                    <div className="min-w-0">
                        <div className="text-sm font-extrabold tracking-tight truncate" style={{ color: 'var(--adm-ink)' }}>
                            STUDIO ADMIN
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: statusDotColor }} />
                            <span className="adm-mono text-[9.5px] uppercase tracking-wider truncate" style={{ color: 'var(--adm-muted)' }}>
                                {availabilityLabel}
                            </span>
                        </div>
                    </div>
                </Link>
                <button
                    type="button"
                    onClick={onCloseMobile}
                    className="lg:hidden p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
                >
                    <X size={16} />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                {NAV_GROUPS.map((group) => (
                    <div key={group.title} className="space-y-1">
                        <div
                            className="px-3 pb-1 adm-mono text-[10px] uppercase tracking-[0.18em] font-bold opacity-70"
                            style={{ color: 'var(--adm-muted)' }}
                        >
                            {group.title}
                        </div>
                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const isActive = item.exact
                                ? currentPath === item.to
                                : currentPath.startsWith(item.to);
                            const count = item.countKey ? counts[item.countKey] : 0;

                            return (
                                <Link
                                    key={item.to}
                                    to={item.to}
                                    onClick={onCloseMobile}
                                    className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150 group"
                                    style={{
                                        background: isActive ? 'var(--adm-accent-soft)' : 'transparent',
                                        color: isActive ? 'var(--adm-accent)' : 'var(--adm-ink)',
                                        border: isActive
                                            ? '1px solid var(--adm-border-strong)'
                                            : '1px solid transparent',
                                    }}
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <Icon
                                            size={16}
                                            className="shrink-0 transition-transform group-hover:scale-105"
                                            style={{ color: isActive ? 'var(--adm-accent)' : 'var(--adm-muted)' }}
                                        />
                                        <span className="truncate">{item.label}</span>
                                    </div>
                                    {count > 0 && (
                                        <span
                                            className="adm-mono text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                                            style={{
                                                background:
                                                    item.badgeTone === 'accent'
                                                        ? 'var(--adm-accent)'
                                                        : 'var(--adm-surface-2)',
                                                color:
                                                    item.badgeTone === 'accent'
                                                        ? 'var(--adm-accent-fg)'
                                                        : 'var(--adm-muted)',
                                            }}
                                        >
                                            {count}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            {/* Footer Profile + Logout */}
            <div className="p-3 border-t space-y-2.5" style={{ borderColor: 'var(--adm-border)' }}>
                <div
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl border"
                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                >
                    <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0"
                        style={{ background: 'var(--adm-accent-soft)', color: 'var(--adm-accent)' }}
                    >
                        {(admin?.name || 'BG').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate" style={{ color: 'var(--adm-ink)' }}>
                            {admin?.name || 'Bhagwan Gire'}
                        </div>
                        <div className="text-[11px] truncate" style={{ color: 'var(--adm-muted)' }}>
                            {admin?.email || 'Super Admin'}
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={onRequestLogout}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/35"
                    style={{
                        borderColor: 'var(--adm-border)',
                        color: 'var(--adm-muted)',
                    }}
                >
                    <LogOut size={14} />
                    <span>{isLoggingOut ? 'Signing Out...' : 'Sign Out'}</span>
                </button>
            </div>
        </div>
    );
};

const AdminNavbar = ({
    isDark,
    toggleTheme,
    toggleSidebar,
    isSidebarOpen,
    currentPageLabel,
    activeLayout,
    onChangeLayout,
    onOpenPalette,
    unreadMessages,
    onExportBackup,
    navigate,
}) => {
    const admin = useSelector((state) => state.auth.admin);
    const [notifOpen, setNotifOpen] = useState(false);
    const [themeOpen, setThemeOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [markAllRead] = useMarkAllMessagesReadMutation();
    const navRef = useRef(null);

    useEffect(() => {
        const onOutside = (e) => {
            if (!navRef.current?.contains(e.target)) {
                setNotifOpen(false);
                setThemeOpen(false);
                setProfileOpen(false);
            }
        };
        window.addEventListener('pointerdown', onOutside);
        return () => window.removeEventListener('pointerdown', onOutside);
    }, []);

    return (
        <header
            ref={navRef}
            className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b flex items-center justify-between gap-3 adm-card transition-all duration-300"
            style={{
                borderColor: 'var(--adm-border)',
            }}
        >
            <div className="flex items-center gap-3 min-w-0">
                <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label="Toggle sidebar"
                    className="w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors hover:border-[var(--adm-accent)]"
                    style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}
                >
                    {isSidebarOpen ? <PanelLeftClose size={17} /> : <Menu size={17} />}
                </button>

                <div className="min-w-0">
                    <div className="text-sm sm:text-base font-extrabold truncate" style={{ color: 'var(--adm-ink)' }}>
                        {currentPageLabel}
                    </div>
                </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0">
                {/* Command Search */}
                <button
                    type="button"
                    onClick={onOpenPalette}
                    className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs cursor-pointer transition-colors hover:border-[var(--adm-accent)]"
                    style={{
                        borderColor: 'var(--adm-border)',
                        background: 'var(--adm-surface-2)',
                        color: 'var(--adm-muted)',
                    }}
                >
                    <Search size={13} />
                    <span>Quick Search...</span>
                    <kbd
                        className="adm-mono text-[10px] px-1.5 py-0.5 rounded border"
                        style={{ borderColor: 'var(--adm-border)' }}
                    >
                        Ctrl K
                    </kbd>
                </button>

                {/* Live Site */}
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors hover:border-[var(--adm-accent)]"
                    style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)', color: 'var(--adm-ink)' }}
                >
                    <span>Live Site</span>
                    <ExternalLink size={12} style={{ color: 'var(--adm-accent)' }} />
                </a>

                {/* Theme Switcher */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setThemeOpen((p) => !p);
                            setNotifOpen(false);
                            setProfileOpen(false);
                        }}
                        title="Switch Portfolio Theme"
                        className="h-9 px-2.5 rounded-xl border flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                        style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}
                    >
                        <Palette size={14} style={{ color: 'var(--adm-accent)' }} />
                        <span className="hidden xl:inline">{THEMES.find((t) => t.id === activeLayout)?.label || 'Theme'}</span>
                    </button>

                    {themeOpen && (
                        <div className="absolute right-0 mt-2 w-52 rounded-2xl p-1.5 adm-card-solid z-50 space-y-0.5">
                            <div className="px-2.5 py-1 adm-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--adm-muted)' }}>
                                Studio Theme
                            </div>
                            {THEMES.map((t) => {
                                const active = activeLayout === t.id;
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => {
                                            onChangeLayout(t.id);
                                            setThemeOpen(false);
                                        }}
                                        className="w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-left cursor-pointer"
                                        style={{
                                            background: active ? 'var(--adm-accent-soft)' : 'transparent',
                                            color: active ? 'var(--adm-accent)' : 'var(--adm-ink)',
                                        }}
                                    >
                                        <div>
                                            <div className="text-xs font-bold">{t.label}</div>
                                            <div className="adm-mono text-[9.5px]" style={{ color: 'var(--adm-muted)' }}>
                                                {t.tag}
                                            </div>
                                        </div>
                                        {active && <Check size={13} />}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Dark/Light Mode */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    className="w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
                    style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}
                >
                    {isDark ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} style={{ color: 'var(--adm-accent)' }} />}
                </button>

                {/* Notifications */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setNotifOpen((p) => !p);
                            setThemeOpen(false);
                            setProfileOpen(false);
                        }}
                        title="Unread Inquiries"
                        className="w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer relative"
                        style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}
                    >
                        <Bell size={15} />
                        {unreadMessages.length > 0 && (
                            <span
                                className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
                                style={{ background: 'var(--adm-accent)', color: 'var(--adm-accent-fg)' }}
                            >
                                {unreadMessages.length}
                            </span>
                        )}
                    </button>

                    {notifOpen && (
                        <div className="absolute right-0 mt-2 w-80 rounded-2xl p-3 adm-card-solid z-50 space-y-2.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold">Unread Inquiries ({unreadMessages.length})</span>
                                {unreadMessages.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => markAllRead()}
                                        className="text-[11px] font-semibold cursor-pointer hover:underline"
                                        style={{ color: 'var(--adm-accent)' }}
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            <div className="max-h-60 overflow-y-auto space-y-1.5">
                                {unreadMessages.length === 0 ? (
                                    <p className="text-xs py-4 text-center" style={{ color: 'var(--adm-muted)' }}>
                                        All caught up! No unread messages.
                                    </p>
                                ) : (
                                    unreadMessages.slice(0, 5).map((m) => (
                                        <button
                                            key={m._id}
                                            type="button"
                                            onClick={() => {
                                                setNotifOpen(false);
                                                navigate('/admin/contact');
                                            }}
                                            className="w-full text-left p-2.5 rounded-xl border transition-colors hover:border-[var(--adm-accent)] cursor-pointer"
                                            style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}
                                        >
                                            <div className="text-xs font-bold truncate">{m.name}</div>
                                            <div className="text-[11px] truncate" style={{ color: 'var(--adm-muted)' }}>
                                                {m.message}
                                            </div>
                                        </button>
                                    ))
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setNotifOpen(false);
                                    navigate('/admin/contact');
                                }}
                                className="w-full py-2 rounded-xl text-xs font-bold cursor-pointer"
                                style={{ background: 'var(--adm-accent-soft)', color: 'var(--adm-accent)' }}
                            >
                                Open Contact Inbox →
                            </button>
                        </div>
                    )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setProfileOpen((p) => !p);
                            setNotifOpen(false);
                            setThemeOpen(false);
                        }}
                        className="h-9 pl-1.5 pr-2.5 rounded-xl border flex items-center gap-2 cursor-pointer"
                        style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}
                    >
                        <span
                            className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-extrabold"
                            style={{ background: 'var(--adm-accent)', color: 'var(--adm-accent-fg)' }}
                        >
                            {(admin?.name || 'BG').slice(0, 2).toUpperCase()}
                        </span>
                        <ChevronDown size={13} style={{ color: 'var(--adm-muted)' }} />
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 mt-2 w-52 rounded-2xl p-1.5 adm-card-solid z-50 space-y-1">
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen(false);
                                    navigate('/admin/security');
                                }}
                                className="w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-white/5 cursor-pointer"
                            >
                                <ShieldCheck size={14} style={{ color: 'var(--adm-accent)' }} />
                                <span>Security & Voice Bio</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen(false);
                                    navigate('/admin/settings');
                                }}
                                className="w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-white/5 cursor-pointer"
                            >
                                <Settings size={14} style={{ color: 'var(--adm-accent)' }} />
                                <span>Site Settings & SEO</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen(false);
                                    onExportBackup();
                                }}
                                className="w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-white/5 cursor-pointer"
                            >
                                <Download size={14} style={{ color: 'var(--adm-accent)' }} />
                                <span>Export JSON Backup</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Layout;
