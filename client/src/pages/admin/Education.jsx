// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import {
    Plus,
    Search,
    GraduationCap,
    Pencil,
    Trash2,
    MapPin,
    Award,
    Calendar,
    LayoutGrid,
    List,
    X,
    BookOpen,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddEducationMutation,
    useDeleteEducationMutation,
    useGetAllEducationQuery,
    useUpdateEducationMutation,
} from '../../redux/api/educationApi';
import { AdminPageHeader, EmptyState, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const EMPTY_EDU = {
    degree: '',
    stream: '',
    institute: '',
    college: '',
    year: '',
    grade: '',
    location: '',
    status: 'Completed',
    description: '',
};

const Education = () => {
    const { data: list = [], isLoading } = useGetAllEducationQuery();
    const [addEducation, { isLoading: isAdding }] = useAddEducationMutation();
    const [updateEducation, { isLoading: isUpdating }] = useUpdateEducationMutation();
    const [deleteEducation, { isLoading: isDeleting }] = useDeleteEducationMutation();

    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState('timeline');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [form, setForm] = useState(EMPTY_EDU);

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        if (!q) return list;
        return list.filter(
            (e) =>
                e.degree?.toLowerCase().includes(q) ||
                e.stream?.toLowerCase().includes(q) ||
                e.institute?.toLowerCase().includes(q) ||
                e.college?.toLowerCase().includes(q)
        );
    }, [list, search]);

    const openAdd = () => {
        setEditingItem(null);
        setForm(EMPTY_EDU);
        setIsModalOpen(true);
    };

    const openEdit = (edu) => {
        setEditingItem(edu);
        setForm({
            degree: edu.degree || '',
            stream: edu.stream || '',
            institute: edu.institute || '',
            college: edu.college || '',
            year: edu.year || '',
            grade: edu.grade || '',
            location: edu.location || '',
            status: edu.status || 'Completed',
            description: edu.description || '',
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.degree.trim() || !form.stream.trim() || !form.institute.trim() || !form.year.trim()) {
            toast.error('Please fill in Degree, Stream, Institute, and Year.');
            return;
        }
        try {
            if (editingItem) {
                await updateEducation({ id: editingItem._id, educationData: form }).unwrap();
                toast.success('Education record updated!');
            } else {
                await addEducation(form).unwrap();
                toast.success('Education record added!');
            }
            setIsModalOpen(false);
            setForm(EMPTY_EDU);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to save education record.');
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteEducation(deleteTarget._id).unwrap();
            toast.success('Education record deleted');
            setDeleteTarget(null);
        } catch {
            toast.error('Failed to delete education record.');
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Academic Background"
                title="Education Timeline"
                subtitle="Manage your degrees, certifications, coursework, grades, and university timeline."
                actions={
                    <button type="button" onClick={openAdd} className="adm-btn-primary">
                        <Plus size={16} />
                        <span>Add Education</span>
                    </button>
                }
            />

            {/* Controls */}
            <div className="adm-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search degrees, streams, or universities..."
                        className="adm-input !pl-10"
                    />
                </div>

                <div className="inline-flex rounded-xl border p-1 self-start sm:self-auto" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                    <button
                        type="button"
                        onClick={() => setViewMode('timeline')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        style={{
                            background: viewMode === 'timeline' ? 'var(--adm-accent)' : 'transparent',
                            color: viewMode === 'timeline' ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                        }}
                    >
                        <LayoutGrid size={14} /> Timeline
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('table')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        style={{
                            background: viewMode === 'table' ? 'var(--adm-accent)' : 'transparent',
                            color: viewMode === 'table' ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                        }}
                    >
                        <List size={14} /> Table
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => <div key={i} className="adm-card rounded-2xl h-36 animate-pulse" />)}
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={GraduationCap}
                    title="No education records yet"
                    description="Add your academic degrees and certifications to showcase your credentials."
                    action={
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={15} /> Add Education
                        </button>
                    }
                />
            ) : viewMode === 'timeline' ? (
                <div className="space-y-4">
                    {filtered.map((edu, idx) => (
                        <div key={edu._id} className="flex gap-4">
                            <div className="hidden sm:flex flex-col items-center pt-5">
                                <div
                                    className="w-3.5 h-3.5 rounded-full border-2 shrink-0"
                                    style={{
                                        borderColor: 'var(--adm-accent)',
                                        background: idx === 0 ? 'var(--adm-accent)' : 'var(--adm-surface-solid)',
                                    }}
                                />
                                {idx < filtered.length - 1 && (
                                    <div className="w-0.5 flex-1 mt-2" style={{ background: 'var(--adm-border)' }} />
                                )}
                            </div>

                            <div className="adm-card rounded-2xl p-5 flex-1 space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <StatusBadge tone={edu.status === 'Pursuing' ? 'warning' : 'success'}>
                                                {edu.status || 'Completed'}
                                            </StatusBadge>
                                            <span className="adm-mono text-xs font-bold flex items-center gap-1" style={{ color: 'var(--adm-accent)' }}>
                                                <Calendar size={12} /> {edu.year}
                                            </span>
                                            {edu.grade && (
                                                <StatusBadge tone="info">{edu.grade}</StatusBadge>
                                            )}
                                        </div>
                                        <h3 className="text-lg font-extrabold" style={{ color: 'var(--adm-ink)' }}>
                                            {edu.degree}
                                        </h3>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(edu)}
                                            className="px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                            style={{
                                                borderColor: 'var(--adm-border)',
                                                background: 'var(--adm-accent-soft)',
                                                color: 'var(--adm-accent)',
                                            }}
                                        >
                                            <Pencil size={12} /> Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(edu)}
                                            className="p-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs" style={{ color: 'var(--adm-muted)' }}>
                                    <div className="flex items-center gap-1.5">
                                        <Award size={13} style={{ color: 'var(--adm-accent)' }} />
                                        <span>{edu.stream}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <GraduationCap size={13} />
                                        <span className="truncate">{edu.institute}</span>
                                    </div>
                                    {(edu.college || edu.location) && (
                                        <div className="flex items-center gap-1.5">
                                            {edu.location ? <MapPin size={13} /> : <BookOpen size={13} />}
                                            <span className="truncate">{edu.location || edu.college}</span>
                                        </div>
                                    )}
                                </div>

                                {edu.description && (
                                    <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--adm-muted)' }}>
                                        {edu.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="adm-card rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b adm-mono text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)', color: 'var(--adm-muted)' }}>
                                <tr>
                                    <th className="px-5 py-3.5">Degree</th>
                                    <th className="px-5 py-3.5">Stream</th>
                                    <th className="px-5 py-3.5">Institute</th>
                                    <th className="px-5 py-3.5">Years</th>
                                    <th className="px-5 py-3.5">Grade</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
                                {filtered.map((edu) => (
                                    <tr key={edu._id} className="hover:bg-white/[0.02]">
                                        <td className="px-5 py-3.5 font-bold">{edu.degree}</td>
                                        <td className="px-5 py-3.5 text-xs">{edu.stream}</td>
                                        <td className="px-5 py-3.5 text-xs">{edu.institute}</td>
                                        <td className="px-5 py-3.5 adm-mono text-xs">{edu.year}</td>
                                        <td className="px-5 py-3.5 text-xs">{edu.grade || '—'}</td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex gap-1.5">
                                                <button type="button" onClick={() => openEdit(edu)} className="p-2 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }}>
                                                    <Pencil size={13} />
                                                </button>
                                                <button type="button" onClick={() => setDeleteTarget(edu)} className="p-2 rounded-lg border border-red-500/30 text-red-400 cursor-pointer">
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

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-lg rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h2 className="text-xl font-extrabold">{editingItem ? 'Edit Education' : 'Add Education'}</h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Degree / Qualification *</label>
                                    <input
                                        value={form.degree}
                                        onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                                        placeholder="e.g. B.Sc. Computer Science"
                                        className="adm-input"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Stream / Major *</label>
                                    <input
                                        value={form.stream}
                                        onChange={(e) => setForm((p) => ({ ...p, stream: e.target.value }))}
                                        placeholder="e.g. Computer Science"
                                        className="adm-input"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">University / Board *</label>
                                <input
                                    value={form.institute}
                                    onChange={(e) => setForm((p) => ({ ...p, institute: e.target.value }))}
                                    placeholder="e.g. Dr. Babasaheb Ambedkar Marathwada University"
                                    className="adm-input"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">College Name</label>
                                    <input
                                        value={form.college}
                                        onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
                                        placeholder="Optional college name"
                                        className="adm-input"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Duration / Year *</label>
                                    <input
                                        value={form.year}
                                        onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                                        placeholder="e.g. 2021 - 2024"
                                        className="adm-input"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Grade / CGPA</label>
                                    <input
                                        value={form.grade}
                                        onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}
                                        placeholder="e.g. 8.8 CGPA"
                                        className="adm-input"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Location</label>
                                    <input
                                        value={form.location}
                                        onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                                        placeholder="City, India"
                                        className="adm-input"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Status</label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                                        className="adm-input"
                                    >
                                        <option value="Completed">Completed</option>
                                        <option value="Pursuing">Pursuing</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Highlights / Coursework</label>
                                <textarea
                                    rows={2}
                                    value={form.description}
                                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                                    placeholder="Key subjects, achievements, or honors..."
                                    className="adm-input text-xs"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAdding || isUpdating} className="adm-btn-primary">
                                    {isAdding || isUpdating ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Record'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                title="Delete Education Record"
                message={`Remove "${deleteTarget?.degree}" from your education timeline?`}
            />
        </div>
    );
};

export default Education;
