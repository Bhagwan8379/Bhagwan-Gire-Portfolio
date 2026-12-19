// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import {
    Award,
    Plus,
    Search,
    Star,
    ExternalLink,
    Pencil,
    Trash2,
    Download,
    Copy,
    Calendar,
    Building2,
    LayoutGrid,
    List,
    Upload,
    Eye,
    EyeOff,
    X,
    BadgeCheck,
    FileText,
    Image as ImageIcon,
    Paperclip,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddCertificationMutation,
    useDeleteCertificationMutation,
    useGetAllCertificationsQuery,
    useToggleCertificationFeaturedMutation,
    useUpdateCertificationMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, EmptyState, StatCard, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const CATEGORIES = ['All', 'Full-Stack', 'Frontend', 'Backend', 'Mobile', 'Cloud & DevOps', 'Database', 'Security', 'Other'];
const ACCEPTED_CERT_FILES = 'image/*,.pdf,.doc,.docx,.txt,.rtf,.odt,.ppt,.pptx';
const MAX_CERT_FILE_BYTES = 15 * 1024 * 1024;

const EMPTY_CERT = {
    title: '',
    issuer: '',
    issueDate: '',
    expiryDate: 'No Expiry',
    credentialId: '',
    credentialUrl: '',
    category: 'Full-Stack',
    skills: '',
    description: '',
    featured: true,
    visible: true,
    badgeImage: '',
    heroFile: null,
    certificateFileUrl: '',
    certificateFileName: '',
    certificateFileType: '',
    certificateFileSize: 0,
    certificateFile: null,
    removeCertificateFile: false,
};

const formatFileSize = (bytes) => {
    const n = Number(bytes) || 0;
    if (!n) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

const detectLocalFileType = (nameOrUrl = '', mime = '') => {
    const clean = String(nameOrUrl).split('?')[0].toLowerCase();
    if (mime === 'application/pdf' || clean.endsWith('.pdf')) return 'pdf';
    if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/.test(clean)) return 'image';
    if (/\.(doc|docx|txt|rtf|odt|ppt|pptx)$/.test(clean)) return 'document';
    return clean ? 'document' : '';
};

const fileBadgeInfo = (type) => {
    if (type === 'pdf') return { label: 'PDF', tone: 'danger', icon: FileText };
    if (type === 'image') return { label: 'IMAGE', tone: 'info', icon: ImageIcon };
    return { label: 'DOC', tone: 'warning', icon: Paperclip };
};

