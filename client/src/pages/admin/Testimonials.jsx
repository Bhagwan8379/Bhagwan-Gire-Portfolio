// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import { Plus, Quote, Star, Pencil, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddTestimonialMutation,
    useDeleteTestimonialMutation,
    useGetAllTestimonialsQuery,
    useUpdateTestimonialMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, EmptyState, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const EMPTY_TESTIMONIAL = {
    name: '',
    role: '',
    company: '',
    quote: '',
    rating: 5,
    projectRef: '',
    featured: true,
    visible: true,
};

const Testimonials = () => {
    const { data: list = [], isLoading } = useGetAllTestimonialsQuery();
    const [addTestimonial, { isLoading: isAdding }] = useAddTestimonialMutation();
    const [updateTestimonial, { isLoading: isUpdating }] = useUpdateTestimonialMutation();
    const [deleteTestimonial, { isLoading: isDeleting }] = useDeleteTestimonialMutation();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [form, setForm] = useState(EMPTY_TESTIMONIAL);

    const openAdd = () => {
        setEditing(null);
        setForm(EMPTY_TESTIMONIAL);
        setIsModalOpen(true);
    };

    const openEdit = (item) => {
        setEditing(item);
        setForm({
            name: item.name || '',
            role: item.role || '',
            company: item.company || '',
            quote: item.quote || '',
            rating: item.rating || 5,
            projectRef: item.projectRef || '',
            featured: item.featured !== false,
            visible: item.visible !== false,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.role.trim() || !form.quote.trim()) {
            toast.error('Name, role, and testimonial quote are required.');
            return;
        }
        try {
            if (editing) {
                await updateTestimonial({ id: editing._id, ...form }).unwrap();
                toast.success('Testimonial updated!');
            } else {
                await addTestimonial(form).unwrap();
                toast.success('Testimonial added!');
            }
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Save failed.');
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Social Proof"
                title="Testimonials & Reviews"
                subtitle="Curate client endorsements, mentor feedback, and star ratings for your portfolio."
                actions={
                    <button type="button" onClick={openAdd} className="adm-btn-primary">
                        <Plus size={16} /> Add Testimonial
                    </button>
                }
            />

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map((i) => <div key={i} className="adm-card rounded-2xl h-44 animate-pulse" />)}
                </div>
            ) : list.length === 0 ? (
                <EmptyState
                    icon={Quote}
                    title="No testimonials yet"
                    description="Add client quotes or team reviews to boost trust."
                    action={
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={15} /> Add Testimonial
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {list.map((t) => (
                        <div key={t._id} className="adm-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: 5 }, (_, i) => (
                                            <Star
                                                key={i}
                                                size={14}
                                                className={i < (t.rating || 5) ? 'text-amber-400 fill-amber-400' : 'opacity-25'}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex gap-1.5">
                                        {t.featured && <StatusBadge tone="accent">Featured</StatusBadge>}
                                        {t.projectRef && <StatusBadge tone="info">{t.projectRef}</StatusBadge>}
                                    </div>
                                </div>
                                <p className="text-sm leading-relaxed italic" style={{ color: 'var(--adm-ink)' }}>
                                    &ldquo;{t.quote}&rdquo;
                                </p>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <div>
                                    <div className="text-sm font-bold">{t.name}</div>
                                    <div className="text-xs" style={{ color: 'var(--adm-muted)' }}>
                                        {t.role}{t.company ? ` · ${t.company}` : ''}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button type="button" onClick={() => openEdit(t)} className="p-2 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }}>
                                        <Pencil size={13} />
                                    </button>
                                    <button type="button" onClick={() => setDeleteTarget(t)} className="p-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer">
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-lg rounded-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h2 className="text-xl font-extrabold">{editing ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Author Name *</label>
                                    <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="adm-input" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Role / Title *</label>
                                    <input value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} className="adm-input" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Company</label>
                                    <input value={form.company} onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} className="adm-input" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Related Project</label>
                                    <input value={form.projectRef} onChange={(e) => setForm((p) => ({ ...p, projectRef: e.target.value }))} className="adm-input" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Rating</label>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setForm((p) => ({ ...p, rating: star }))}
                                            className="p-1 cursor-pointer"
                                        >
                                            <Star size={20} className={star <= form.rating ? 'text-amber-400 fill-amber-400' : 'opacity-30'} />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Quote / Review *</label>
                                <textarea rows={3} value={form.quote} onChange={(e) => setForm((p) => ({ ...p, quote: e.target.value }))} className="adm-input" required />
                            </div>

                            <div className="flex gap-5">
                                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                    <input type="checkbox" checked={form.featured} onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))} className="accent-[var(--adm-accent)]" />
                                    Featured
                                </label>
                                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                    <input type="checkbox" checked={form.visible} onChange={(e) => setForm((p) => ({ ...p, visible: e.target.checked }))} className="accent-[var(--adm-accent)]" />
                                    Visible
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAdding || isUpdating} className="adm-btn-primary">
                                    {isAdding || isUpdating ? 'Saving...' : editing ? 'Save Changes' : 'Add Testimonial'}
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
                    deleteTestimonial(deleteTarget._id).unwrap().then(() => {
                        toast.success('Testimonial deleted');
                        setDeleteTarget(null);
                    }).catch(() => toast.error('Delete failed'));
                }}
                loading={isDeleting}
                title="Delete Testimonial"
                message={`Remove testimonial from "${deleteTarget?.name}"?`}
            />
        </div>
    );
};

export default Testimonials;
