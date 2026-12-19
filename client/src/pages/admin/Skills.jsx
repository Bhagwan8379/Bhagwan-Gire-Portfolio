// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import { Plus, Search, Cpu, Pencil, Trash2, Eye, EyeOff, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddSkillMutation,
    useDeleteSkillMutation,
    useGetAllSkillsQuery,
    useUpdateSkillMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, EmptyState, StatCard, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const CATEGORIES = ['All', 'Frontend', 'Backend', 'Mobile', 'Database', 'Security', 'DevOps', 'Tools'];
const LEVELS = ['Core Language', 'Core Skill', 'Proficient', 'Database', 'Security', 'Deployment'];

const EMPTY_SKILL = {
    name: '',
    category: 'Frontend',
    proficiency: 85,
    level: 'Core Skill',
    note: '',
    featured: true,
    visible: true,
    order: 0,
};

const Skills = () => {
    const { data: skills = [], isLoading } = useGetAllSkillsQuery();
    const [addSkill, { isLoading: isAdding }] = useAddSkillMutation();
    const [updateSkill, { isLoading: isUpdating }] = useUpdateSkillMutation();
    const [deleteSkill, { isLoading: isDeleting }] = useDeleteSkillMutation();

    const [search, setSearch] = useState('');
    const [catFilter, setCatFilter] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [form, setForm] = useState(EMPTY_SKILL);

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return skills.filter((s) => {
            const matchCat = catFilter === 'All' || s.category === catFilter;
            const matchQ = !q || s.name?.toLowerCase().includes(q) || s.note?.toLowerCase().includes(q);
            return matchCat && matchQ;
        });
    }, [skills, catFilter, search]);

    const avgProficiency = useMemo(() => {
        if (!skills.length) return 0;
        return Math.round(skills.reduce((acc, s) => acc + (s.proficiency || 80), 0) / skills.length);
    }, [skills]);

    const openAdd = () => {
        setEditing(null);
        setForm(EMPTY_SKILL);
        setIsModalOpen(true);
    };

    const openEdit = (sk) => {
        setEditing(sk);
        setForm({
            name: sk.name || '',
            category: sk.category || 'Frontend',
            proficiency: sk.proficiency || 85,
            level: sk.level || 'Core Skill',
            note: sk.note || '',
            featured: sk.featured !== false,
            visible: sk.visible !== false,
            order: sk.order || 0,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) {
            toast.error('Enter a skill name');
            return;
        }
        try {
            if (editing) {
                await updateSkill({ id: editing._id, ...form }).unwrap();
                toast.success('Skill updated!');
            } else {
                await addSkill(form).unwrap();
                toast.success('Skill added!');
            }
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to save skill');
        }
    };

    const toggleVisibility = async (sk) => {
        try {
            await updateSkill({ id: sk._id, visible: !(sk.visible !== false) }).unwrap();
            toast.success(sk.visible !== false ? 'Skill hidden' : 'Skill visible');
        } catch {
            toast.error('Update failed');
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Technical Matrix"
                title="Skills & Tech Stack"
                subtitle="Organize your technical skills by domain, proficiency percentage, visibility, and notes."
                actions={
                    <button type="button" onClick={openAdd} className="adm-btn-primary">
                        <Plus size={16} /> Add Skill
                    </button>
                }
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Cpu} label="Total Skills" value={skills.length} />
                <StatCard icon={Eye} label="Visible Skills" value={skills.filter((s) => s.visible !== false).length} accentColor="#10b981" />
                <StatCard icon={Star} label="Featured" value={skills.filter((s) => s.featured).length} accentColor="#f59e0b" />
                <StatCard icon={Cpu} label="Avg Proficiency" value={`${avgProficiency}%`} accentColor="#38bdf8" />
            </div>

            <div className="adm-card rounded-2xl p-4 space-y-3">
                <div className="relative max-w-md">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search skills or notes..."
                        className="adm-input !pl-10"
                    />
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((c) => {
                        const active = catFilter === c;
                        return (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setCatFilter(c)}
                                className="px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer"
                                style={{
                                    background: active ? 'var(--adm-accent)' : 'var(--adm-surface-2)',
                                    borderColor: active ? 'transparent' : 'var(--adm-border)',
                                    color: active ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                                }}
                            >
                                {c}
                            </button>
                        );
                    })}
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => <div key={i} className="adm-card rounded-2xl h-36 animate-pulse" />)}
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={Cpu}
                    title="No skills found"
                    description="Add technical skills to keep your portfolio stack organized."
                    action={
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={15} /> Add Skill
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map((sk) => {
                        const isVis = sk.visible !== false;
                        return (
                            <div
                                key={sk._id}
                                className={`adm-card rounded-2xl p-5 space-y-3 transition-opacity ${isVis ? 'opacity-100' : 'opacity-60'}`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <StatusBadge tone="accent">{sk.category}</StatusBadge>
                                            <StatusBadge tone="info">{sk.level || 'Core Skill'}</StatusBadge>
                                        </div>
                                        <h3 className="text-lg font-extrabold">{sk.name}</h3>
                                    </div>
                                    <span className="adm-mono text-sm font-bold" style={{ color: 'var(--adm-accent)' }}>
                                        {sk.proficiency}%
                                    </span>
                                </div>

                                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--adm-surface-2)' }}>
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{ width: `${sk.proficiency}%`, background: 'var(--adm-accent)' }}
                                    />
                                </div>

                                {sk.note && (
                                    <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--adm-muted)' }}>
                                        {sk.note}
                                    </p>
                                )}

                                <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility(sk)}
                                        className="text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                        style={{ color: 'var(--adm-muted)' }}
                                    >
                                        {isVis ? <Eye size={13} /> : <EyeOff size={13} />}
                                        <span>{isVis ? 'Visible' : 'Hidden'}</span>
                                    </button>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(sk)}
                                            className="p-2 rounded-lg border cursor-pointer"
                                            style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }}
                                        >
                                            <Pencil size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(sk)}
                                            className="p-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-lg rounded-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h2 className="text-xl font-extrabold">{editing ? 'Edit Skill' : 'Add New Skill'}</h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Skill Name *</label>
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                    placeholder="e.g. TypeScript"
                                    className="adm-input"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Category</label>
                                    <select
                                        value={form.category}
                                        onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                                        className="adm-input"
                                    >
                                        {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Level Tag</label>
                                    <select
                                        value={form.level}
                                        onChange={(e) => setForm((p) => ({ ...p, level: e.target.value }))}
                                        className="adm-input"
                                    >
                                        {LEVELS.map((l) => (
                                            <option key={l} value={l}>{l}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-xs font-semibold mb-1.5">
                                    <span>Proficiency</span>
                                    <span className="adm-mono" style={{ color: 'var(--adm-accent)' }}>{form.proficiency}%</span>
                                </div>
                                <input
                                    type="range"
                                    min={10}
                                    max={100}
                                    value={form.proficiency}
                                    onChange={(e) => setForm((p) => ({ ...p, proficiency: Number(e.target.value) }))}
                                    className="w-full accent-[var(--adm-accent)]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Summary Note</label>
                                <textarea
                                    rows={2}
                                    value={form.note}
                                    onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                                    placeholder="How you use this technology in production..."
                                    className="adm-input text-xs"
                                />
                            </div>

                            <div className="flex gap-5 pt-1">
                                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.featured}
                                        onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                                        className="accent-[var(--adm-accent)]"
                                    />
                                    Featured Skill
                                </label>
                                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.visible}
                                        onChange={(e) => setForm((p) => ({ ...p, visible: e.target.checked }))}
                                        className="accent-[var(--adm-accent)]"
                                    />
                                    Visible on Portfolio
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAdding || isUpdating} className="adm-btn-primary">
                                    {isAdding || isUpdating ? 'Saving...' : editing ? 'Save Changes' : 'Add Skill'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    deleteSkill(deleteTarget._id).unwrap().then(() => {
                        toast.success('Skill deleted');
                        setDeleteTarget(null);
                    }).catch(() => toast.error('Delete failed'));
                }}
                loading={isDeleting}
                title="Delete Skill"
                message={`Remove "${deleteTarget?.name}" from your skill matrix?`}
            />
        </div>
    );
};

export default Skills;
