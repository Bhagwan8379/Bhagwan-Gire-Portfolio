// eslint-disable-next-line no-unused-vars
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    FolderKanban,
    Inbox,
    Cpu,
    FileCheck2,
    FileText,
    Eye,
    Download,
    Plus,
    Mail,
    Mic,
    Activity,
    Server,
    CheckCircle2,
    AlertCircle,
    ArrowUpRight,
    Sparkles,
    Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { useGetAllProjectsQuery } from '../../redux/api/projectsApi';
import { useGetAllMessagesQuery } from '../../redux/api/contactApi';
import {
    useGetAllBlogsQuery,
    useGetAllSkillsQuery,
    useGetAnalyticsSummaryQuery,
    useGetSiteSettingsQuery,
    useGetSystemHealthQuery,
    useLazyExportBackupQuery,
    useSeedSampleAnalyticsMutation,
    useUpdateSiteSettingsMutation,
} from '../../redux/api/adminExtendedApi';
import { useGetActivityLogsQuery } from '../../redux/api/authApi';
import { StatCard, StatusBadge } from './components/AdminPrimitives';
import { AreaTrendChart, HorizontalBarList } from './components/MiniCharts';

const AVAILABILITY_OPTIONS = [
    { value: 'available', text: 'Available for Work', color: '#10b981' },
    { value: 'freelance', text: 'Open to Freelance', color: '#f59e0b' },
    { value: 'busy', text: 'Currently Booked', color: '#ef4444' },
];

