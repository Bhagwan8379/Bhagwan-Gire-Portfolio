// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import {
    Settings as SettingsIcon,
    User,
    Share2,
    Sliders,
    Globe,
    Database,
    Save,
    Download,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useGetSiteSettingsQuery,
    useGetSystemHealthQuery,
    useLazyExportBackupQuery,
    useUpdateSiteSettingsMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, StatusBadge } from './components/AdminPrimitives';
import ResumeManager from './components/ResumeManager';
import { THEME_CATALOG, getEnabledThemeIds } from '../../themes/themeVisibility';

const Settings = () => {
    const { data: settings, isLoading } = useGetSiteSettingsQuery();
    const { data: health } = useGetSystemHealthQuery();
    const [updateSettings, { isLoading: isSaving }] = useUpdateSiteSettingsMutation();
    const [triggerExport] = useLazyExportBackupQuery();

    const [activeTab, setActiveTab] = useState('profile');
    const [form, setForm] = useState(null);

    useEffect(() => {
        if (settings) {
            setForm({
                profile: { ...(settings.profile || {}) },
                socials: { ...(settings.socials || {}) },
                seo: { ...(settings.seo || {}) },
                features: {
                    ...(settings.features || {}),
                    enableIntroAudio: settings.features?.enableIntroAudio !== false,
                    enabledThemes: getEnabledThemeIds(settings.features),
                    defaultLayout: getEnabledThemeIds(settings.features).includes(settings.features?.defaultLayout)
                        ? settings.features.defaultLayout
                        : getEnabledThemeIds(settings.features)[0],
                },
            });
        }
    }, [settings]);

    const updateSection = (section, key, val) => {
        setForm((prev) => ({
            ...prev,
            [section]: { ...(prev?.[section] || {}), [key]: val },
        }));
    };

    const toggleThemeVisibility = (themeId) => {
        setForm((prev) => {
            const current = getEnabledThemeIds(prev?.features);
            const exists = current.includes(themeId);
            if (exists && current.length <= 1) {
                toast.error('At least one theme must stay visible.');
                return prev;
            }
            const nextEnabled = exists
                ? current.filter((id) => id !== themeId)
                : THEME_CATALOG.map((t) => t.id).filter((id) => id === themeId || current.includes(id));
            const nextDefault = nextEnabled.includes(prev?.features?.defaultLayout)
                ? prev.features.defaultLayout
                : nextEnabled[0];
            return {
                ...prev,
                features: {
                    ...(prev?.features || {}),
                    enabledThemes: nextEnabled,
                    defaultLayout: nextDefault,
                },
            };
        });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form) return;
        const editableProfile = { ...(form.profile || {}) };
        ['resumeUrl', 'resumePublicId', 'resumeResourceType', 'resumeFileName', 'resumeFileSize', 'resumeUpdatedAt'].forEach((key) => {
            delete editableProfile[key];
        });
        try {
            await updateSettings({ ...form, profile: editableProfile }).unwrap();
            try {
                localStorage.setItem('pf_intro_audio_enabled', String(form.features.enableIntroAudio !== false));
            } catch {
                // ignore storage errors
            }
            toast.success('Site settings saved to database!');
        } catch {
            toast.error('Failed to save settings.');
        }
    };

    const handleBackup = async () => {
        try {
            const data = await triggerExport().unwrap();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `portfolio-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Full portfolio JSON backup downloaded!');
        } catch {
            toast.error('Export failed');
        }
    };

    if (isLoading || !form) {
        return <div className="adm-card rounded-2xl h-80 animate-pulse" />;
    }

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Global Configuration"
                title="Site Settings & SEO"
                subtitle="Configure public profile details, feature flags, SEO Open Graph metadata, and full JSON backups."
                actions={
                    <button type="button" onClick={handleBackup} className="adm-btn-ghost">
                        <Download size={15} /> Export JSON Backup
                    </button>
                }
            />

            <div className="flex flex-wrap gap-2">
                {[
                    { id: 'profile', label: 'Profile & Status', icon: User },
                    { id: 'socials', label: 'Social Links', icon: Share2 },
                    { id: 'features', label: 'Feature Flags', icon: Sliders },
                    { id: 'seo', label: 'SEO & Preview', icon: Globe },
                    { id: 'backup', label: 'Database & Backup', icon: Database },
                ].map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveTab(t.id)}
                            className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer"
                            style={{
                                background: active ? 'var(--adm-accent)' : 'var(--adm-surface)',
                                borderColor: active ? 'transparent' : 'var(--adm-border)',
                                color: active ? 'var(--adm-accent-fg)' : 'var(--adm-ink)',
                            }}
                        >
                            <Icon size={14} /> {t.label}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'profile' && <ResumeManager />}

            <form onSubmit={handleSave} className="adm-card rounded-2xl p-6 space-y-5">
                {activeTab === 'profile' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Display Name</label>
                                <input value={form.profile.displayName || ''} onChange={(e) => updateSection('profile', 'displayName', e.target.value)} className="adm-input" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Role Title</label>
                                <input value={form.profile.roleTitle || ''} onChange={(e) => updateSection('profile', 'roleTitle', e.target.value)} className="adm-input" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1.5">Hero Tagline</label>
                            <input value={form.profile.tagline || ''} onChange={(e) => updateSection('profile', 'tagline', e.target.value)} className="adm-input" />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1.5">Short Bio</label>
                            <textarea rows={3} value={form.profile.bio || ''} onChange={(e) => updateSection('profile', 'bio', e.target.value)} className="adm-input" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Public Email</label>
                                <input value={form.profile.email || ''} onChange={(e) => updateSection('profile', 'email', e.target.value)} className="adm-input" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Phone</label>
                                <input value={form.profile.phone || ''} onChange={(e) => updateSection('profile', 'phone', e.target.value)} className="adm-input" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">City / Location</label>
                                <input value={form.profile.city || ''} onChange={(e) => updateSection('profile', 'city', e.target.value)} className="adm-input" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Availability Mode</label>
                                <select value={form.profile.availabilityStatus || 'available'} onChange={(e) => updateSection('profile', 'availabilityStatus', e.target.value)} className="adm-input">
                                    <option value="available">Available for Work</option>
                                    <option value="freelance">Open to Freelance</option>
                                    <option value="busy">Currently Booked</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Status Badge Label</label>
                                <input value={form.profile.availabilityText || ''} onChange={(e) => updateSection('profile', 'availabilityText', e.target.value)} className="adm-input" />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'socials' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                            ['github', 'GitHub URL'],
                            ['linkedin', 'LinkedIn URL'],
                            ['leetcode', 'LeetCode URL'],
                            ['twitter', 'Twitter / X URL'],
                            ['instagram', 'Instagram URL'],
                            ['website', 'Live Portfolio URL'],
                        ].map(([key, label]) => (
                            <div key={key}>
                                <label className="block text-xs font-semibold mb-1.5">{label}</label>
                                <input
                                    value={form.socials[key] || ''}
                                    onChange={(e) => updateSection('socials', key, e.target.value)}
                                    placeholder="https://..."
                                    className="adm-input"
                                />
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'features' && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {[
                                ['showProjects', 'Show Projects Section'],
                                ['showSkills', 'Show Skills Console'],
                                ['showExperience', 'Show Experience Cards'],
                                ['showEducation', 'Show Education Section'],
                                ['showBlog', 'Enable Blog Module'],
                                ['showTestimonials', 'Show Testimonials'],
                                ['enableContactForm', 'Enable Contact Form'],
                                ['enableVoiceLogin', 'Allow Voice Biometric Login'],
                                ['enableIntroAudio', 'Enable Intro Cinematic Audio'],
                                ['maintenanceMode', 'Maintenance Banner Mode'],
                            ].map(([key, label]) => (
                                <label
                                    key={key}
                                    className="flex items-center justify-between p-3.5 rounded-xl border cursor-pointer"
                                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                >
                                    <span className="text-xs font-bold">{label}</span>
                                    <input
                                        type="checkbox"
                                        checked={Boolean(form.features[key])}
                                        onChange={(e) => updateSection('features', key, e.target.checked)}
                                        className="w-4 h-4 accent-[var(--adm-accent)]"
                                    />
                                </label>
                            ))}
                        </div>

                        {form.features.maintenanceMode && (
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Maintenance Notice Message</label>
                                <input
                                    value={form.features.maintenanceMessage || ''}
                                    onChange={(e) => updateSection('features', 'maintenanceMessage', e.target.value)}
                                    className="adm-input"
                                />
                            </div>
                        )}

                        <div className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--adm-border)' }}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-extrabold">Visible Portfolio Themes</h3>
                                    <p className="text-xs mt-0.5" style={{ color: 'var(--adm-muted)' }}>
                                        Choose which themes visitors can see and switch between on the live portfolio website.
                                    </p>
                                </div>
                                <StatusBadge tone="accent">
                                    {getEnabledThemeIds(form.features).length} / {THEME_CATALOG.length} visible
                                </StatusBadge>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {THEME_CATALOG.map((theme) => {
                                    const checked = getEnabledThemeIds(form.features).includes(theme.id);
                                    return (
                                        <label
                                            key={theme.id}
                                            className="flex items-start justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors"
                                            style={{
                                                background: checked ? 'var(--adm-accent-soft)' : 'var(--adm-surface-2)',
                                                borderColor: checked ? 'var(--adm-border-strong)' : 'var(--adm-border)',
                                            }}
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold">{theme.label}</span>
                                                    <span className="adm-mono text-[9.5px] uppercase opacity-70">{theme.shortTag}</span>
                                                </div>
                                                <p className="text-[11px] mt-0.5" style={{ color: 'var(--adm-muted)' }}>
                                                    {theme.desc}
                                                </p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleThemeVisibility(theme.id)}
                                                className="w-4 h-4 mt-0.5 shrink-0 accent-[var(--adm-accent)]"
                                            />
                                        </label>
                                    );
                                })}
                            </div>

                            <div className="max-w-xs">
                                <label className="block text-xs font-semibold mb-1.5">Default Theme (for new or fallback visitors)</label>
                                <select
                                    value={
                                        getEnabledThemeIds(form.features).includes(form.features.defaultLayout)
                                            ? form.features.defaultLayout
                                            : getEnabledThemeIds(form.features)[0]
                                    }
                                    onChange={(e) => updateSection('features', 'defaultLayout', e.target.value)}
                                    className="adm-input"
                                >
                                    {THEME_CATALOG.filter((t) => getEnabledThemeIds(form.features).includes(t.id)).map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.label} ({t.shortTag})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'seo' && (
                    <div className="space-y-5">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Meta Title</label>
                                <input value={form.seo.metaTitle || ''} onChange={(e) => updateSection('seo', 'metaTitle', e.target.value)} className="adm-input" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Meta Description</label>
                                <textarea rows={3} value={form.seo.metaDescription || ''} onChange={(e) => updateSection('seo', 'metaDescription', e.target.value)} className="adm-input" />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Keywords (comma separated)</label>
                                    <input value={form.seo.keywords || ''} onChange={(e) => updateSection('seo', 'keywords', e.target.value)} className="adm-input" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Open Graph (OG) Image URL</label>
                                    <input value={form.seo.ogImage || ''} onChange={(e) => updateSection('seo', 'ogImage', e.target.value)} className="adm-input" />
                                </div>
                            </div>
                        </div>

                        {/* Google Search Result Preview */}
                        <div className="p-4 rounded-2xl border space-y-1" style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}>
                            <div className="adm-mono text-[10px] uppercase tracking-wider mb-2" style={{ color: 'var(--adm-muted)' }}>
                                Live Search Snippet Preview
                            </div>
                            <div className="text-xs text-emerald-400 truncate">{form.socials.website || 'https://bhagwan-gire-portfolio.vercel.app'}</div>
                            <div className="text-base font-bold text-sky-400 truncate">{form.seo.metaTitle}</div>
                            <p className="text-xs line-clamp-2" style={{ color: 'var(--adm-muted)' }}>{form.seo.metaDescription}</p>
                        </div>
                    </div>
                )}

                {activeTab === 'backup' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {Object.entries(health?.counts || {}).map(([key, val]) => (
                                <div key={key} className="p-3.5 rounded-xl border" style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}>
                                    <div className="adm-mono text-[10px] uppercase" style={{ color: 'var(--adm-muted)' }}>{key}</div>
                                    <div className="text-xl font-extrabold mt-0.5">{val}</div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                            <div>
                                <div className="text-sm font-bold flex items-center gap-2">
                                    <SettingsIcon size={15} style={{ color: 'var(--adm-accent)' }} /> Full JSON Database Export
                                </div>
                                <p className="text-xs mt-0.5" style={{ color: 'var(--adm-muted)' }}>
                                    Download Projects, Skills, Experience, Education, Blogs, Testimonials, Contacts, Templates, and Settings in one file.
                                </p>
                            </div>
                            <button type="button" onClick={handleBackup} className="adm-btn-primary">
                                <Download size={14} /> Download Snapshot
                            </button>
                        </div>
                    </div>
                )}

                {activeTab !== 'backup' && (
                    <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                        <StatusBadge tone="info">Stored securely in MongoDB</StatusBadge>
                        <button type="submit" disabled={isSaving} className="adm-btn-primary">
                            <Save size={15} />
                            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
};

export default Settings;
