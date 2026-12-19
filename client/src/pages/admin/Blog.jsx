/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import {
    Plus,
    Search,
    FileText,
    Eye,
    Pencil,
    Trash2,
    Clock,
    Globe,
    FileEdit,
    Upload,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddBlogMutation,
    useDeleteBlogMutation,
    useGetAllBlogsQuery,
    useToggleBlogStatusMutation,
    useUpdateBlogMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, EmptyState, StatCard, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const SafeMarkdownPreview = ({ content = '' }) => {
    const lines = String(content).split(/\r?\n/);
    return (
        <div className="space-y-2.5 text-sm leading-relaxed">
            {lines.map((line, i) => {
                if (line.startsWith('### ')) return <h4 key={i} className="text-base font-bold pt-2">{line.slice(4)}</h4>;
                if (line.startsWith('## ')) return <h3 key={i} className="text-lg font-extrabold pt-2" style={{ color: 'var(--adm-accent)' }}>{line.slice(3)}</h3>;
                if (line.startsWith('# ')) return <h2 key={i} className="text-2xl font-extrabold pt-2">{line.slice(2)}</h2>;
                if (line.startsWith('> ')) {
                    return (
                        <blockquote key={i} className="border-l-2 pl-3 italic opacity-85" style={{ borderColor: 'var(--adm-accent)' }}>
                            {line.slice(2)}
                        </blockquote>
                    );
                }
                if (line.startsWith('- ')) {
                    return <div key={i} className="flex gap-2 pl-2"><span>•</span><span>{line.slice(2)}</span></div>;
                }
                if (!line.trim()) return <div key={i} className="h-2" />;
                return <p key={i} style={{ color: 'var(--adm-ink)' }}>{line}</p>;
            })}
        </div>
    );
};

const EMPTY_BLOG = {
    title: '',
    slug: '',
    excerpt: '',
    content: '# New Case Study\n\nWrite your engineering notes here using Markdown...',
    category: 'Engineering',
    tags: 'React, Node.js',
    status: 'Draft',
    featured: false,
    coverImage: '',
    heroFile: null,
};

const Blog = () => {
    const { data: blogs = [], isLoading } = useGetAllBlogsQuery();
    const [addBlog, { isLoading: isAdding }] = useAddBlogMutation();
    const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();
    const [toggleStatus] = useToggleBlogStatusMutation();
    const [deleteBlog, { isLoading: isDeleting }] = useDeleteBlogMutation();

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editorTab, setEditorTab] = useState('write');
    const [editing, setEditing] = useState(null);
    const [readerBlog, setReaderBlog] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [form, setForm] = useState(EMPTY_BLOG);

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return blogs.filter((b) => {
            const matchSt = statusFilter === 'All' || b.status === statusFilter;
            const matchQ =
                !q ||
                b.title?.toLowerCase().includes(q) ||
                b.category?.toLowerCase().includes(q) ||
                (b.tags || []).join(' ').toLowerCase().includes(q);
            return matchSt && matchQ;
        });
    }, [blogs, statusFilter, search]);

    const openAdd = () => {
        setEditing(null);
        setForm(EMPTY_BLOG);
        setEditorTab('write');
        setIsModalOpen(true);
    };

    const openEdit = (b) => {
        setEditing(b);
        setForm({
            title: b.title || '',
            slug: b.slug || '',
            excerpt: b.excerpt || '',
            content: b.content || '',
            category: b.category || 'Engineering',
            tags: Array.isArray(b.tags) ? b.tags.join(', ') : '',
            status: b.status || 'Draft',
            featured: Boolean(b.featured),
            coverImage: b.coverImage || '',
            heroFile: null,
        });
        setEditorTab('write');
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.content.trim()) {
            toast.error('Title and content are required.');
            return;
        }
        const fd = new FormData();
        fd.append('title', form.title.trim());
        if (form.slug.trim()) fd.append('slug', form.slug.trim());
        fd.append('excerpt', form.excerpt.trim());
        fd.append('content', form.content);
        fd.append('category', form.category);
        fd.append('tags', form.tags);
        fd.append('status', form.status);
        fd.append('featured', String(form.featured));
        if (form.heroFile) {
            fd.append('hero', form.heroFile);
        } else {
            fd.append('coverImage', form.coverImage.trim());
        }

        try {
            if (editing) {
                await updateBlog({ id: editing._id, body: fd }).unwrap();
                toast.success('Article updated!');
            } else {
                await addBlog(fd).unwrap();
                toast.success('Article created!');
            }
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to save article.');
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Editorial & Writing"
                title="Blog & Case Studies"
                subtitle="Draft technical writeups in Markdown, preview live formatting, and publish or unpublish articles."
                actions={
                    <button type="button" onClick={openAdd} className="adm-btn-primary">
                        <Plus size={16} /> Write Article
                    </button>
                }
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={FileText} label="Total Articles" value={blogs.length} />
                <StatCard icon={Globe} label="Published" value={blogs.filter((b) => b.status === 'Published').length} accentColor="#10b981" />
                <StatCard icon={FileEdit} label="Drafts" value={blogs.filter((b) => b.status === 'Draft').length} accentColor="#f59e0b" />
                <StatCard icon={Eye} label="Total Reads" value={blogs.reduce((a, b) => a + (b.views || 0), 0)} accentColor="#38bdf8" />
            </div>

            <div className="adm-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles or tags..." className="adm-input !pl-10" />
                </div>
                <div className="flex gap-1.5">
                    {['All', 'Published', 'Draft'].map((st) => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => setStatusFilter(st)}
                            className="px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
                            style={{
                                background: statusFilter === st ? 'var(--adm-accent)' : 'var(--adm-surface-2)',
                                borderColor: statusFilter === st ? 'transparent' : 'var(--adm-border)',
                                color: statusFilter === st ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                            }}
                        >
                            {st}
                        </button>
                    ))}
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => <div key={i} className="adm-card rounded-2xl h-36 animate-pulse" />)}
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={FileText}
                    title="No articles found"
                    description="Start writing engineering notes, project case studies, or tutorials."
                    action={
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={15} /> Write First Article
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {filtered.map((b) => (
                        <div key={b._id} className="adm-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
                            <div className="space-y-2.5">
                                {b.coverImage && (
                                    <img src={b.coverImage} alt={b.title} className="w-full h-40 object-cover rounded-xl border" style={{ borderColor: 'var(--adm-border)' }} />
                                )}
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <StatusBadge tone={b.status === 'Published' ? 'success' : 'warning'}>{b.status}</StatusBadge>
                                        <StatusBadge tone="accent">{b.category}</StatusBadge>
                                    </div>
                                    <span className="adm-mono text-[11px] flex items-center gap-1" style={{ color: 'var(--adm-muted)' }}>
                                        <Clock size={11} /> {b.readTime || 2} min read
                                    </span>
                                </div>
                                <h3 className="text-lg font-extrabold">{b.title}</h3>
                                <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--adm-muted)' }}>
                                    {b.excerpt}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {(b.tags || []).map((t, i) => (
                                        <span key={i} className="adm-mono text-[10px] px-2 py-0.5 rounded border" style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-muted)' }}>
                                            #{t}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button
                                    type="button"
                                    onClick={() => toggleStatus(b._id).unwrap().then(() => toast.success(`Switched to ${b.status === 'Published' ? 'Draft' : 'Published'}`))}
                                    className="text-xs font-bold cursor-pointer hover:underline"
                                    style={{ color: 'var(--adm-accent)' }}
                                >
                                    {b.status === 'Published' ? 'Unpublish' : 'Publish Now'}
                                </button>
                                <div className="flex items-center gap-1.5">
                                    <button type="button" onClick={() => setReaderBlog(b)} className="p-2 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)' }} title="Preview">
                                        <Eye size={13} />
                                    </button>
                                    <button type="button" onClick={() => openEdit(b)} className="p-2 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }} title="Edit">
                                        <Pencil size={13} />
                                    </button>
                                    <button type="button" onClick={() => setDeleteTarget(b)} className="p-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer" title="Delete">
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Markdown Editor Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-3xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h2 className="text-xl font-extrabold">{editing ? 'Edit Article' : 'Write New Article'}</h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Title *</label>
                                    <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Article headline..." className="adm-input" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">URL Slug (auto if blank)</label>
                                    <input value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} placeholder="my-case-study" className="adm-input" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Category</label>
                                    <input value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="adm-input" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Tags (comma separated)</label>
                                    <input value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))} className="adm-input" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Status</label>
                                    <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} className="adm-input">
                                        <option value="Draft">Draft</option>
                                        <option value="Published">Published</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                                <input
                                    value={form.coverImage}
                                    onChange={(e) => setForm((p) => ({ ...p, coverImage: e.target.value }))}
                                    placeholder="Cover image URL (optional)"
                                    className="adm-input text-xs"
                                />
                                <label className="adm-btn-ghost text-xs cursor-pointer">
                                    <Upload size={14} style={{ color: 'var(--adm-accent)' }} />
                                    <span>{form.heroFile ? form.heroFile.name : 'Upload Cover File'}</span>
                                    <input type="file" accept="image/*" onChange={(e) => setForm((p) => ({ ...p, heroFile: e.target.files?.[0] || null }))} className="hidden" />
                                </label>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Excerpt</label>
                                <input value={form.excerpt} onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))} placeholder="Short summary shown in article cards..." className="adm-input" />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold">Markdown Body *</label>
                                    <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: 'var(--adm-border)' }}>
                                        {['write', 'preview'].map((tab) => (
                                            <button
                                                key={tab}
                                                type="button"
                                                onClick={() => setEditorTab(tab)}
                                                className="px-3 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer"
                                                style={{
                                                    background: editorTab === tab ? 'var(--adm-accent)' : 'transparent',
                                                    color: editorTab === tab ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                                                }}
                                            >
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {editorTab === 'write' ? (
                                    <textarea
                                        rows={9}
                                        value={form.content}
                                        onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                                        className="adm-input adm-mono text-xs leading-relaxed"
                                        required
                                    />
                                ) : (
                                    <div className="p-4 rounded-xl border min-h-[210px] max-h-[280px] overflow-y-auto" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                                        <SafeMarkdownPreview content={form.content} />
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAdding || isUpdating} className="adm-btn-primary">
                                    {isAdding || isUpdating ? 'Saving...' : editing ? 'Save Changes' : 'Save Article'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reader Modal */}
            {readerBlog && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setReaderBlog(null)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-2xl rounded-2xl overflow-hidden max-h-[88vh] flex flex-col">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <StatusBadge tone={readerBlog.status === 'Published' ? 'success' : 'warning'}>{readerBlog.status}</StatusBadge>
                            <button type="button" onClick={() => setReaderBlog(null)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>
                        <div className="p-6 overflow-y-auto space-y-4">
                            {readerBlog.coverImage && <img src={readerBlog.coverImage} alt={readerBlog.title} className="w-full h-48 object-cover rounded-xl" />}
                            <h2 className="text-2xl font-extrabold">{readerBlog.title}</h2>
                            <SafeMarkdownPreview content={readerBlog.content} />
                        </div>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    deleteBlog(deleteTarget._id).unwrap().then(() => {
                        toast.success('Article deleted');
                        setDeleteTarget(null);
                    }).catch(() => toast.error('Delete failed'));
                }}
                loading={isDeleting}
                title="Delete Article"
                message={`Delete "${deleteTarget?.title}" permanently?`}
            />
        </div>
    );
};

export default Blog;