const Dashboard = () => {
    const navigate = useNavigate();
    const { admin } = useSelector((state) => state.auth);

    const { data: projects = [] } = useGetAllProjectsQuery();
    const { data: messages = [] } = useGetAllMessagesQuery();
    const { data: skills = [] } = useGetAllSkillsQuery();
    const { data: blogs = [] } = useGetAllBlogsQuery();
    const { data: analytics } = useGetAnalyticsSummaryQuery('7d');
    const { data: health } = useGetSystemHealthQuery();
    const { data: settings } = useGetSiteSettingsQuery();
    const { data: auditLogs = [] } = useGetActivityLogsQuery(6);

    const [updateSettings] = useUpdateSiteSettingsMutation();
    const [seedAnalytics, { isLoading: isSeeding }] = useSeedSampleAnalyticsMutation();
    const [triggerExportBackup] = useLazyExportBackupQuery();

    const greeting = (() => {
        const h = new Date().getHours();
        if (h < 12) return 'Good Morning';
        if (h < 17) return 'Good Afternoon';
        return 'Good Evening';
    })();

    const unreadCount = useMemo(
        () => messages.filter((m) => (m.status || 'unread') === 'unread').length,
        [messages]
    );

    const publishedBlogsCount = useMemo(
        () => blogs.filter((b) => b.status === 'Published').length,
        [blogs]
    );

    const techBreakdown = useMemo(() => {
        const counts = {};
        projects.forEach((p) => {
            (Array.isArray(p.technology) ? p.technology : []).forEach((t) => {
                const clean = t.trim();
                if (clean) counts[clean] = (counts[clean] || 0) + 1;
            });
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([label, value], idx) => ({
                label,
                value,
                displayValue: `${value} project${value > 1 ? 's' : ''}`,
                color: idx % 2 === 0 ? 'var(--adm-accent)' : '#38bdf8',
            }));
    }, [projects]);

    const handleAvailabilityChange = async (opt) => {
        try {
            await updateSettings({
                profile: {
                    availabilityStatus: opt.value,
                    availabilityText: opt.text,
                },
            }).unwrap();
            toast.success(`Availability set to "${opt.text}"`);
        } catch {
            toast.error('Failed to update availability');
        }
    };

    const handleExportBackup = async () => {
        try {
            const data = await triggerExportBackup().unwrap();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Full portfolio backup downloaded!');
        } catch {
            toast.error('Backup export failed.');
        }
    };

    const currentAvail = settings?.profile?.availabilityStatus || 'available';

    return (
        <div className="space-y-6">
            {/* Hero Welcome & Live Availability Bar */}
            <div className="adm-card rounded-3xl p-5 sm:p-7 flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative overflow-hidden">
                <div className="space-y-2 relative z-10">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="adm-mono text-[10.5px] uppercase tracking-[0.2em] font-bold" style={{ color: 'var(--adm-accent)' }}>
                            Studio Command Center
                        </span>
                        <StatusBadge tone="success">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            System Online
                        </StatusBadge>
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                        {greeting}, {admin?.name || 'Bhagwan Gire'}
                    </h1>
                    <p className="text-sm max-w-2xl" style={{ color: 'var(--adm-muted)' }}>
                        Manage your portfolio projects, skills, articles, client inquiries, email outreach, visitor analytics, and voice security from one unified console.
                    </p>
                </div>

                {/* Live Availability Switcher */}
                <div className="space-y-2 shrink-0 relative z-10">
                    <div className="adm-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--adm-muted)' }}>
                        Live Portfolio Availability
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {AVAILABILITY_OPTIONS.map((opt) => {
                            const active = currentAvail === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => handleAvailabilityChange(opt)}
                                    className="px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                                    style={{
                                        background: active ? 'var(--adm-accent-soft)' : 'var(--adm-surface-2)',
                                        borderColor: active ? 'var(--adm-border-strong)' : 'var(--adm-border)',
                                        color: active ? 'var(--adm-ink)' : 'var(--adm-muted)',
                                    }}
                                >
                                    <span className="w-2 h-2 rounded-full" style={{ background: opt.color }} />
                                    <span>{opt.text}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* 6-Card KPI Bento Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <StatCard
                    icon={FolderKanban}
                    label="Projects"
                    value={projects.length}
                    subtext={`${projects.filter((p) => p.featured).length} featured`}
                    onClick={() => navigate('/admin/projects')}
                    delay={0}
                />
                <StatCard
                    icon={Inbox}
                    label="Inquiries"
                    value={messages.length}
                    badge={unreadCount > 0 ? `${unreadCount} unread` : 'All read'}
                    accentColor={unreadCount > 0 ? 'var(--adm-accent)' : '#10b981'}
                    onClick={() => navigate('/admin/contact')}
                    delay={0.04}
                />
                <StatCard
                    icon={Cpu}
                    label="Skills Tracked"
                    value={skills.length}
                    subtext={`${skills.filter((s) => s.visible !== false).length} active`}
                    accentColor="#38bdf8"
                    onClick={() => navigate('/admin/skills')}
                    delay={0.08}
                />
                <StatCard
                    icon={FileText}
                    label="Blog Articles"
                    value={blogs.length}
                    subtext={`${publishedBlogsCount} published`}
                    accentColor="#a855f7"
                    onClick={() => navigate('/admin/blog')}
                    delay={0.12}
                />
                <StatCard
                    icon={Eye}
                    label="Views (7d)"
                    value={analytics?.totals?.pageViews ?? 0}
                    subtext={`${analytics?.totals?.uniqueSessions ?? 0} sessions`}
                    accentColor="#10b981"
                    onClick={() => navigate('/admin/analytics')}
                    delay={0.16}
                />
                <StatCard
                    icon={Download}
                    label="Resume Clicks"
                    value={analytics?.totals?.resumeDownloads ?? 0}
                    subtext={`${health?.counts?.emailsSent ?? 0} emails sent`}
                    accentColor="#f59e0b"
                    onClick={() => navigate('/admin/analytics')}
                    delay={0.2}
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-8 adm-card rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="adm-mono text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--adm-accent)' }}>
                                7-Day Telemetry
                            </div>
                            <h2 className="text-lg font-extrabold">Portfolio Traffic &amp; Interactions</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            {(analytics?.totals?.totalEvents ?? 0) === 0 && (
                                <button
                                    type="button"
                                    disabled={isSeeding}
                                    onClick={() => seedAnalytics().unwrap().then(() => toast.success('Sample telemetry generated!'))}
                                    className="adm-btn-ghost !py-1.5 text-xs"
                                >
                                    <Sparkles size={13} style={{ color: 'var(--adm-accent)' }} />
                                    <span>{isSeeding ? 'Generating...' : 'Seed Sample Traffic'}</span>
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => navigate('/admin/analytics')}
                                className="text-xs font-bold flex items-center gap-1 cursor-pointer"
                                style={{ color: 'var(--adm-accent)' }}
                            >
                                Full Analytics <ArrowUpRight size={13} />
                            </button>
                        </div>
                    </div>

                    <AreaTrendChart data={analytics?.dailySeries || []} height={195} />
                </div>

                <div className="xl:col-span-4 adm-card rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="adm-mono text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--adm-accent)' }}>
                                Tech Usage
                            </div>
                            <h2 className="text-lg font-extrabold">Top Project Stack</h2>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigate('/admin/skills')}
                            className="text-xs font-bold cursor-pointer"
                            style={{ color: 'var(--adm-accent)' }}
                        >
                            Manage Skills
                        </button>
                    </div>
                    <HorizontalBarList items={techBreakdown} emptyText="Add projects to see stack breakdown." />
                </div>
            </div>

            {/* Quick Actions Launcher */}
            <div className="adm-card rounded-2xl p-5 space-y-3">
                <div className="adm-mono text-[10.5px] uppercase tracking-wider font-bold" style={{ color: 'var(--adm-muted)' }}>
                    Quick Launch Actions
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
                    {[
                        { label: 'New Project', icon: Plus, onClick: () => navigate('/admin/projects'), primary: true },
                        { label: 'Update Resume', icon: FileCheck2, onClick: () => navigate('/admin/resume') },
                        { label: 'Add Skill', icon: Cpu, onClick: () => navigate('/admin/skills') },
                        { label: 'Write Blog', icon: FileText, onClick: () => navigate('/admin/blog') },
                        { label: 'Compose Email', icon: Mail, onClick: () => navigate('/admin/emails') },
                        { label: 'Voice Biometrics', icon: Mic, onClick: () => navigate('/admin/security') },
                        { label: 'Export Backup', icon: Download, onClick: handleExportBackup },
                    ].map((act) => {
                        const Icon = act.icon;
                        return (
                            <button
                                key={act.label}
                                type="button"
                                onClick={act.onClick}
                                className="p-3.5 rounded-xl border text-left flex items-center gap-2.5 transition-all hover:-translate-y-0.5 cursor-pointer"
                                style={{
                                    background: act.primary ? 'var(--adm-accent)' : 'var(--adm-surface-2)',
                                    borderColor: act.primary ? 'transparent' : 'var(--adm-border)',
                                    color: act.primary ? 'var(--adm-accent-fg)' : 'var(--adm-ink)',
                                }}
                            >
                                <Icon size={16} style={act.primary ? undefined : { color: 'var(--adm-accent)' }} />
                                <span className="text-xs font-bold truncate">{act.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Bottom 3-column Feed: Inquiries + System Health + Audit Trail */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Recent Inquiries */}
                <div className="adm-card rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold flex items-center gap-2">
                            <Inbox size={16} style={{ color: 'var(--adm-accent)' }} /> Recent Inquiries
                        </h3>
                        <button
                            type="button"
                            onClick={() => navigate('/admin/contact')}
                            className="text-xs font-bold cursor-pointer"
                            style={{ color: 'var(--adm-accent)' }}
                        >
                            Open CRM →
                        </button>
                    </div>
                    <div className="space-y-2.5">
                        {messages.length === 0 ? (
                            <p className="text-xs py-6 text-center" style={{ color: 'var(--adm-muted)' }}>
                                No inquiries yet.
                            </p>
                        ) : (
                            messages.slice(0, 4).map((m) => (
                                <div
                                    key={m._id}
                                    onClick={() => navigate('/admin/contact')}
                                    className="p-3 rounded-xl border cursor-pointer hover:border-[var(--adm-accent)] transition-colors"
                                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold truncate">{m.name}</span>
                                        <StatusBadge tone={(m.status || 'unread') === 'unread' ? 'accent' : 'success'}>
                                            {m.status || 'unread'}
                                        </StatusBadge>
                                    </div>
                                    <p className="text-[11px] truncate mt-1" style={{ color: 'var(--adm-muted)' }}>
                                        {m.message}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* System Health */}
                <div className="adm-card rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold flex items-center gap-2">
                            <Server size={16} style={{ color: 'var(--adm-accent)' }} /> System Health
                        </h3>
                        <span className="adm-mono text-[10px]" style={{ color: 'var(--adm-muted)' }}>
                            {health?.nodeVersion || 'Node'}
                        </span>
                    </div>

                    <div className="space-y-2 text-xs">
                        {[
                            { label: 'MongoDB Database', ok: health?.database === 'Connected', val: health?.database || 'Checking...' },
                            { label: 'Cloudinary Media CDN', ok: health?.services?.cloudinary, val: health?.services?.cloudinary ? 'Configured' : 'Missing Env' },
                            { label: 'Nodemailer SMTP Email', ok: health?.services?.smtpEmail, val: health?.services?.smtpEmail ? 'Ready' : 'Check Env' },
                            { label: 'JWT Auth Secret', ok: health?.services?.jwtAuth, val: health?.services?.jwtAuth ? 'Active' : 'Missing' },
                        ].map((row) => (
                            <div
                                key={row.label}
                                className="flex items-center justify-between p-2.5 rounded-xl border"
                                style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                            >
                                <span className="font-semibold">{row.label}</span>
                                <span className={`inline-flex items-center gap-1 font-bold ${row.ok ? 'text-emerald-400' : 'text-amber-400'}`}>
                                    {row.ok ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                                    {row.val}
                                </span>
                            </div>
                        ))}
                    </div>

                    {health && (
                        <div className="flex items-center justify-between pt-1 adm-mono text-[10.5px]" style={{ color: 'var(--adm-muted)' }}>
                            <span>Uptime: {Math.floor((health.uptimeSeconds || 0) / 60)}m</span>
                            <span>Memory: {health.memoryMb} MB</span>
                        </div>
                    )}
                </div>

                {/* Recent Audit Activity */}
                <div className="adm-card rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold flex items-center gap-2">
                            <Activity size={16} style={{ color: 'var(--adm-accent)' }} /> Activity Trail
                        </h3>
                        <button
                            type="button"
                            onClick={() => navigate('/admin/security')}
                            className="text-xs font-bold cursor-pointer"
                            style={{ color: 'var(--adm-accent)' }}
                        >
                            View Logs →
                        </button>
                    </div>
                    <div className="space-y-2">
                        {auditLogs.length === 0 ? (
                            <p className="text-xs py-6 text-center" style={{ color: 'var(--adm-muted)' }}>
                                Admin actions will appear here.
                            </p>
                        ) : (
                            auditLogs.slice(0, 5).map((log) => (
                                <div
                                    key={log._id}
                                    className="p-2.5 rounded-xl border flex items-start justify-between gap-2"
                                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                >
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold truncate">{log.action}</div>
                                        <div className="text-[11px] truncate" style={{ color: 'var(--adm-muted)' }}>
                                            {log.details}
                                        </div>
                                    </div>
                                    <span className="adm-mono text-[9.5px] shrink-0 flex items-center gap-1" style={{ color: 'var(--adm-muted)' }}>
                                        <Clock size={9} />
                                        {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