const Certifications = () => {
    const { data: certs = [], isLoading } = useGetAllCertificationsQuery();
    const [addCertification, { isLoading: isAdding }] = useAddCertificationMutation();
    const [updateCertification, { isLoading: isUpdating }] = useUpdateCertificationMutation();
    const [toggleFeatured] = useToggleCertificationFeaturedMutation();
    const [deleteCertification, { isLoading: isDeleting }] = useDeleteCertificationMutation();

    const [search, setSearch] = useState('');
    const [catFilter, setCatFilter] = useState('All');
    const [viewMode, setViewMode] = useState('grid');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [viewerCert, setViewerCert] = useState(null);
    const [isDraggingDoc, setIsDraggingDoc] = useState(false);
    const [form, setForm] = useState(EMPTY_CERT);
    const [previewBadge, setPreviewBadge] = useState('');

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return certs.filter((c) => {
            const matchCat = catFilter === 'All' || c.category === catFilter;
            const matchQ =
                !q ||
                c.title?.toLowerCase().includes(q) ||
                c.issuer?.toLowerCase().includes(q) ||
                c.credentialId?.toLowerCase().includes(q) ||
                c.certificateFileName?.toLowerCase().includes(q) ||
                (c.skills || []).join(' ').toLowerCase().includes(q);
            return matchCat && matchQ;
        });
    }, [certs, catFilter, search]);

    const stats = useMemo(() => {
        const issuers = new Set(certs.map((c) => c.issuer?.trim()).filter(Boolean));
        return {
            total: certs.length,
            featured: certs.filter((c) => c.featured).length,
            withFiles: certs.filter((c) => Boolean(c.certificateFileUrl)).length,
            issuers: issuers.size,
        };
    }, [certs]);

    const openAdd = () => {
        setEditing(null);
        setForm(EMPTY_CERT);
        setPreviewBadge('');
        setIsModalOpen(true);
    };

    const openEdit = (cert) => {
        setEditing(cert);
        setForm({
            title: cert.title || '',
            issuer: cert.issuer || '',
            issueDate: cert.issueDate || '',
            expiryDate: cert.expiryDate || 'No Expiry',
            credentialId: cert.credentialId || '',
            credentialUrl: cert.credentialUrl || '',
            category: cert.category || 'Full-Stack',
            skills: Array.isArray(cert.skills) ? cert.skills.join(', ') : '',
            description: cert.description || '',
            featured: cert.featured !== false,
            visible: cert.visible !== false,
            badgeImage: cert.badgeImage || '',
            heroFile: null,
            certificateFileUrl: cert.certificateFileUrl || '',
            certificateFileName: cert.certificateFileName || '',
            certificateFileType: cert.certificateFileType || '',
            certificateFileSize: cert.certificateFileSize || 0,
            certificateFile: null,
            removeCertificateFile: false,
        });
        setPreviewBadge(cert.badgeImage || '');
        setIsModalOpen(true);
    };

    const handleBadgeFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForm((p) => ({ ...p, heroFile: file }));
        setPreviewBadge(URL.createObjectURL(file));
    };

    const applyCertFile = (file) => {
        if (!file) return;
        if (file.size > MAX_CERT_FILE_BYTES) {
            toast.error('File is too large. Maximum allowed size is 15 MB.');
            return;
        }
        const detectedType = detectLocalFileType(file.name, file.type);
        setForm((p) => ({
            ...p,
            certificateFile: file,
            certificateFileName: file.name,
            certificateFileType: detectedType,
            certificateFileSize: file.size,
            removeCertificateFile: false,
        }));
        // Also auto-fill badge preview if uploading an image cert and no badge is set
        if (detectedType === 'image' && !previewBadge && !form.badgeImage) {
            setPreviewBadge(URL.createObjectURL(file));
        }
    };

    const handleCertFileChange = (e) => {
        const file = e.target.files?.[0];
        applyCertFile(file);
        e.target.value = '';
    };

    const handleCertDrop = (e) => {
        e.preventDefault();
        setIsDraggingDoc(false);
        const file = e.dataTransfer?.files?.[0];
        if (file) applyCertFile(file);
    };

    const handleClearCertFile = () => {
        setForm((p) => ({
            ...p,
            certificateFile: null,
            certificateFileUrl: '',
            certificateFileName: '',
            certificateFileType: '',
            certificateFileSize: 0,
            removeCertificateFile: true,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.issuer.trim() || !form.issueDate.trim()) {
            toast.error('Title, Issuer, and Issue Date are required.');
            return;
        }

        const fd = new FormData();
        fd.append('title', form.title.trim());
        fd.append('issuer', form.issuer.trim());
        fd.append('issueDate', form.issueDate.trim());
        fd.append('expiryDate', form.expiryDate.trim() || 'No Expiry');
        fd.append('credentialId', form.credentialId.trim());
        fd.append('credentialUrl', form.credentialUrl.trim());
        fd.append('category', form.category);
        fd.append('skills', form.skills);
        fd.append('description', form.description.trim());
        fd.append('featured', String(form.featured));
        fd.append('visible', String(form.visible));

        if (form.heroFile) {
            fd.append('hero', form.heroFile);
        } else {
            fd.append('badgeImage', form.badgeImage.trim());
        }

        if (form.certificateFile) {
            fd.append('certificateFile', form.certificateFile);
        } else if (form.removeCertificateFile) {
            fd.append('removeCertificateFile', 'true');
        } else {
            fd.append('certificateFileUrl', form.certificateFileUrl.trim());
            if (form.certificateFileName) {
                fd.append('certificateFileName', form.certificateFileName.trim());
            }
        }

        try {
            if (editing) {
                await updateCertification({ id: editing._id, body: fd }).unwrap();
                toast.success('Certification updated!');
            } else {
                await addCertification(fd).unwrap();
                toast.success('Certification added!');
            }
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to save certification.');
        }
    };

    const handleToggleVisible = async (cert) => {
        const fd = new FormData();
        fd.append('visible', String(!(cert.visible !== false)));
        try {
            await updateCertification({ id: cert._id, body: fd }).unwrap();
            toast.success(cert.visible !== false ? 'Certification hidden' : 'Certification visible');
        } catch {
            toast.error('Could not update visibility.');
        }
    };

    const exportCSV = () => {
        const rows = [
            ['Title', 'Issuer', 'Category', 'Issue Date', 'Expiry', 'Credential ID', 'Verify URL', 'Certificate File URL', 'Skills'],
            ...filtered.map((c) => [
                c.title,
                c.issuer,
                c.category,
                c.issueDate,
                c.expiryDate || 'No Expiry',
                c.credentialId || '',
                c.credentialUrl || '',
                c.certificateFileUrl || '',
                Array.isArray(c.skills) ? c.skills.join(' | ') : '',
            ]),
        ];
        const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `certifications-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Certifications exported to CSV');
    };

    const activeFormFileLabel = form.certificateFile?.name || form.certificateFileName || (form.certificateFileUrl ? 'Attached Certificate Document' : '');
    const activeFormFileType = form.certificateFileType || detectLocalFileType(form.certificateFile?.name || form.certificateFileUrl);

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Verified Credentials"
                title="Certifications & Licenses"
                subtitle="Upload certificate images, PDFs, or documents alongside issuer details, credential IDs, and verification links."
                actions={
                    <div className="flex flex-nowrap items-center gap-2.5 shrink-0">
                        <button type="button" onClick={exportCSV} className="adm-btn-ghost whitespace-nowrap shrink-0">
                            <Download size={15} />
                            <span>Export CSV</span>
                        </button>
                        <button type="button" onClick={openAdd} className="adm-btn-primary whitespace-nowrap shrink-0">
                            <Plus size={16} />
                            <span>Add Certification</span>
                        </button>
                    </div>
                }
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Award} label="Total Certifications" value={stats.total} />
                <StatCard icon={Star} label="Featured Badges" value={stats.featured} accentColor="#f59e0b" />
                <StatCard icon={BadgeCheck} label="Files Attached" value={stats.withFiles} accentColor="#10b981" />
                <StatCard icon={Building2} label="Issuing Organizations" value={stats.issuers} accentColor="#38bdf8" />
            </div>

            <div className="adm-card rounded-2xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search certificate title, issuer, file name, or skills..."
                            className="adm-input !pl-10"
                        />
                    </div>

                    <div className="inline-flex rounded-xl border p-1 self-start sm:self-auto" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            style={{
                                background: viewMode === 'grid' ? 'var(--adm-accent)' : 'transparent',
                                color: viewMode === 'grid' ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                            }}
                        >
                            <LayoutGrid size={14} /> Grid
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
                            <List size={14} /> Table
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => {
                        const active = catFilter === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setCatFilter(cat)}
                                className="px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer"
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

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[1, 2, 3].map((i) => <div key={i} className="adm-card rounded-2xl h-56 animate-pulse" />)}
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={Award}
                    title="No certifications match your filter"
                    description="Add industry certifications, upload certificate PDFs/images/documents, or attach verified badges."
                    action={
                        <button type="button" onClick={openAdd} className="adm-btn-primary">
                            <Plus size={15} /> Add First Certification
                        </button>
                    }
                />
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filtered.map((cert) => {
                        const isVis = cert.visible !== false;
                        const docType = cert.certificateFileType || detectLocalFileType(cert.certificateFileUrl);
                        const docBadge = cert.certificateFileUrl ? fileBadgeInfo(docType) : null;
                        const DocIcon = docBadge?.icon;
                        return (
                            <div
                                key={cert._id}
                                className={`adm-card rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-opacity ${isVis ? 'opacity-100' : 'opacity-60'}`}
                            >
                                <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {cert.badgeImage ? (
                                                <img
                                                    src={cert.badgeImage}
                                                    alt={cert.title}
                                                    className="w-12 h-12 rounded-xl object-cover border shrink-0"
                                                    style={{ borderColor: 'var(--adm-border)' }}
                                                />
                                            ) : (
                                                <div
                                                    className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
                                                    style={{ background: 'var(--adm-accent-soft)', borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }}
                                                >
                                                    <Award size={22} />
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                                                    <StatusBadge tone="accent">{cert.category || 'Full-Stack'}</StatusBadge>
                                                    {docBadge && (
                                                        <StatusBadge tone={docBadge.tone}>
                                                            <DocIcon size={10} />
                                                            {docBadge.label}
                                                        </StatusBadge>
                                                    )}
                                                </div>
                                                <h3 className="text-base font-extrabold leading-snug line-clamp-2">{cert.title}</h3>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => toggleFeatured(cert._id).unwrap().then(() => toast.success(cert.featured ? 'Unfeatured' : 'Pinned Featured!'))}
                                            title={cert.featured ? 'Unpin Featured' : 'Pin Featured'}
                                            className="p-1.5 rounded-lg cursor-pointer shrink-0"
                                        >
                                            <Star size={15} className={cert.featured ? 'text-amber-400 fill-amber-400' : 'opacity-35'} />
                                        </button>
                                    </div>

                                    <div className="space-y-1 text-xs" style={{ color: 'var(--adm-muted)' }}>
                                        <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--adm-ink)' }}>
                                            <Building2 size={13} style={{ color: 'var(--adm-accent)' }} />
                                            <span className="truncate">{cert.issuer}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Calendar size={12} />
                                            <span>Issued {cert.issueDate}</span>
                                            <span>·</span>
                                            <span>{cert.expiryDate || 'No Expiry'}</span>
                                        </div>
                                        {cert.credentialId && (
                                            <div className="flex items-center gap-1.5 pt-0.5">
                                                <span className="adm-mono text-[11px] truncate">ID: {cert.credentialId}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigator.clipboard?.writeText(cert.credentialId);
                                                        toast.success('Credential ID copied');
                                                    }}
                                                    className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
                                                    title="Copy ID"
                                                >
                                                    <Copy size={11} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {cert.certificateFileUrl && (
                                        <div
                                            className="flex items-center justify-between gap-2 p-2.5 rounded-xl border"
                                            style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                {DocIcon && <DocIcon size={14} style={{ color: 'var(--adm-accent)' }} className="shrink-0" />}
                                                <div className="min-w-0">
                                                    <div className="text-[11px] font-bold truncate" style={{ color: 'var(--adm-ink)' }}>
                                                        {cert.certificateFileName || 'Certificate Document'}
                                                    </div>
                                                    {cert.certificateFileSize > 0 && (
                                                        <div className="adm-mono text-[10px]" style={{ color: 'var(--adm-muted)' }}>
                                                            {formatFileSize(cert.certificateFileSize)}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => setViewerCert(cert)}
                                                    className="px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer"
                                                    style={{ background: 'var(--adm-accent-soft)', color: 'var(--adm-accent)' }}
                                                >
                                                    View
                                                </button>
                                                <a
                                                    href={cert.certificateFileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    download={cert.certificateFileName || undefined}
                                                    className="p-1.5 rounded-lg border hover:border-[var(--adm-accent)]"
                                                    style={{ borderColor: 'var(--adm-border)' }}
                                                    title="Download / Open File"
                                                >
                                                    <Download size={12} />
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {cert.description && (
                                        <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--adm-muted)' }}>
                                            {cert.description}
                                        </p>
                                    )}

                                    {Array.isArray(cert.skills) && cert.skills.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {cert.skills.slice(0, 5).map((s, i) => (
                                                <span
                                                    key={i}
                                                    className="adm-mono text-[10px] px-2 py-0.5 rounded border"
                                                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)', color: 'var(--adm-muted)' }}
                                                >
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleVisible(cert)}
                                            className="text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                            style={{ color: 'var(--adm-muted)' }}
                                        >
                                            {isVis ? <Eye size={13} /> : <EyeOff size={13} />}
                                            <span>{isVis ? 'Visible' : 'Hidden'}</span>
                                        </button>
                                        {cert.credentialUrl && (
                                            <a
                                                href={cert.credentialUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-bold inline-flex items-center gap-1 hover:underline"
                                                style={{ color: 'var(--adm-accent)' }}
                                            >
                                                <span>Verify</span>
                                                <ExternalLink size={11} />
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(cert)}
                                            className="p-2 rounded-lg border cursor-pointer"
                                            style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }}
                                            title="Edit"
                                        >
                                            <Pencil size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(cert)}
                                            className="p-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer"
                                            title="Delete"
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
                                    <th className="px-5 py-3.5">Certification</th>
                                    <th className="px-5 py-3.5">Issuer</th>
                                    <th className="px-5 py-3.5">Category</th>
                                    <th className="px-5 py-3.5">Document</th>
                                    <th className="px-5 py-3.5">Issued</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
                                {filtered.map((cert) => {
                                    const docType = cert.certificateFileType || detectLocalFileType(cert.certificateFileUrl);
                                    const docBadge = cert.certificateFileUrl ? fileBadgeInfo(docType) : null;
                                    const DocIcon = docBadge?.icon;
                                    return (
                                        <tr key={cert._id} className="hover:bg-white/[0.02]">
                                            <td className="px-5 py-3.5 font-bold">{cert.title}</td>
                                            <td className="px-5 py-3.5 text-xs">{cert.issuer}</td>
                                            <td className="px-5 py-3.5"><StatusBadge tone="accent">{cert.category}</StatusBadge></td>
                                            <td className="px-5 py-3.5">
                                                {docBadge ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setViewerCert(cert)}
                                                        className="cursor-pointer"
                                                        title={cert.certificateFileName || 'View certificate'}
                                                    >
                                                        <StatusBadge tone={docBadge.tone}>
                                                            <DocIcon size={10} /> {docBadge.label}
                                                        </StatusBadge>
                                                    </button>
                                                ) : (
                                                    <span className="text-xs opacity-50">—</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 adm-mono text-xs">{cert.issueDate}</td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="inline-flex gap-1.5">
                                                    {cert.certificateFileUrl && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setViewerCert(cert)}
                                                            className="p-2 rounded-lg border cursor-pointer"
                                                            style={{ borderColor: 'var(--adm-border)' }}
                                                            title="View Document"
                                                        >
                                                            <Eye size={13} />
                                                        </button>
                                                    )}
                                                    {cert.credentialUrl && (
                                                        <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border" style={{ borderColor: 'var(--adm-border)' }} title="Verify Link">
                                                            <ExternalLink size={13} />
                                                        </a>
                                                    )}
                                                    <button type="button" onClick={() => openEdit(cert)} className="p-2 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }} title="Edit">
                                                        <Pencil size={13} />
                                                    </button>
                                                    <button type="button" onClick={() => setDeleteTarget(cert)} className="p-2 rounded-lg border border-red-500/30 text-red-400 cursor-pointer" title="Delete">
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h2 className="text-xl font-extrabold">{editing ? 'Edit Certification' : 'Add New Certification'}</h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
                            {/* Badge / Thumbnail Image */}
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl border overflow-hidden flex items-center justify-center shrink-0" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                                    {previewBadge ? (
                                        <img src={previewBadge} alt="Badge" className="w-full h-full object-cover" />
                                    ) : (
                                        <Award size={24} style={{ color: 'var(--adm-accent)' }} />
                                    )}
                                </div>
                                <div className="flex-1 space-y-2">
                                    <label className="inline-flex items-center gap-2 adm-btn-ghost text-xs cursor-pointer">
                                        <Upload size={14} style={{ color: 'var(--adm-accent)' }} />
                                        <span>{form.heroFile ? form.heroFile.name : 'Upload Badge / Thumbnail Image'}</span>
                                        <input type="file" accept="image/*" onChange={handleBadgeFileChange} className="hidden" />
                                    </label>
                                    <input
                                        value={form.badgeImage}
                                        onChange={(e) => {
                                            setForm((p) => ({ ...p, badgeImage: e.target.value, heroFile: null }));
                                            setPreviewBadge(e.target.value);
                                        }}
                                        placeholder="Or paste badge image URL (optional)"
                                        className="adm-input text-xs"
                                    />
                                </div>
                            </div>

                            {/* Certificate Document Upload (Image / PDF / DOC / DOCX / PPT / TXT) */}
                            <div className="space-y-2">
                                <label className="block text-xs font-semibold">
                                    Certificate File (Image, PDF, DOC, DOCX, PPT, TXT — max 15 MB)
                                </label>
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDraggingDoc(true);
                                    }}
                                    onDragLeave={() => setIsDraggingDoc(false)}
                                    onDrop={handleCertDrop}
                                    className="rounded-xl border border-dashed p-4 text-center space-y-2.5 transition-colors"
                                    style={{
                                        borderColor: isDraggingDoc ? 'var(--adm-accent)' : 'var(--adm-border)',
                                        background: isDraggingDoc ? 'var(--adm-accent-soft)' : 'var(--adm-surface-2)',
                                    }}
                                >
                                    {activeFormFileLabel ? (
                                        <div className="flex items-center justify-between gap-3 text-left">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div
                                                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                                                    style={{ background: 'var(--adm-accent-soft)', color: 'var(--adm-accent)' }}
                                                >
                                                    {activeFormFileType === 'image' ? <ImageIcon size={17} /> : activeFormFileType === 'pdf' ? <FileText size={17} /> : <Paperclip size={17} />}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-bold truncate" style={{ color: 'var(--adm-ink)' }}>
                                                        {activeFormFileLabel}
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <StatusBadge tone={fileBadgeInfo(activeFormFileType).tone}>
                                                            {fileBadgeInfo(activeFormFileType).label}
                                                        </StatusBadge>
                                                        {form.certificateFileSize > 0 && (
                                                            <span className="adm-mono text-[10px]" style={{ color: 'var(--adm-muted)' }}>
                                                                {formatFileSize(form.certificateFileSize)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <label className="adm-btn-ghost !py-1.5 !px-2.5 text-[11px] cursor-pointer">
                                                    Replace
                                                    <input type="file" accept={ACCEPTED_CERT_FILES} onChange={handleCertFileChange} className="hidden" />
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={handleClearCertFile}
                                                    className="p-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer"
                                                    title="Remove file"
                                                >
                                                    <X size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <Paperclip size={20} className="mx-auto" style={{ color: 'var(--adm-accent)' }} />
                                            <div className="text-xs" style={{ color: 'var(--adm-muted)' }}>
                                                Drag &amp; drop certificate PDF, document, or image here
                                            </div>
                                            <label className="inline-flex items-center gap-2 adm-btn-ghost text-xs cursor-pointer">
                                                <Upload size={13} style={{ color: 'var(--adm-accent)' }} />
                                                <span>Browse File</span>
                                                <input type="file" accept={ACCEPTED_CERT_FILES} onChange={handleCertFileChange} className="hidden" />
                                            </label>
                                        </>
                                    )}
                                </div>

                                <input
                                    value={form.certificateFileUrl}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setForm((p) => ({
                                            ...p,
                                            certificateFileUrl: val,
                                            certificateFile: null,
                                            certificateFileType: val ? detectLocalFileType(val) : '',
                                            certificateFileName: val ? decodeURIComponent(val.split('/').pop().split('?')[0] || '') : '',
                                            removeCertificateFile: !val && Boolean(editing?.certificateFileUrl),
                                        }));
                                    }}
                                    placeholder="Or paste certificate PDF / document / image URL (https://...)"
                                    className="adm-input text-xs"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Certificate Title *</label>
                                <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. AWS Certified Developer / Full-Stack Meta" className="adm-input" required />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Issuing Organization *</label>
                                    <input value={form.issuer} onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))} placeholder="e.g. Coursera / Meta / HackerRank" className="adm-input" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Category</label>
                                    <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="adm-input">
                                        {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Issue Date *</label>
                                    <input value={form.issueDate} onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))} placeholder="e.g. Aug 2024" className="adm-input" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Expiry Date</label>
                                    <input value={form.expiryDate} onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))} placeholder="No Expiry" className="adm-input" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Credential ID</label>
                                    <input value={form.credentialId} onChange={(e) => setForm((p) => ({ ...p, credentialId: e.target.value }))} placeholder="e.g. CERT-98123" className="adm-input" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5">Verification URL</label>
                                    <input value={form.credentialUrl} onChange={(e) => setForm((p) => ({ ...p, credentialUrl: e.target.value }))} placeholder="https://coursera.org/verify/..." className="adm-input" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Skills Covered (comma separated)</label>
                                <input value={form.skills} onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))} placeholder="React, Node.js, REST APIs" className="adm-input" />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Description / Notes</label>
                                <textarea rows={2} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="adm-input text-xs" />
                            </div>

                            <div className="flex gap-5 pt-1">
                                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                    <input type="checkbox" checked={form.featured} onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))} className="accent-[var(--adm-accent)]" />
                                    Featured Credential
                                </label>
                                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                    <input type="checkbox" checked={form.visible} onChange={(e) => setForm((p) => ({ ...p, visible: e.target.checked }))} className="accent-[var(--adm-accent)]" />
                                    Visible on Portfolio
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAdding || isUpdating} className="adm-btn-primary">
                                    {isAdding || isUpdating ? 'Uploading & Saving...' : editing ? 'Save Changes' : 'Add Certification'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Certificate Viewer Modal */}
            {viewerCert && (
                <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={() => setViewerCert(null)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-4xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        <div className="px-6 py-4 border-b flex items-center justify-between gap-3" style={{ borderColor: 'var(--adm-border)' }}>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <StatusBadge tone={fileBadgeInfo(viewerCert.certificateFileType || detectLocalFileType(viewerCert.certificateFileUrl)).tone}>
                                        {fileBadgeInfo(viewerCert.certificateFileType || detectLocalFileType(viewerCert.certificateFileUrl)).label}
                                    </StatusBadge>
                                    <h3 className="text-base font-extrabold truncate">{viewerCert.title}</h3>
                                </div>
                                <p className="text-xs truncate mt-0.5" style={{ color: 'var(--adm-muted)' }}>
                                    {viewerCert.certificateFileName || viewerCert.issuer}
                                    {viewerCert.certificateFileSize > 0 ? ` · ${formatFileSize(viewerCert.certificateFileSize)}` : ''}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <a
                                    href={viewerCert.certificateFileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="adm-btn-ghost !py-1.5 text-xs"
                                >
                                    <ExternalLink size={13} /> Open
                                </a>
                                <a
                                    href={viewerCert.certificateFileUrl}
                                    download={viewerCert.certificateFileName || undefined}
                                    className="adm-btn-primary !py-1.5 text-xs"
                                >
                                    <Download size={13} /> Download
                                </a>
                                <button type="button" onClick={() => setViewerCert(null)} className="p-2 rounded-lg cursor-pointer">
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="p-4 overflow-auto flex-1 flex items-center justify-center min-h-[380px]" style={{ background: 'var(--adm-surface-2)' }}>
                            {(viewerCert.certificateFileType || detectLocalFileType(viewerCert.certificateFileUrl)) === 'image' ? (
                                <img
                                    src={viewerCert.certificateFileUrl}
                                    alt={viewerCert.title}
                                    className="max-w-full max-h-[72vh] rounded-xl object-contain border"
                                    style={{ borderColor: 'var(--adm-border)' }}
                                />
                            ) : (viewerCert.certificateFileType || detectLocalFileType(viewerCert.certificateFileUrl)) === 'pdf' ? (
                                <iframe
                                    title={viewerCert.title}
                                    src={viewerCert.certificateFileUrl}
                                    className="w-full h-[70vh] rounded-xl border bg-white"
                                    style={{ borderColor: 'var(--adm-border)' }}
                                />
                            ) : (
                                <div className="text-center space-y-4 p-8">
                                    <div
                                        className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border"
                                        style={{ background: 'var(--adm-accent-soft)', borderColor: 'var(--adm-border)', color: 'var(--adm-accent)' }}
                                    >
                                        <FileText size={30} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-lg font-extrabold">{viewerCert.certificateFileName || 'Attached Document'}</h4>
                                        <p className="text-xs" style={{ color: 'var(--adm-muted)' }}>
                                            Inline preview is unavailable for this document format. Use Open or Download above.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    deleteCertification(deleteTarget._id).unwrap().then(() => {
                        toast.success('Certification deleted');
                        setDeleteTarget(null);
                    }).catch(() => toast.error('Delete failed'));
                }}
                loading={isDeleting}
                title="Delete Certification"
                message={`Remove "${deleteTarget?.title}" from your credentials?`}
            />
        </div>
    );
};

export default Certifications;
