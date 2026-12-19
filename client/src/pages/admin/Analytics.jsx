// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import {
    BarChart3,
    Eye,
    Users,
    MousePointerClick,
    Download,
    Sparkles,
    Trash2,
    Monitor,
    Palette,
    Globe,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useGetAnalyticsSummaryQuery,
    useResetAnalyticsMutation,
    useSeedSampleAnalyticsMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, StatCard, StatusBadge } from './components/AdminPrimitives';
import { AreaTrendChart, HorizontalBarList } from './components/MiniCharts';
import ConfirmModal from './components/ConfirmModal';

const Analytics = () => {
    const [range, setRange] = useState('30d');
    const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

    const { data: analytics, isLoading } = useGetAnalyticsSummaryQuery(range);
    const [seedSample, { isLoading: isSeeding }] = useSeedSampleAnalyticsMutation();
    const [resetAnalytics, { isLoading: isResetting }] = useResetAnalyticsMutation();

    const totals = analytics?.totals || {};
    const deviceItems = [
        { label: 'Desktop', value: analytics?.deviceCounts?.desktop || 0, color: 'var(--adm-accent)' },
        { label: 'Mobile', value: analytics?.deviceCounts?.mobile || 0, color: '#38bdf8' },
        { label: 'Tablet', value: analytics?.deviceCounts?.tablet || 0, color: '#a855f7' },
    ];

    const themeItems = Object.entries(analytics?.themeCounts || {}).map(([label, value], idx) => ({
        label,
        value,
        color: idx % 2 === 0 ? 'var(--adm-accent)' : '#10b981',
    }));

    const projectItems = (analytics?.topProjects || []).map((p) => ({
        label: p.name,
        value: p.clicks,
        displayValue: `${p.clicks} clicks`,
    }));

    const referrerItems = (analytics?.referrers || []).map((r) => ({
        label: r.source,
        value: r.count,
        color: '#38bdf8',
    }));

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Portfolio Telemetry"
                title="Analytics & Visitors"
                subtitle="Monitor real portfolio page views, project clicks, resume downloads, device splits, and theme engagement."
                actions={
                    <>
                        <div className="inline-flex rounded-xl border p-1" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface)' }}>
                            {[
                                { id: '7d', label: '7 Days' },
                                { id: '30d', label: '30 Days' },
                                { id: 'all', label: 'All Time' },
                            ].map((r) => (
                                <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => setRange(r.id)}
                                    className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                                    style={{
                                        background: range === r.id ? 'var(--adm-accent)' : 'transparent',
                                        color: range === r.id ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                                    }}
                                >
                                    {r.label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            disabled={isSeeding}
                            onClick={() => seedSample().unwrap().then((res) => toast.success(res.message || 'Sample data added'))}
                            className="adm-btn-ghost"
                        >
                            <Sparkles size={14} style={{ color: 'var(--adm-accent)' }} />
                            <span>{isSeeding ? 'Seeding...' : 'Simulate Demo Traffic'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setResetConfirmOpen(true)}
                            className="px-3 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                            <Trash2 size={14} /> Reset
                        </button>
                    </>
                }
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon={Eye} label="Page Views" value={totals.pageViews ?? 0} />
                <StatCard icon={Users} label="Unique Sessions" value={totals.uniqueSessions ?? 0} accentColor="#38bdf8" />
                <StatCard icon={MousePointerClick} label="Project Clicks" value={totals.projectClicks ?? 0} accentColor="#a855f7" />
                <StatCard icon={Download} label="Resume Downloads" value={totals.resumeDownloads ?? 0} accentColor="#10b981" />
            </div>

            {isLoading ? (
                <div className="adm-card rounded-2xl h-72 animate-pulse" />
            ) : (
                <>
                    <div className="adm-card rounded-2xl p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="adm-mono text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--adm-accent)' }}>
                                    Daily Activity
                                </div>
                                <h2 className="text-lg font-extrabold flex items-center gap-2">
                                    <BarChart3 size={17} style={{ color: 'var(--adm-accent)' }} /> Views vs Interactions
                                </h2>
                            </div>
                        </div>
                        <AreaTrendChart data={analytics?.dailySeries || []} height={220} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                        <div className="adm-card rounded-2xl p-5 space-y-4">
                            <h3 className="text-sm font-extrabold flex items-center gap-2">
                                <Monitor size={15} style={{ color: 'var(--adm-accent)' }} /> Devices
                            </h3>
                            <HorizontalBarList items={deviceItems} />
                        </div>

                        <div className="adm-card rounded-2xl p-5 space-y-4">
                            <h3 className="text-sm font-extrabold flex items-center gap-2">
                                <Palette size={15} style={{ color: 'var(--adm-accent)' }} /> Active Themes
                            </h3>
                            <HorizontalBarList items={themeItems} emptyText="No theme telemetry yet" />
                        </div>

                        <div className="adm-card rounded-2xl p-5 space-y-4">
                            <h3 className="text-sm font-extrabold flex items-center gap-2">
                                <MousePointerClick size={15} style={{ color: 'var(--adm-accent)' }} /> Top Clicked Projects
                            </h3>
                            <HorizontalBarList items={projectItems} emptyText="No project clicks tracked yet" />
                        </div>

                        <div className="adm-card rounded-2xl p-5 space-y-4">
                            <h3 className="text-sm font-extrabold flex items-center gap-2">
                                <Globe size={15} style={{ color: 'var(--adm-accent)' }} /> Traffic Sources
                            </h3>
                            <HorizontalBarList items={referrerItems} emptyText="No referrers recorded yet" />
                        </div>
                    </div>

                    {/* Recent Event Stream */}
                    <div className="adm-card rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h3 className="text-base font-extrabold">Recent Visitor Telemetry Events</h3>
                            <span className="adm-mono text-xs" style={{ color: 'var(--adm-muted)' }}>
                                Latest {(analytics?.recentEvents || []).length} events
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b adm-mono uppercase tracking-wider" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)', color: 'var(--adm-muted)' }}>
                                    <tr>
                                        <th className="px-5 py-3">Event Type</th>
                                        <th className="px-5 py-3">Label / Target</th>
                                        <th className="px-5 py-3">Theme</th>
                                        <th className="px-5 py-3">Device · Browser</th>
                                        <th className="px-5 py-3">Referrer</th>
                                        <th className="px-5 py-3">Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
                                    {(analytics?.recentEvents || []).length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-8 opacity-65">
                                                No visitor events recorded yet. Visit your public portfolio or click &ldquo;Simulate Demo Traffic&rdquo;.
                                            </td>
                                        </tr>
                                    ) : (
                                        analytics.recentEvents.map((ev) => (
                                            <tr key={ev._id} className="hover:bg-white/[0.02]">
                                                <td className="px-5 py-3"><StatusBadge tone="accent">{ev.type}</StatusBadge></td>
                                                <td className="px-5 py-3 font-semibold">{ev.label || ev.path || '/'}</td>
                                                <td className="px-5 py-3 adm-mono">{ev.theme}</td>
                                                <td className="px-5 py-3 capitalize">{ev.device} · {ev.browser}</td>
                                                <td className="px-5 py-3" style={{ color: 'var(--adm-muted)' }}>{ev.referrer}</td>
                                                <td className="px-5 py-3 adm-mono" style={{ color: 'var(--adm-muted)' }}>
                                                    {new Date(ev.createdAt).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            <ConfirmModal
                open={resetConfirmOpen}
                onClose={() => setResetConfirmOpen(false)}
                onConfirm={() => {
                    resetAnalytics().unwrap().then(() => {
                        toast.success('Analytics logs cleared');
                        setResetConfirmOpen(false);
                    });
                }}
                loading={isResetting}
                title="Reset Analytics Data"
                message="Clear all recorded visitor events and telemetry metrics?"
                confirmText="Reset All"
            />
        </div>
    );
};

export default Analytics;
