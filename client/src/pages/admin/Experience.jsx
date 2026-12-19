// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import { Plus, Briefcase, MapPin, Calendar, Pencil, Trash2, X, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddExperienceMutation,
    useDeleteExperienceMutation,
    useGetAllExperienceQuery,
    useUpdateExperienceMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, EmptyState, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const TYPES = ['Internship', 'Full-Time', 'Freelance', 'Contract', 'Part-Time'];

const EMPTY_EXP = {
    role: '',
    company: '',
    location: '',
    type: 'Full-Time',
    startDate: '',
    endDate: 'Present',
    current: false,
    description: '',
    highlights: '',
    technologies: '',
    visible: true,
};

const Experience = () => {
    const { data: list = [], isLoading } = useGetAllExperienceQuery();
    const [addExp, { isLoading: isAdding }] = useAddExperienceMutation();
    const [updateExp, { isLoading: isUpdating }] = useUpdateExperienceMutation();
    const [deleteExp, { isLoading: isDeleting }] = useDeleteExperienceMutation();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [form, setForm] = useState(EMPTY_EXP);

    const openAdd = () => {
        setEditing(null);
        setForm(EMPTY_EXP);
        setIsModalOpen(true);
    };

    const openEdit = (item) => {
        setEditing(item);
        setForm({
            role: item.role || '',
            company: item.company || '',
            location: item.location || '',
            type: item.type || 'Full-Time',
            startDate: item.startDate || '',
            endDate: item.endDate || 'Present',
            current: Boolean(item.current),
            description: item.description || '',
            highlights: Array.isArray(item.highlights) ? item.highlights.join('\n') : '',
            technologies: Array.isArray(item.technologies) ? item.technologies.join(', ') : '',
            visible: item.visible !== false,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.role.trim() || !form.company.trim() || !form.startDate.trim()) {
            toast.error('Role, company, and start date are required.');
            return;
        }
        try {
            if (editing) {
                await updateExp({ id: editing._id, ...form }).unwrap();
                toast.success('Experience updated!');
            } else {
                await addExp(form).unwrap();
                toast.success('Experience added!');
            }
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Save failed.');
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Career & Milestones"
                title="Experience Manager"
                subtitle="Track internships, full-time engineering roles, freelance engagements, and key deliverables."
                actions={
                    <button type="button" onClick={openAdd} className="adm-btn-primary">
                        <Plus size={16} /> Add Experience
                    </button>
                }
            />

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => <div key={i} className="adm-card rounded-2xl h-40 animate-pulse" />)}
                </div>
            ) : list.length === 0 ? (
                <EmptyState
                    icon={Briefcase}
                    title="No experience entries yet"
                    description="Add internships, freelance roles, or employment history."
                    action={
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={15} /> Add Experience
                        </button>
                    }
                />
            ) : (
                <div className="space-y-4">
                    {list.map((item) => (
                        <div key={item._id} className="adm-card rounded-2xl p-5 sm:p-6 space-y-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <StatusBadge tone={item.current ? 'success' : 'accent'}>{item.type}</StatusBadge>
                                        {item.current && <StatusBadge tone="success">Current</StatusBadge>}
                                        <span className="adm-mono text-xs flex items-center gap-1" style={{ color: 'var(--adm-muted)' }}>
                                            <Calendar size={12} /> {item.startDate} — {item.current ? 'Present' : item.endDate}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-extrabold">{item.role}</h3>
                                    <div className="flex flex-wrap items-center gap-3 text-sm font-semibold" style={{ color: 'var(--adm-muted)' }}>
                                        <span style={{ color: 'var(--adm-accent)' }}>{item.company}</span>
                                        {item.location && (
                                            <span className="flex items-center gap-1 text-xs">
                                                <MapPin size={12} /> {item.location}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(item)}
                                        className="px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                        style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-accent-soft)', color: 'var(--adm-accent)' }}
                                    >
                                        <Pencil size={12} /> Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(item)}
                                        className="p-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>

                            {item.description && (
                                <p className="text-sm leading-relaxed" style={{ color: 'var(--adm-muted)' }}>
                                    {item.description}
                                </p>
                            )}

                            {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                                <ul className="space-y-1.5 text-xs">
                                    {item.highlights.map((h, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <CheckCircle2 size={13} className="mt-0.5 shrink-0" style={{ color: 'var(--adm-accent)' }} />
                                            <span>{h}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {Array.isArray(item.technologies) && item.technologies.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {item.technologies.map((t, i) => (
                                        <span
                                            key={i}
                                            className="adm-mono text-[10px] px-2.5 py-0.5 rounded-full border"
                                            style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)', color: 'var(--adm-muted)' }}
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h2 className="text-xl font-extrabold">{editing ? 'Edit Experience' : 'Add Experience'}</h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Role / Title *</label>
                                    <input value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} placeholder="Full-Stack Developer" className="adm-input" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Company / Studio *</label>
                                    <input value={form.company} onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} placeholder="Devata Tech Pvt. Ltd." className="adm-input" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Type</label>
                                    <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} className="adm-input">
                                        {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Location</label>
                                    <input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} placeholder="Aurangabad / Remote" className="adm-input" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Start Date *</label>
                                    <input value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} placeholder="Jan 2024" className="adm-input" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">End Date / Duration</label>
                                    <input
                                        value={form.current ? 'Present' : form.endDate}
                                        disabled={form.current}
                                        onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                                        placeholder="May 2024"
                                        className="adm-input"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                <input type="checkbox" checked={form.current} onChange={(e) => setForm((p) => ({ ...p, current: e.target.checked }))} className="accent-[var(--adm-accent)]" />
                                Currently working in this role
                            </label>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Summary Description</label>
                                <textarea rows={2} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="adm-input" />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Key Highlights (one per line)</label>
                                <textarea rows={3} value={form.highlights} onChange={(e) => setForm((p) => ({ ...p, highlights: e.target.value }))} placeholder="Built REST APIs&#10;Improved dashboard speed by 40%" className="adm-input text-xs" />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Technologies (comma separated)</label>
                                <input value={form.technologies} onChange={(e) => setForm((p) => ({ ...p, technologies: e.target.value }))} placeholder="React, Node.js, MongoDB" className="adm-input" />
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAdding || isUpdating} className="adm-btn-primary">
                                    {isAdding || isUpdating ? 'Saving...' : editing ? 'Save Changes' : 'Add Experience'}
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
                    deleteExp(deleteTarget._id).unwrap().then(() => {
                        toast.success('Experience deleted');
                        setDeleteTarget(null);
                    }).catch(() => toast.error('Delete failed'));
                }}
                loading={isDeleting}
                title="Delete Experience"
                message={`Delete "${deleteTarget?.role}" at ${deleteTarget?.company}?`}
            />
        </div>
    );
};

export default Experience;
