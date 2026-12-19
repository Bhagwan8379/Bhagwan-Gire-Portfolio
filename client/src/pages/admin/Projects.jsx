// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import {
    Plus,
    Search,
    Star,
    ExternalLink,
    Github,
    Pencil,
    Trash2,
    Copy,
    Download,
    LayoutGrid,
    List,
    X,
    Upload,
    Eye,
    CheckSquare,
    Square,
    FolderKanban,
    Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddProjectsMutation,
    useBulkDeleteProjectsMutation,
    useDeleteProjectsMutation,
    useGetAllProjectsQuery,
    useToggleProjectFeaturedMutation,
    useUpdateProjectsMutation,
} from '../../redux/api/projectsApi';
import { AdminPageHeader, EmptyState, StatCard, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const CATEGORIES = ['All', 'Full-Stack', 'Mobile', 'Frontend', 'Backend', 'AI/ML'];
const STATUSES = ['All', 'Live', 'In Progress', 'Draft', 'Archived'];
const TECH_SUGGESTIONS = ['React', 'React Native', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Tailwind CSS', 'TypeScript', 'Redux Toolkit', 'Next.js'];

const statusTone = (st) => {
    if (st === 'Live') return 'success';
    if (st === 'In Progress') return 'warning';
    if (st === 'Draft') return 'info';
    return 'neutral';
};

const EMPTY_FORM = {
    name: '',
    desc: '',
    technology: '',
    onlineLink: '',
    githubLink: '',
    category: 'Full-Stack',
    status: 'Live',
    featured: false,
    highlights: '',
    heroUrl: '',
    heroFile: null,
};

const Projects = () => {
    const { data: projects = [], isLoading } = useGetAllProjectsQuery();
    const [addProject, { isLoading: isAdding }] = useAddProjectsMutation();
    const [updateProject, { isLoading: isUpdating }] = useUpdateProjectsMutation();
    const [toggleFeatured] = useToggleProjectFeaturedMutation();
    const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectsMutation();
    const [bulkDeleteProjects, { isLoading: isBulkDeleting }] = useBulkDeleteProjectsMutation();

    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedIds, setSelectedIds] = useState([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [previewProject, setPreviewProject] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);

    const [form, setForm] = useState(EMPTY_FORM);
    const [previewImg, setPreviewImg] = useState('');

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return projects.filter((p) => {
            const cat = p.category || 'Full-Stack';
            const st = p.status || 'Live';
            const matchCat = categoryFilter === 'All' || cat === categoryFilter;
            const matchStatus = statusFilter === 'All' || st === statusFilter;
            const techStr = Array.isArray(p.technology) ? p.technology.join(' ') : String(p.technology || '');
            const matchQ =
                !q ||
                p.name?.toLowerCase().includes(q) ||
                p.desc?.toLowerCase().includes(q) ||
                techStr.toLowerCase().includes(q);
            return matchCat && matchStatus && matchQ;
        });
    }, [projects, search, categoryFilter, statusFilter]);

    const stats = useMemo(() => {
        const techSet = new Set();
        projects.forEach((p) => (Array.isArray(p.technology) ? p.technology : []).forEach((t) => techSet.add(t.trim())));
        return {
            total: projects.length,
            live: projects.filter((p) => (p.status || 'Live') === 'Live').length,
            featured: projects.filter((p) => p.featured).length,
            techCount: techSet.size,
        };
    }, [projects]);

    const openAdd = () => {
        setEditingProject(null);
        setForm(EMPTY_FORM);
        setPreviewImg('');
        setIsModalOpen(true);
    };

    const openEdit = (p) => {
        setEditingProject(p);
        setForm({
            name: p.name || '',
            desc: p.desc || '',
            technology: Array.isArray(p.technology) ? p.technology.join(', ') : p.technology || '',
            onlineLink: p.onlineLink || '',
            githubLink: p.githubLink || '',
            category: p.category || 'Full-Stack',
            status: p.status || 'Live',
            featured: Boolean(p.featured),
            highlights: Array.isArray(p.highlights) ? p.highlights.join('\n') : '',
            heroUrl: p.hero || '',
            heroFile: null,
        });
        setPreviewImg(p.hero || '');
        setIsModalOpen(true);
    };

    const openDuplicate = (p) => {
        setEditingProject(null);
        setForm({
            name: `${p.name} (Copy)`,
            desc: p.desc || '',
            technology: Array.isArray(p.technology) ? p.technology.join(', ') : '',
            onlineLink: p.onlineLink || '',
            githubLink: p.githubLink || '',
            category: p.category || 'Full-Stack',
            status: 'Draft',
            featured: false,
            highlights: Array.isArray(p.highlights) ? p.highlights.join('\n') : '',
            heroUrl: p.hero || '',
            heroFile: null,
        });
        setPreviewImg(p.hero || '');
        setIsModalOpen(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForm((prev) => ({ ...prev, heroFile: file }));
        setPreviewImg(URL.createObjectURL(file));
    };

    const appendTechSuggestion = (tech) => {
        const current = form.technology
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
        if (!current.some((c) => c.toLowerCase() === tech.toLowerCase())) {
            setForm((prev) => ({
                ...prev,
                technology: [...current, tech].join(', '),
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.desc.trim() || !form.technology.trim() || !form.onlineLink.trim()) {
            toast.error('Please fill in project name, description, technologies, and live URL.');
            return;
        }
        if (!form.heroFile && !form.heroUrl.trim() && !editingProject?.hero) {
            toast.error('Please upload a project cover image or paste an image URL.');
            return;
        }

        const fd = new FormData();
        fd.append('name', form.name.trim());
        fd.append('desc', form.desc.trim());
        fd.append('technology', form.technology.trim());
        fd.append('onlineLink', form.onlineLink.trim());
        fd.append('githubLink', form.githubLink.trim());
        fd.append('category', form.category);
        fd.append('status', form.status);
        fd.append('featured', String(form.featured));
        fd.append('highlights', form.highlights);

        if (form.heroFile) {
            fd.append('hero', form.heroFile);
        } else {
            fd.append('hero', form.heroUrl.trim() || editingProject?.hero || '');
        }

        try {
            if (editingProject) {
                await updateProject({ id: editingProject._id, projectData: fd }).unwrap();
                toast.success('Project updated successfully!');
            } else {
                await addProject(fd).unwrap();
                toast.success('New project published!');
            }
            setIsModalOpen(false);
            setForm(EMPTY_FORM);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to save project.');
        }
    };

    const handleToggleFeatured = async (p) => {
        try {
            await toggleFeatured(p._id).unwrap();
            toast.success(p.featured ? 'Removed from Featured' : 'Pinned as Featured!');
        } catch {
            toast.error('Failed to update featured status.');
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteProject(deleteTarget._id).unwrap();
            toast.success(`Deleted "${deleteTarget.name}"`);
            setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget._id));
            setDeleteTarget(null);
        } catch {
            toast.error('Failed to delete project.');
        }
    };

    const handleBulkDelete = async () => {
        try {
            await bulkDeleteProjects(selectedIds).unwrap();
            toast.success(`Deleted ${selectedIds.length} projects`);
            setSelectedIds([]);
            setBulkConfirmOpen(false);
        } catch {
            toast.error('Bulk delete failed.');
        }
    };

    const toggleSelect = (id) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const exportCSV = () => {
        const rows = [
            ['Name', 'Category', 'Status', 'Featured', 'Technologies', 'Live URL', 'GitHub URL'],
            ...filtered.map((p) => [
                p.name,
                p.category || 'Full-Stack',
                p.status || 'Live',
                p.featured ? 'Yes' : 'No',
                Array.isArray(p.technology) ? p.technology.join(' | ') : '',
                p.onlineLink || '',
                p.githubLink || '',
            ]),
        ];
        const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `projects-export-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Projects exported to CSV');
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Content Studio"
                title="Projects Manager"
                subtitle="Create, edit, pin featured builds, categorize your stack, and publish live portfolio work."
                actions={
                    <>
                        {selectedIds.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setBulkConfirmOpen(true)}
                                className="px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/35 text-red-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                                <Trash2 size={14} />
                                Delete Selected ({selectedIds.length})
                            </button>
                        )}
                        <button type="button" onClick={exportCSV} className="adm-btn-ghost">
                            <Download size={15} />
                            <span>Export CSV</span>
                        </button>
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={16} />
                            <span>Add Project</span>
                        </button>
                    </>
                }
            />

            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={FolderKanban} label="Total Projects" value={stats.total} delay={0} />
                <StatCard icon={Sparkles} label="Live Builds" value={stats.live} accentColor="#10b981" delay={0.05} />
                <StatCard icon={Star} label="Featured Pinned" value={stats.featured} accentColor="#f59e0b" delay={0.1} />
                <StatCard icon={Copy} label="Unique Technologies" value={stats.techCount} accentColor="#38bdf8" delay={0.15} />
            </div>

            {/* Filters & Search Bar */}
            <div className="adm-card rounded-2xl p-4 space-y-3">
                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by project name, description, or tech..."
                            className="adm-input !pl-10"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="adm-input !w-auto text-xs font-semibold"
                        >
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    Status: {s}
                                </option>
                            ))}
                        </select>

                        <div className="inline-flex rounded-xl border p-1" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                style={{
                                    background: viewMode === 'grid' ? 'var(--adm-accent)' : 'transparent',
                                    color: viewMode === 'grid' ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                                }}
                            >
                                <LayoutGrid size={14} />
                                Grid
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                style={{
                                    background: viewMode === 'table' ? 'var(--adm-accent)' : 'transparent',
                                    color: viewMode === 'table' ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                                }}
                            >
                                <List size={14} />
                                Table
                            </button>
                        </div>
                    </div>
                </div>

                {/* Category Pills */}
                <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => {
                        const active = categoryFilter === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setCategoryFilter(cat)}
                                className="px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
                                style={{
                                    background: active ? 'var(--adm-accent)' : 'var(--adm-surface-2)',
                                    borderColor: active ? 'transparent' : 'var(--adm-border)',
                                    color: active ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                                }}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="adm-card rounded-2xl h-80 animate-pulse" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={FolderKanban}
                    title="No projects match your filter"
                    description="Try clearing search filters or publish your next project build."
                    action={
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={15} />
                            Add First Project
                        </button>
                    }
                />
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filtered.map((project) => {
                        const isSelected = selectedIds.includes(project._id);
                        const techs = Array.isArray(project.technology) ? project.technology : [];
                        return (
                            <div
                                key={project._id}
                                className="adm-card rounded-2xl overflow-hidden flex flex-col justify-between group transition-all duration-200 hover:-translate-y-0.5"
                                style={{
                                    borderColor: isSelected ? 'var(--adm-accent)' : 'var(--adm-border)',
                                }}
                            >
                                <div>
                                    <div className="relative h-44 overflow-hidden bg-black/20">
                                        <img
                                            src={project.hero}
                                            alt={project.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                                        {/* Top overlay actions */}
                                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                                            <button
                                                type="button"
                                                onClick={() => toggleSelect(project._id)}
                                                className="w-7 h-7 rounded-lg bg-black/55 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer"
                                                title="Select"
                                            >
                                                {isSelected ? <CheckSquare size={14} className="text-amber-400" /> : <Square size={14} />}
                                            </button>

                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleFeatured(project)}
                                                    title={project.featured ? 'Unpin Featured' : 'Pin as Featured'}
                                                    className="w-7 h-7 rounded-lg bg-black/55 backdrop-blur-sm flex items-center justify-center cursor-pointer"
                                                >
                                                    <Star
                                                        size={14}
                                                        className={project.featured ? 'text-amber-400 fill-amber-400' : 'text-white/75'}
                                                    />
                                                </button>
                                                <StatusBadge tone={statusTone(project.status || 'Live')}>
                                                    {project.status || 'Live'}
                                                </StatusBadge>
                                            </div>
                                        </div>

                                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                                            <span className="adm-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black/60 text-white">
                                                {project.category || 'Full-Stack'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setPreviewProject(project)}
                                                className="px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] font-semibold flex items-center gap-1 hover:bg-black/80 cursor-pointer"
                                            >
                                                <Eye size={12} />
                                                Preview
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-4 sm:p-5 space-y-3">
                                        <h3 className="text-lg font-extrabold tracking-tight truncate" style={{ color: 'var(--adm-ink)' }}>
                                            {project.name}
                                        </h3>
                                        <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--adm-muted)' }}>
                                            {project.desc}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {techs.slice(0, 5).map((t, idx) => (
                                                <span
                                                    key={`${t}-${idx}`}
                                                    className="adm-mono text-[10px] px-2 py-0.5 rounded-md border"
                                                    style={{
                                                        background: 'var(--adm-surface-2)',
                                                        borderColor: 'var(--adm-border)',
                                                        color: 'var(--adm-muted)',
                                                    }}
                                                >
                                                    {t.trim()}
                                                </span>
                                            ))}
                                            {techs.length > 5 && (
                                                <span className="adm-mono text-[10px] px-2 py-0.5 opacity-60">+{techs.length - 5}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div
                                    className="px-4 py-3 border-t flex items-center justify-between gap-2"
                                    style={{ borderColor: 'var(--adm-border)' }}
                                >
                                    <div className="flex items-center gap-1.5">
                                        {project.onlineLink && (
                                            <a
                                                href={project.onlineLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-8 h-8 rounded-lg border flex items-center justify-center hover:border-[var(--adm-accent)]"
                                                style={{ borderColor: 'var(--adm-border)' }}
                                                title="Live URL"
                                            >
                                                <ExternalLink size={14} />
                                            </a>
                                        )}
                                        {project.githubLink && (
                                            <a
                                                href={project.githubLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-8 h-8 rounded-lg border flex items-center justify-center hover:border-[var(--adm-accent)]"
                                                style={{ borderColor: 'var(--adm-border)' }}
                                                title="GitHub Repository"
                                            >
                                                <Github size={14} />
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => openDuplicate(project)}
                                            title="Duplicate"
                                            className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer hover:border-[var(--adm-accent)]"
                                            style={{ borderColor: 'var(--adm-border)' }}
                                        >
                                            <Copy size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openEdit(project)}
                                            title="Edit Project"
                                            className="px-2.5 h-8 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer hover:border-[var(--adm-accent)]"
                                            style={{
                                                borderColor: 'var(--adm-border)',
                                                background: 'var(--adm-accent-soft)',
                                                color: 'var(--adm-accent)',
                                            }}
                                        >
                                            <Pencil size={12} />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(project)}
                                            title="Delete Project"
                                            className="w-8 h-8 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 flex items-center justify-center cursor-pointer hover:bg-red-500/20"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="adm-card rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b adm-mono text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)', color: 'var(--adm-muted)' }}>
                                <tr>
                                    <th className="px-4 py-3.5">Project</th>
                                    <th className="px-4 py-3.5">Category</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5">Technologies</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
                                {filtered.map((project) => (
                                    <tr key={project._id} className="hover:bg-white/[0.02]">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={project.hero}
                                                    alt={project.name}
                                                    className="w-12 h-12 rounded-xl object-cover shrink-0 border"
                                                    style={{ borderColor: 'var(--adm-border)' }}
                                                />
                                                <div className="min-w-0">
                                                    <div className="font-bold flex items-center gap-1.5">
                                                        <span>{project.name}</span>
                                                        {project.featured && <Star size={12} className="text-amber-400 fill-amber-400" />}
                                                    </div>
                                                    <div className="text-xs truncate max-w-xs" style={{ color: 'var(--adm-muted)' }}>
                                                        {project.desc}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-xs font-semibold">{project.category || 'Full-Stack'}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge tone={statusTone(project.status || 'Live')}>{project.status || 'Live'}</StatusBadge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1 max-w-xs">
                                                {(Array.isArray(project.technology) ? project.technology : []).slice(0, 3).map((t, i) => (
                                                    <span key={i} className="adm-mono text-[10px] px-2 py-0.5 rounded border" style={{ borderColor: 'var(--adm-border)' }}>
                                                        {t.trim()}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button type="button" onClick={() => handleToggleFeatured(project)} className="p-2 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)' }}>
                                                    <Star size={13} className={project.featured ? 'text-amber-400 fill-amber-400' : ''} />
                                                </button>
                                                <button type="button" onClick={() => openEdit(project)} className="p-2 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }}>
                                                    <Pencil size={13} />
                                                </button>
                                                <button type="button" onClick={() => setDeleteTarget(project)} className="p-2 rounded-lg border border-red-500/30 text-red-400 cursor-pointer">
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Add / Edit Project Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="adm-card-solid w-full max-w-2xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col"
                    >
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <div>
                                <div className="adm-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--adm-accent)' }}>
                                    {editingProject ? 'Edit Project' : 'Publish Build'}
                                </div>
                                <h2 className="text-xl font-extrabold">{editingProject ? editingProject.name : 'Add New Project'}</h2>
                            </div>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl hover:bg-white/5 cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
                            {/* Cover Preview + Upload */}
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                                <div className="sm:col-span-5 h-32 rounded-xl border overflow-hidden flex items-center justify-center relative" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                                    {previewImg ? (
                                        <img src={previewImg} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-xs opacity-60">Cover Preview</span>
                                    )}
                                </div>
                                <div className="sm:col-span-7 space-y-2">
                                    <label className="inline-flex items-center gap-2 adm-btn-ghost text-xs cursor-pointer">
                                        <Upload size={14} style={{ color: 'var(--adm-accent)' }} />
                                        <span>{form.heroFile ? form.heroFile.name : 'Upload Cover Image'}</span>
                                        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                                    </label>
                                    <input
                                        type="url"
                                        placeholder="Or paste cover image URL (https://...)"
                                        value={form.heroUrl}
                                        onChange={(e) => {
                                            setForm((prev) => ({ ...prev, heroUrl: e.target.value, heroFile: null }));
                                            setPreviewImg(e.target.value);
                                        }}
                                        className="adm-input text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Project Name *</label>
                                    <input
                                        value={form.name}
                                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                        placeholder="e.g. Studio Portfolio CMS"
                                        className="adm-input"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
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
                                        <label className="block text-xs font-semibold mb-1.5">Status</label>
                                        <select
                                            value={form.status}
                                            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                                            className="adm-input"
                                        >
                                            {STATUSES.filter((s) => s !== 'All').map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Description *</label>
                                <textarea
                                    rows={3}
                                    value={form.desc}
                                    onChange={(e) => setForm((p) => ({ ...p, desc: e.target.value }))}
                                    placeholder="Describe the architecture, features, and impact..."
                                    className="adm-input"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Technologies (comma separated) *</label>
                                <input
                                    value={form.technology}
                                    onChange={(e) => setForm((p) => ({ ...p, technology: e.target.value }))}
                                    placeholder="React, Node.js, MongoDB, Tailwind CSS"
                                    className="adm-input"
                                    required
                                />
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                    {TECH_SUGGESTIONS.map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => appendTechSuggestion(t)}
                                            className="adm-mono text-[10px] px-2 py-0.5 rounded-full border cursor-pointer hover:border-[var(--adm-accent)]"
                                            style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-muted)' }}
                                        >
                                            + {t}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Live Demo URL *</label>
                                    <input
                                        value={form.onlineLink}
                                        onChange={(e) => setForm((p) => ({ ...p, onlineLink: e.target.value }))}
                                        placeholder="https://my-project.vercel.app"
                                        className="adm-input"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">GitHub Repo URL</label>
                                    <input
                                        value={form.githubLink}
                                        onChange={(e) => setForm((p) => ({ ...p, githubLink: e.target.value }))}
                                        placeholder="https://github.com/Bhagwan8379/..."
                                        className="adm-input"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Key Highlights (one per line, optional)</label>
                                <textarea
                                    rows={2}
                                    value={form.highlights}
                                    onChange={(e) => setForm((p) => ({ ...p, highlights: e.target.value }))}
                                    placeholder="JWT + Voice authentication&#10;Real-time dashboard metrics"
                                    className="adm-input text-xs"
                                />
                            </div>

                            <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    checked={form.featured}
                                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                                    className="w-4 h-4 accent-[var(--adm-accent)]"
                                />
                                <span>Pin as Featured Project</span>
                            </label>

                            <div className="flex justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="adm-btn-ghost">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isAdding || isUpdating} className="adm-btn-primary">
                                    {isAdding || isUpdating ? 'Saving...' : editingProject ? 'Save Changes' : 'Publish Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Quick Preview Modal */}
            {previewProject && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setPreviewProject(null)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-xl rounded-2xl overflow-hidden">
                        <div className="relative h-52">
                            <img src={previewProject.hero} alt={previewProject.name} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setPreviewProject(null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-center gap-2">
                                <StatusBadge tone="accent">{previewProject.category || 'Full-Stack'}</StatusBadge>
                                <StatusBadge tone={statusTone(previewProject.status || 'Live')}>{previewProject.status || 'Live'}</StatusBadge>
                            </div>
                            <h3 className="text-2xl font-extrabold">{previewProject.name}</h3>
                            <p className="text-sm leading-relaxed" style={{ color: 'var(--adm-muted)' }}>{previewProject.desc}</p>
                            {Array.isArray(previewProject.highlights) && previewProject.highlights.length > 0 && (
                                <ul className="list-disc pl-5 text-xs space-y-1" style={{ color: 'var(--adm-muted)' }}>
                                    {previewProject.highlights.map((h, i) => <li key={i}>{h}</li>)}
                                </ul>
                            )}
                            <div className="flex flex-wrap gap-1.5">
                                {(Array.isArray(previewProject.technology) ? previewProject.technology : []).map((t, i) => (
                                    <span key={i} className="adm-mono text-[11px] px-2.5 py-0.5 rounded-full border" style={{ borderColor: 'var(--adm-border)' }}>
                                        {t.trim()}
                                    </span>
                                ))}
                            </div>
                            <div className="flex gap-3 pt-2">
                                {previewProject.onlineLink && (
                                    <a href={previewProject.onlineLink} target="_blank" rel="noopener noreferrer" className="adm-btn-primary text-xs">
                                        <ExternalLink size={14} /> Open Live
                                    </a>
                                )}
                                {previewProject.githubLink && (
                                    <a href={previewProject.githubLink} target="_blank" rel="noopener noreferrer" className="adm-btn-ghost text-xs">
                                        <Github size={14} /> Repository
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                title="Delete Project"
                message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from your portfolio?`}
            />

            <ConfirmModal
                open={bulkConfirmOpen}
                onClose={() => setBulkConfirmOpen(false)}
                onConfirm={handleBulkDelete}
                loading={isBulkDeleting}
                title={`Delete ${selectedIds.length} Projects`}
                message="All selected projects will be permanently deleted from your portfolio."
                confirmText={`Delete ${selectedIds.length}`}
            />
        </div>
    );
};

export default Projects;
