/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import {
    FileCheck2,
    FileText,
    UploadCloud,
    RefreshCw,
    ExternalLink,
    Download,
    CheckCircle2,
    ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useGetSiteSettingsQuery, useUpdateResumeMutation } from '../../../redux/api/adminExtendedApi';
import { StatusBadge } from './AdminPrimitives';
import defaultResumePdf from '../../../assets/Bhagwan_Gire-Resume.pdf';
import { safeUrl } from '../../../utils/safeUrl';

const MAX_RESUME_BYTES = 10 * 1024 * 1024;

const formatBytes = (bytes) => {
    const n = Number(bytes) || 0;
    if (!n) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDateTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(undefined, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const isPdfCandidate = (file) => {
    if (!file) return false;
    const name = String(file.name || '').toLowerCase();
    const type = String(file.type || '').toLowerCase();
    return name.endsWith('.pdf') || type === 'application/pdf' || type === 'application/x-pdf';
};

const ResumeManager = ({ showPreview = false }) => {
    const { data: settings, isLoading } = useGetSiteSettingsQuery();
    const [updateResume, { isLoading: isUpdating }] = useUpdateResumeMutation();

    const fileInputRef = useRef(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [pendingPreviewUrl, setPendingPreviewUrl] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (!selectedFile) {
            setPendingPreviewUrl('');
            return undefined;
        }
        const url = URL.createObjectURL(selectedFile);
        setPendingPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    const profile = settings?.profile || {};
    const uploadedUrl = safeUrl(profile.resumeUrl);
    const hasUploadedResume = Boolean(uploadedUrl);
    const activeResumeUrl = uploadedUrl || defaultResumePdf;
    const activeFileName = profile.resumeFileName || 'Bhagwan_Gire-Resume.pdf';
    const activeFileSize = formatBytes(profile.resumeFileSize);
    const updatedAtText = formatDateTime(profile.resumeUpdatedAt);

    const handlePickFile = (file) => {
        if (!file) return;
        if (!isPdfCandidate(file)) {
            toast.error('Only PDF (.pdf) resume files are allowed.');
            return;
        }
        if (file.size > MAX_RESUME_BYTES) {
            toast.error('Resume file is too large. Maximum allowed size is 10 MB.');
            return;
        }
        setSelectedFile(file);
    };

    const handleInputChange = (e) => {
        const file = e.target.files?.[0];
        handlePickFile(file);
        e.target.value = '';
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer?.files?.[0];
        handlePickFile(file);
    };

    const handleUpdateResume = async () => {
        if (!selectedFile || isUpdating) return;
        const fd = new FormData();
        fd.append('resume', selectedFile);
        try {
            const res = await updateResume(fd).unwrap();
            setSelectedFile(null);
            toast.success(res?.message || 'Previous resume removed and new resume uploaded!');
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to update resume.');
        }
    };

    if (isLoading) {
        return <div className="adm-card rounded-2xl h-44 animate-pulse" />;
    }

    const previewSrc = pendingPreviewUrl || activeResumeUrl;

    return (
        <div className="space-y-5">
            <div className="adm-card rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className="adm-mono text-[10px] uppercase tracking-wider font-bold"
                                style={{ color: 'var(--adm-accent)' }}
                            >
                                Active Resume PDF
                            </span>
                            <StatusBadge tone={hasUploadedResume ? 'success' : 'info'}>
                                {hasUploadedResume ? 'Uploaded · Live on Portfolio' : 'Default Fallback PDF'}
                            </StatusBadge>
                        </div>
                        <h3 className="text-lg font-extrabold flex items-center gap-2">
                            <FileCheck2 size={18} style={{ color: 'var(--adm-accent)' }} />
                            <span className="truncate">{activeFileName}</span>
                        </h3>
                        <p className="text-xs" style={{ color: 'var(--adm-muted)' }}>
                            {activeFileSize ? `${activeFileSize} · ` : ''}
                            {updatedAtText
                                ? `Last updated ${updatedAtText}`
                                : 'Using built-in portfolio PDF until you upload a custom resume.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                            href={activeResumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="adm-btn-ghost !py-2 text-xs"
                        >
                            <ExternalLink size={14} />
                            <span>Open PDF</span>
                        </a>
                        <a
                            href={activeResumeUrl}
                            download={activeFileName}
                            className="adm-btn-ghost !py-2 text-xs"
                        >
                            <Download size={14} />
                            <span>Download</span>
                        </a>
                    </div>
                </div>

                {/* Update-only Dropzone (No standalone Remove/Delete option) */}
                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className="rounded-2xl border-2 border-dashed p-5 transition-colors"
                    style={{
                        background: isDragging ? 'var(--adm-accent-soft)' : 'var(--adm-surface-2)',
                        borderColor: isDragging ? 'var(--adm-accent)' : 'var(--adm-border)',
                    }}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleInputChange}
                        className="hidden"
                    />

                    {!selectedFile ? (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
                                    style={{
                                        background: 'var(--adm-surface)',
                                        borderColor: 'var(--adm-border)',
                                        color: 'var(--adm-accent)',
                                    }}
                                >
                                    <UploadCloud size={18} />
                                </div>
                                <div className="space-y-1">
                                    <div className="text-sm font-bold">
                                        {hasUploadedResume ? 'Update Resume PDF' : 'Upload New Resume PDF'}
                                    </div>
                                    <p className="text-xs" style={{ color: 'var(--adm-muted)' }}>
                                        Drag &amp; drop a PDF here or browse. Max 10 MB. Updating automatically deletes the previous resume and publishes the new one.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUpdating}
                                className="adm-btn-primary shrink-0"
                            >
                                <RefreshCw size={14} />
                                <span>Select New PDF</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
                                    style={{
                                        background: 'var(--adm-accent-soft)',
                                        borderColor: 'var(--adm-border-strong)',
                                        color: 'var(--adm-accent)',
                                    }}
                                >
                                    <FileText size={18} />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold truncate">{selectedFile.name}</span>
                                        <StatusBadge tone="warning">Ready to Replace</StatusBadge>
                                    </div>
                                    <div className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: 'var(--adm-muted)' }}>
                                        <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                                        <span>
                                            {formatBytes(selectedFile.size)} · Will remove old resume and upload this PDF
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUpdating}
                                    className="adm-btn-ghost !py-2 text-xs"
                                >
                                    Change File
                                </button>
                                <button
                                    type="button"
                                    onClick={handleUpdateResume}
                                    disabled={isUpdating}
                                    className="adm-btn-primary"
                                >
                                    <RefreshCw size={14} className={isUpdating ? 'animate-spin' : ''} />
                                    <span>{isUpdating ? 'Removing Old & Uploading...' : 'Update Resume'}</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div
                    className="flex items-center gap-2 text-[11px] pt-1"
                    style={{ color: 'var(--adm-muted)' }}
                >
                    <ShieldCheck size={13} style={{ color: 'var(--adm-accent)' }} />
                    <span>
                        Auto-replace mode enabled: there is no standalone remove option — every update removes the previous file first and keeps one live resume across all themes.
                    </span>
                </div>
            </div>

            {showPreview && (
                <div className="adm-card rounded-2xl overflow-hidden">
                    <div
                        className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2"
                        style={{ borderColor: 'var(--adm-border)' }}
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold">
                                {pendingPreviewUrl ? 'Selected PDF Preview (Not Saved Yet)' : 'Live Resume Preview'}
                            </span>
                            {pendingPreviewUrl && <StatusBadge tone="warning">Pending Update</StatusBadge>}
                        </div>
                        <span className="adm-mono text-[10.5px]" style={{ color: 'var(--adm-muted)' }}>
                            {selectedFile ? selectedFile.name : activeFileName}
                        </span>
                    </div>
                    <div className="p-3 sm:p-4" style={{ background: 'var(--adm-surface-2)' }}>
                        <iframe
                            title="Resume PDF Preview"
                            src={previewSrc}
                            className="w-full h-[640px] rounded-xl border bg-white"
                            style={{ borderColor: 'var(--adm-border)' }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResumeManager;
